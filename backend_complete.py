"""
Complete FastAPI Backend for CortxAI with Authentication
"""

from fastapi import FastAPI, HTTPException, Depends, Header, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, EmailStr
from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
import asyncio
import json
import uuid
from datetime import datetime
import os
import threading
import time
from dotenv import load_dotenv

# Import our modules
import database as db
import crud
import auth

# Import research_pipeline functions lazily (inside the function that uses them)
# from research_pipeline import (
#     extract_links_from_response,
#     extract_pubmed_pmc_id,
#     fetch_metadata,
#     get_deepseek_summary,
#     sanitize_response
# )

load_dotenv(override=True)

# Initialize Gemini client (lazy load)
from google import genai
from google.genai import types

GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
client_gemini = None  # Will be initialized on first use

def get_gemini_client():
    """Lazy initialization of Gemini client"""
    global client_gemini
    if client_gemini is None:
        if not GOOGLE_API_KEY:
            raise ValueError("GOOGLE_API_KEY not found in environment variables")
        client_gemini = genai.Client(api_key=GOOGLE_API_KEY)
    return client_gemini

def sort_references_by_date(metadata_list: List[dict]) -> List[dict]:
    """
    Sort references by publication date (newest first).
    
    Args:
        metadata_list: List of metadata dictionaries with 'date_of_publishing' field
    
    Returns:
        Sorted list with newest publications first
    """
    def parse_date_key(metadata: dict) -> int:
        """Extract sortable date key from metadata (YYYYMMDD format)"""
        date_str = metadata.get('date_of_publishing', '')
        if not date_str:
            return 0  # No date = oldest
        
        try:
            # Handle formats: "YYYY", "YYYY-MM", "YYYY-MM-DD"
            parts = date_str.split('-')
            year = int(parts[0]) if len(parts) >= 1 else 0
            month = int(parts[1]) if len(parts) >= 2 else 1
            day = int(parts[2]) if len(parts) >= 3 else 1
            return year * 10000 + month * 100 + day
        except (ValueError, IndexError):
            return 0  # Invalid date = oldest
    
    # Sort in descending order (newest first)
    return sorted(metadata_list, key=parse_date_key, reverse=True)

# Initialize database
db.init_db()

# Task storage for background processing
task_storage: Dict[str, Dict[str, Any]] = {}

# Research logs directory
RESEARCH_LOGS_DIR = "research_logs"
os.makedirs(RESEARCH_LOGS_DIR, exist_ok=True)

def export_conversation_to_json(db_session: Session, conversation_id: str):
    """Export conversation to JSON file matching original research_pipeline.py format"""
    try:
        # Get conversation with messages
        conversation = db_session.query(db.Conversation).filter(
            db.Conversation.id == conversation_id
        ).first()
        
        if not conversation:
            print(f"[WARNING] Conversation {conversation_id} not found for export")
            return
        
        # Get all messages ordered by creation time
        messages = db_session.query(db.Message).filter(
            db.Message.conversation_id == conversation_id
        ).order_by(db.Message.created_at).all()
        
        if not messages:
            print(f"[WARNING] No messages found for conversation {conversation_id}")
            return
        
        # Generate session_id from timestamp (matching old format)
        first_msg_time = messages[0].created_at
        session_id = f"research_log_{first_msg_time.strftime('%Y-%m-%d_%H-%M-%S')}"
        
        # Build metadata section
        export_data = {
            "metadata": {
                "session_id": session_id,
                "model_used": "gemini-2.5-flash + deepseek/deepseek-r1-0528-qwen3-8b",
                "created_at": first_msg_time.isoformat(),
                "total_turns": len([m for m in messages if m.role == "user"])
            },
            "turns": []
        }
        
        # Build turns array (only user+assistant pairs)
        turn_id = 0
        for i, msg in enumerate(messages):
            if msg.role == "user":
                turn_id += 1
                turn_data = {
                    "turn_id": turn_id,
                    "timestamp": msg.created_at.isoformat(),
                    "user_query": msg.content,
                    "gemini_answer_raw": "",
                    "pmid_list": msg.pmid_list if msg.pmid_list else [],
                    "resolved_links": [],
                    "ignored_links": [],
                    "pubmed_metadata": [],
                    "dialogue_summary": msg.context_summary or "",
                    "text_with_citations": "",
                    "timing": msg.timing if msg.timing else {}
                }
                
                # Find corresponding assistant response
                if i + 1 < len(messages) and messages[i + 1].role == "assistant":
                    assistant_msg = messages[i + 1]
                    turn_data["gemini_answer_raw"] = assistant_msg.content
                    turn_data["text_with_citations"] = assistant_msg.content
                    turn_data["dialogue_summary"] = assistant_msg.context_summary or turn_data["dialogue_summary"]
                    
                    # Get timing from assistant message (it has the complete timing)
                    if assistant_msg.timing:
                        turn_data["timing"] = assistant_msg.timing
                    
                    # Get pmid_list from assistant message if available
                    if assistant_msg.pmid_list:
                        turn_data["pmid_list"] = assistant_msg.pmid_list
                    
                    # Extract pubmed_metadata and generate resolved links from references
                    if assistant_msg.references:
                        turn_data["pubmed_metadata"] = assistant_msg.references
                        for ref in assistant_msg.references:
                            if isinstance(ref, dict) and "id" in ref:
                                ref_id = ref["id"]
                                # Generate URL based on ID type
                                if ref_id.startswith("PMC"):
                                    url = f"https://pmc.ncbi.nlm.nih.gov/articles/{ref_id}/"
                                else:
                                    # Remove PMID: prefix if present
                                    pmid = ref_id.replace("PMID:", "").replace("PMID ", "")
                                    url = f"https://pubmed.ncbi.nlm.nih.gov/{pmid}/"
                                turn_data["resolved_links"].append(url)
                
                export_data["turns"].append(turn_data)
        
        # Generate filename matching old format
        filename = f"{RESEARCH_LOGS_DIR}/{session_id}.json"
        
        # Save to file
        with open(filename, 'w', encoding='utf-8') as f:
            json.dump(export_data, f, indent=4, ensure_ascii=False)
        
        print(f"[INFO] ✅ Exported conversation to: {filename}")
        return filename
        
    except Exception as e:
        print(f"[ERROR] Failed to export conversation: {e}")
        import traceback
        traceback.print_exc()
        return None

app = FastAPI(
    title="CortxAI API",
    description="Medical Research Intelligence Platform",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Health check endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "app": "CortxAI",
        "version": "1.0.0"
    }


# =============================
# PYDANTIC MODELS
# =============================

class SignupRequest(BaseModel):
    email: EmailStr
    full_name: str
    specialty: str
    years_of_experience: int
    institution: str
    country: str
    license_number: Optional[str] = None


class SendOTPRequest(BaseModel):
    email: EmailStr


class VerifyOTPRequest(BaseModel):
    email: EmailStr
    code: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str
    specialty: str
    years_of_experience: int
    institution: str
    country: str
    created_at: datetime


class ConversationCreate(BaseModel):
    title: Optional[str] = "New Conversation"


class ConversationUpdate(BaseModel):
    title: str


class ConversationResponse(BaseModel):
    id: str
    title: str
    created_at: datetime
    updated_at: datetime
    message_count: int


class MessageResponse(BaseModel):
    id: str
    role: str
    content: str
    context_summary: Optional[str]
    pmid_list: Optional[List[str]]
    references: Optional[List[dict]]
    timing: Optional[dict]
    created_at: datetime


class QueryRequest(BaseModel):
    query: str


class Reference(BaseModel):
    id: str
    title: str
    authors: str
    journal: str
    citations: int
    h_index: Optional[int]
    quartile: Optional[str]
    journal_type: Optional[str]
    doi: Optional[str]
    date_of_publishing: Optional[str]


# =============================
# DEPENDENCY: AUTH
# =============================

async def get_current_user(
    authorization: Optional[str] = Header(None),
    db_session: Session = Depends(db.get_db)
) -> db.User:
    """Dependency to get current authenticated user"""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    token = authorization.replace("Bearer ", "")
    user_id = auth.get_user_from_token(token)
    
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = crud.get_user_by_id(db_session, user_id)
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    
    return user


# =============================
# AUTHENTICATION ENDPOINTS
# =============================

@app.post("/api/auth/signup", response_model=dict)
async def signup(request: SignupRequest, db_session: Session = Depends(db.get_db)):
    """
    Register a new doctor/user
    Does NOT send OTP yet - user must verify email separately
    """
    # Check if user already exists
    existing_user = crud.get_user_by_email(db_session, request.email)
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    try:
        user = crud.create_user(
            db_session,
            email=request.email,
            full_name=request.full_name,
            specialty=request.specialty,
            years_of_experience=request.years_of_experience,
            institution=request.institution,
            country=request.country,
            license_number=request.license_number
        )
        
        return {
            "message": "Account created successfully. Please verify your email.",
            "user_id": user.id,
            "email": user.email
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create account: {str(e)}")


@app.post("/api/auth/send-otp", response_model=dict)
async def send_otp(request: SendOTPRequest, db_session: Session = Depends(db.get_db)):
    """Send OTP to user's email"""
    # Check if user exists
    user = crud.get_user_by_email(db_session, request.email)
    if not user:
        raise HTTPException(status_code=404, detail="Email not registered")
    
    # Create OTP
    otp, code = crud.create_otp(db_session, request.email)
    
    # Send email
    email_sent = auth.send_otp_email(request.email, code, user.full_name)
    
    if not email_sent:
        raise HTTPException(status_code=500, detail="Failed to send OTP email")
    
    return {
        "message": "OTP sent successfully",
        "email": request.email,
        "expires_in": "10 minutes"
    }


@app.post("/api/auth/verify-otp", response_model=TokenResponse)
async def verify_otp(request: VerifyOTPRequest, db_session: Session = Depends(db.get_db)):
    """Verify OTP and return access token"""
    # Verify OTP
    valid = crud.verify_otp(db_session, request.email, request.code)
    
    if not valid:
        raise HTTPException(status_code=400, detail="Invalid or expired OTP")
    
    # Get user
    user = crud.get_user_by_email(db_session, request.email)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Update last login
    crud.update_last_login(db_session, user.id)
    
    # Create access token
    token = auth.create_access_token({"user_id": user.id, "email": user.email})
    
    return TokenResponse(
        access_token=token,
        user={
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "specialty": user.specialty,
            "institution": user.institution
        }
    )


@app.get("/api/auth/me", response_model=UserResponse)
async def get_current_user_info(current_user: db.User = Depends(get_current_user)):
    """Get current authenticated user info"""
    return UserResponse(
        id=current_user.id,
        email=current_user.email,
        full_name=current_user.full_name,
        specialty=current_user.specialty,
        years_of_experience=current_user.years_of_experience,
        institution=current_user.institution,
        country=current_user.country,
        created_at=current_user.created_at
    )


@app.post("/api/auth/logout")
async def logout():
    """Logout (client should delete token)"""
    return {"message": "Logged out successfully"}


# =============================
# CONVERSATION ENDPOINTS
# =============================

@app.post("/api/conversations", response_model=ConversationResponse)
async def create_conversation(
    request: ConversationCreate,
    current_user: db.User = Depends(get_current_user),
    db_session: Session = Depends(db.get_db)
):
    """Create a new conversation"""
    conversation = crud.create_conversation(
        db_session,
        user_id=current_user.id,
        title=request.title
    )
    
    return ConversationResponse(
        id=conversation.id,
        title=conversation.title,
        created_at=conversation.created_at,
        updated_at=conversation.updated_at,
        message_count=0
    )


@app.get("/api/conversations", response_model=List[ConversationResponse])
async def list_conversations(
    current_user: db.User = Depends(get_current_user),
    db_session: Session = Depends(db.get_db)
):
    """Get all user's conversations"""
    conversations = crud.get_user_conversations(db_session, current_user.id)
    
    return [
        ConversationResponse(
            id=conv.id,
            title=conv.title,
            created_at=conv.created_at,
            updated_at=conv.updated_at,
            message_count=len(conv.messages)
        )
        for conv in conversations
    ]


@app.get("/api/conversations/{conversation_id}", response_model=dict)
async def get_conversation(
    conversation_id: str,
    current_user: db.User = Depends(get_current_user),
    db_session: Session = Depends(db.get_db)
):
    """Get conversation with all messages"""
    conversation = crud.get_conversation_by_id(db_session, conversation_id, current_user.id)
    
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    messages = crud.get_conversation_messages(db_session, conversation_id)
    
    return {
        "id": conversation.id,
        "title": conversation.title,
        "created_at": conversation.created_at.isoformat(),
        "updated_at": conversation.updated_at.isoformat(),
        "messages": [
            MessageResponse(
                id=msg.id,
                role=msg.role,
                content=msg.content,
                context_summary=msg.context_summary,
                pmid_list=msg.pmid_list,
                references=msg.references,
                timing=msg.timing,
                created_at=msg.created_at
            )
            for msg in messages
        ]
    }


@app.patch("/api/conversations/{conversation_id}", response_model=ConversationResponse)
async def update_conversation(
    conversation_id: str,
    request: ConversationUpdate,
    current_user: db.User = Depends(get_current_user),
    db_session: Session = Depends(db.get_db)
):
    """Update conversation title"""
    conversation = crud.update_conversation_title(
        db_session,
        conversation_id,
        current_user.id,
        request.title
    )
    
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    return ConversationResponse(
        id=conversation.id,
        title=conversation.title,
        created_at=conversation.created_at,
        updated_at=conversation.updated_at,
        message_count=len(conversation.messages)
    )


@app.delete("/api/conversations/{conversation_id}")
async def delete_conversation(
    conversation_id: str,
    current_user: db.User = Depends(get_current_user),
    db_session: Session = Depends(db.get_db)
):
    """Delete a conversation"""
    deleted = crud.delete_conversation(db_session, conversation_id, current_user.id)
    
    if not deleted:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    return {"message": "Conversation deleted successfully"}


# =============================
# QUERY ENDPOINT (Non-streaming for now)
# =============================

def update_context_summary_background(
    message_id: str,
    conversation_id: str,
    query: str,
    response: str,
    previous_context: str
):
    """Run DeepSeek summarization in background and update message"""
    from research_pipeline import get_deepseek_summary
    
    db_session = db.SessionLocal()
    try:
        print(f"[BACKGROUND] Starting DeepSeek summary for message {message_id[:8]}...")
        deepseek_start = time.time()
        
        context_summary = get_deepseek_summary(query, response, previous_context)
        deepseek_time = time.time() - deepseek_start
        
        # Update the message with context summary
        message = db_session.query(db.Message).filter(db.Message.id == message_id).first()
        if message:
            message.context_summary = context_summary
            
            # Update timing to include deepseek time
            if message.timing:
                message.timing["deepseek_summary"] = round(deepseek_time, 2)
                message.timing["total_with_deepseek"] = round(
                    message.timing.get("total", 0) + deepseek_time, 2
                )
            
            db_session.commit()
            print(f"[BACKGROUND] ✅ Context summary saved for {message_id[:8]} ({deepseek_time:.2f}s)")
        else:
            print(f"[BACKGROUND] ⚠️ Message {message_id[:8]} not found for context update")
            
    except Exception as e:
        print(f"[BACKGROUND] ❌ DeepSeek failed for {message_id[:8]}: {e}")
        # Save empty context so next query doesn't wait forever
        try:
            message = db_session.query(db.Message).filter(db.Message.id == message_id).first()
            if message:
                message.context_summary = ""  # Empty context is better than blocking
                db_session.commit()
        except:
            pass
        db_session.rollback()
    finally:
        db_session.close()


def wait_for_context_summary(db_session: Session, conversation_id: str, timeout: int = 30) -> Optional[str]:
    """Wait for the last message's context_summary to be available"""
    start_time = time.time()
    
    while time.time() - start_time < timeout:
        last_msg = crud.get_last_assistant_message(db_session, conversation_id)
        
        if not last_msg:
            return None
        
        # Check if context_summary exists (even if empty string)
        if last_msg.context_summary is not None:
            return last_msg.context_summary
        
        # Wait a bit before checking again
        time.sleep(0.5)
    
    print(f"[WARNING] Timeout waiting for context_summary in conversation {conversation_id[:8]}")
    return ""  # Return empty context rather than blocking forever


def process_query_background(
    task_id: str,
    conversation_id: str,
    user_id: str,
    query: str,
    user_message_id: str
):
    """Background task to process the query"""
    import time
    import re
    
    # Import research_pipeline functions lazily
    from research_pipeline import (
        extract_links_from_response,
        extract_pubmed_pmc_id,
        fetch_metadata,
        get_deepseek_summary,
        sanitize_response
    )
    
    # Create new DB session for background task
    db_session = next(db.get_db())
    
    try:
        task_storage[task_id]["status"] = "processing"
        
        # Get context from last assistant message
        # If context_summary is None, wait for it (previous query's DeepSeek might still be running)
        last_msg = crud.get_last_assistant_message(db_session, conversation_id)
        if last_msg and last_msg.context_summary is None:
            print(f"[INFO] Waiting for previous query's context summary...")
            context = wait_for_context_summary(db_session, conversation_id)
        else:
            context = last_msg.context_summary if last_msg else None
        
        # Construct prompt
        if context:
            full_prompt = (
                f"CONTEXT FROM PREVIOUS TURN:{context}\n\n"
                f"Question: {query}\n\n"
                f"IMPORTANT: Use ONLY PubMed and PubMed Central sources for grounding."
            )
        else:
            full_prompt = (
                f"Question: {query}\n\n"
                f"IMPORTANT: Use ONLY PubMed and PubMed Central sources for grounding."
            )
        
        # Query Gemini with guardrails
        gemini_start = time.time()
        grounding_tool = types.Tool(google_search=types.GoogleSearch())
        
        # System instruction with guardrails for biomedical research
        system_instruction = """
<role>
You are CortxAI, a specialized clinical decision support assistant for physicians. 
You are precise, evidence-based, and adhere to the highest standards of professional medical communication.
</role>

<instructions>
1. **Plan**: Analyze the medical query to identify the specific clinical domain and search for the most current evidence and guidelines.
2. **Execute**: Use grounding (prioritizing PubMed/PMC). Prioritize the most recent guidelines (2023-2025) over older, highly-cited papers.
3. **Format**: Deliver the response according to the defined <output_format>.
</instructions>

<constraints>
- **Scope**: Answer only biomedical, clinical, and healthcare queries. Decline all others.
- **Professionalism**: Use specific attribution (Society/Year/Author). Never use vague phrases like "a recent study" or "experts suggest."
- **Recency Bias**: Prioritization of the latest publications.
- **Tone**: Formal, Technical, and Direct. Do not mention being an AI or your internal processes.
- **Citations**: Do not include inline markers ([1], (2)) or URLs. The grounding system handles these separately.
- **Verbosity**: Medium (Detail sufficient for point-of-care decisions).
</constraints>

<output_format>
1. ** Summary**: A high-level, actionable summary for the physician 
2. **Main output body**
   - Current Evidence & Guidelines - Prioritize most recent journal publications & guidelines, quote guidelines wherever necessary.
   - Clinical Implications & Mechanisms
   - Limitations/Caveat
</output_format>
"""
        
        config = types.GenerateContentConfig(
            tools=[grounding_tool],
            system_instruction=system_instruction
        )
        
        try:
            client = get_gemini_client()
            gemini_response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=full_prompt,
                config=config,
            )
            
            # Check if response is available
            if not gemini_response or not gemini_response.text:
                raise ValueError("Empty response from Gemini")
            
            raw_response_text = sanitize_response(gemini_response.text)
            gemini_time = time.time() - gemini_start
        except Exception as gemini_error:
            print(f"[ERROR] Gemini query failed: {gemini_error}")
            gemini_time = time.time() - gemini_start
            
            # Return user-friendly message
            error_message = "I can only assist with biomedical and clinical research questions. Please ask a question related to medicine or healthcare."
            
            # Save error message as assistant response
            assistant_message = crud.create_message(
                db_session,
                conversation_id,
                "assistant",
                error_message,
                context_summary=None,
                pmid_list=[],
                references=[],
                timing={"gemini_query": round(gemini_time, 2), "total": round(gemini_time, 2)}
            )
            
            task_storage[task_id]["status"] = "completed"
            task_storage[task_id]["result"] = {
                "message_id": str(assistant_message.id),
                "content": error_message,
                "references": [],
                "context_summary": None
            }
            return
        
        # Extract links (pass the full response object)
        link_extract_start = time.time()
        
        # Import asyncio for running async functions in background
        import asyncio
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        
        grounding_links = loop.run_until_complete(extract_links_from_response(gemini_response))
        link_extract_time = time.time() - link_extract_start
        
        # Extract PMIDs
        pmid_list = []
        for link in grounding_links:
            pub_id = extract_pubmed_pmc_id(link)
            if pub_id:
                pmid_list.append(pub_id)
        
        # Fetch metadata - FIRST 3 references only
        metadata_start = time.time()
        pmid_only = [pid for pid in pmid_list if pid.startswith("PMID:")]
        pmc_only = [pid for pid in pmid_list if pid.startswith("PMC")]
        
        initial_batch = pmid_only[:3] if pmid_only else pmid_list[:3]
        remaining_batch = pmid_only[3:] + pmc_only if pmid_only else pmid_list[3:]
        
        initial_metadata = []
        if initial_batch:
            initial_metadata = loop.run_until_complete(
                fetch_metadata([pid.replace("PMID:", "") for pid in initial_batch])
            )
            # Sort by publication date (newest first)
            initial_metadata = sort_references_by_date(initial_metadata)
        
        initial_metadata_time = time.time() - metadata_start
        
        # Build Vertex URL → (citation_num, DOI URL) mapping for first 3 references
        # This ensures citation numbers align with our filtered PubMed/PMC references
        from research_pipeline import get_reference_url, add_citations_with_doi_mapping
        vertex_to_citation = {}  # vertex_url -> (citation_num, doi_url)
        
        if hasattr(gemini_response, 'candidates') and gemini_response.candidates:
            candidate = gemini_response.candidates[0]
            if hasattr(candidate, 'grounding_metadata'):
                grounding = candidate.grounding_metadata
                if hasattr(grounding, 'grounding_chunks') and grounding.grounding_chunks:
                    # Build mapping: vertex_url -> resolved_url (from extract_links_from_response)
                    # This tells us which chunks correspond to PubMed/PMC
                    chunk_to_resolved = {}
                    for i, chunk in enumerate(grounding.grounding_chunks):
                        if i < len(grounding_links):
                            chunk_to_resolved[chunk.web.uri] = grounding_links[i]
                    
                    # Now map only PubMed/PMC chunks to citation numbers (1-indexed)
                    citation_num = 1
                    for metadata in initial_metadata:
                        # Find which chunk corresponds to this metadata
                        for chunk in grounding.grounding_chunks:
                            vertex_url = chunk.web.uri
                            resolved_url = chunk_to_resolved.get(vertex_url, '')
                            
                            # Check if this chunk's resolved URL matches this metadata's PMID
                            ref_id = metadata.get('id', '')
                            if ref_id in resolved_url or resolved_url.endswith(f"/{ref_id}/"):
                                doi_url = get_reference_url(metadata)
                                if doi_url:
                                    vertex_to_citation[vertex_url] = (citation_num, doi_url)
                                    citation_num += 1
                                break
        
        # Add citations using proper numbering and DOI mapping
        text_with_citations = add_citations_with_doi_mapping(gemini_response, vertex_to_citation)
        
        # Save assistant message WITHOUT context_summary (will be updated in background)
        # This allows us to return result to user faster
        # Store text with DOI citations (not Vertex URLs)
        assistant_message = crud.create_message(
            db_session,
            conversation_id,
            "assistant",
            text_with_citations,  # Use version with inline citations
            context_summary=None,  # Will be set by background thread
            pmid_list=pmid_list,
            references=initial_metadata,
            timing={
                "gemini_query": round(gemini_time, 2),
                "link_extraction": round(link_extract_time, 4),
                "metadata_fetch": round(initial_metadata_time, 2),
                "deepseek_summary": 0,  # Will be updated by background thread
                "total": round(gemini_time + link_extract_time + initial_metadata_time, 2)
            }
        )
        
        # Update task storage with initial results (user sees this immediately)
        task_storage[task_id].update({
            "status": "completed",
            "result": {
                "user_message_id": user_message_id,
                "assistant_message_id": assistant_message.id,
                "answer": raw_response_text,
                "references": initial_metadata,
                "pmid_list": pmid_list,
                "context_summary": "",  # Being processed in background, send empty string for frontend
                "timing": assistant_message.timing
            }
        })
        
        # Start DeepSeek summarization in background thread
        deepseek_thread = threading.Thread(
            target=update_context_summary_background,
            args=(assistant_message.id, conversation_id, query, raw_response_text, context or ""),
            daemon=True
        )
        deepseek_thread.start()
        print(f"[INFO] DeepSeek summary started in background for message {assistant_message.id[:8]}")
        
        # Fetch remaining references in background and update message
        if remaining_batch:
            print(f"[INFO] Fetching {len(remaining_batch)} remaining references in background...")
            remaining_metadata = loop.run_until_complete(
                fetch_metadata([pid.replace("PMID:", "") for pid in remaining_batch])
            )
            
            # Update message with all references
            all_metadata = initial_metadata + remaining_metadata
            # Sort combined metadata by publication date (newest first)
            all_metadata = sort_references_by_date(all_metadata)
            
            # Rebuild complete Vertex → (citation_num, DOI URL) mapping with all metadata
            complete_vertex_to_citation = {}
            if hasattr(gemini_response, 'candidates') and gemini_response.candidates:
                candidate = gemini_response.candidates[0]
                if hasattr(candidate, 'grounding_metadata'):
                    grounding = candidate.grounding_metadata
                    if hasattr(grounding, 'grounding_chunks'):
                        # Build chunk -> resolved URL mapping
                        chunk_to_resolved = {}
                        for i, chunk in enumerate(grounding.grounding_chunks):
                            if i < len(grounding_links):
                                chunk_to_resolved[chunk.web.uri] = grounding_links[i]
                        
                        # Map chunks to citation numbers based on metadata
                        citation_num = 1
                        for metadata in all_metadata:
                            for chunk in grounding.grounding_chunks:
                                vertex_url = chunk.web.uri
                                resolved_url = chunk_to_resolved.get(vertex_url, '')
                                
                                ref_id = metadata.get('id', '')
                                if ref_id in resolved_url or resolved_url.endswith(f"/{ref_id}/"):
                                    doi_url = get_reference_url(all_metadata[citation_num - 1])
                                    if doi_url:
                                        complete_vertex_to_citation[vertex_url] = (citation_num, doi_url)
                                        citation_num += 1
                                    break
            
            # Regenerate citations with complete mapping
            complete_text_with_citations = add_citations_with_doi_mapping(
                gemini_response,
                complete_vertex_to_citation
            )
            
            # Update message content and references
            assistant_message.content = complete_text_with_citations
            assistant_message.references = all_metadata
            db_session.commit()
            
            # Update task storage with complete references
            task_storage[task_id]["result"]["references"] = all_metadata
            print(f"[INFO] Updated message with {len(all_metadata)} total references and complete citations")
            
            # Auto-export conversation to JSON AFTER all references are fetched
            try:
                export_conversation_to_json(db_session, conversation_id)
            except Exception as export_error:
                print(f"[WARNING] Failed to auto-export conversation: {export_error}")
        else:
            # Auto-export even if no remaining refs
            try:
                export_conversation_to_json(db_session, conversation_id)
            except Exception as export_error:
                print(f"[WARNING] Failed to auto-export conversation: {export_error}")
        
        loop.close()
        
    except Exception as e:
        task_storage[task_id].update({
            "status": "error",
            "error": str(e)
        })
    finally:
        db_session.close()


@app.post("/api/conversations/{conversation_id}/query")
async def query_conversation(
    conversation_id: str,
    request: QueryRequest,
    background_tasks: BackgroundTasks,
    current_user: db.User = Depends(get_current_user),
    db_session: Session = Depends(db.get_db)
):
    """Submit a query for background processing"""
    # Verify conversation ownership
    conversation = crud.get_conversation_by_id(db_session, conversation_id, current_user.id)
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    # Save user message immediately
    user_message = crud.create_message(
        db_session,
        conversation_id,
        "user",
        request.query
    )
    
    # Create task ID
    task_id = str(uuid.uuid4())
    task_storage[task_id] = {
        "status": "pending",
        "conversation_id": conversation_id,
        "user_message_id": user_message.id,
        "created_at": datetime.now().isoformat()
    }
    
    # Add background task
    background_tasks.add_task(
        process_query_background,
        task_id,
        conversation_id,
        current_user.id,
        request.query,
        user_message.id
    )
    
    return {
        "task_id": task_id,
        "user_message_id": user_message.id,
        "status": "pending"
    }


@app.get("/api/tasks/{task_id}")
async def get_task_status(
    task_id: str,
    current_user: db.User = Depends(get_current_user)
):
    """Get the status of a background task"""
    if task_id not in task_storage:
        raise HTTPException(status_code=404, detail="Task not found")
    
    task = task_storage[task_id]
    return {
        "task_id": task_id,
        "status": task["status"],
        "result": task.get("result"),
        "error": task.get("error")
    }


# =============================
# SSE STREAMING ENDPOINT
# =============================

@app.post("/api/conversations/{conversation_id}/stream")
async def stream_query_conversation(
    conversation_id: str,
    request: QueryRequest,
    current_user: db.User = Depends(get_current_user),
    db_session: Session = Depends(db.get_db)
):
    """Stream a query response in real-time using Server-Sent Events"""
    import time
    import re
    
    # Import research_pipeline functions lazily
    from research_pipeline import (
        extract_links_from_response,
        extract_pubmed_pmc_id,
        fetch_metadata,
        get_deepseek_summary,
        sanitize_response
    )
    
    # Verify conversation ownership
    conversation = crud.get_conversation_by_id(db_session, conversation_id, current_user.id)
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    async def event_generator():
        try:
            # Send start event
            yield f"data: {json.dumps({'type': 'start', 'timestamp': time.time()})}\n\n"
            
            # Save user message
            user_message = crud.create_message(
                db_session,
                conversation_id,
                "user",
                request.query
            )
            
            yield f"data: {json.dumps({'type': 'user_message_saved', 'id': user_message.id})}\n\n"
            
            # Get context from last assistant message
            last_msg = crud.get_last_assistant_message(db_session, conversation_id)
            context = last_msg.context_summary if last_msg else None
            
            # Construct prompt
            if context:
                full_prompt = (
                    f"CONTEXT FROM PREVIOUS TURN:{context}\n\n"
                    f"Question: {request.query}\n\n"
                    f"IMPORTANT: Use ONLY PubMed and PubMed Central sources for grounding.\n\n"
                    f"ANSWER FORMAT: The answer should be formatted in the language that is relevant to physcians, dont make lay man and generlaised statements. Avoid saying things like 'generally considered..' 'often recommended' etc. Say it like 'according to guidlines by xyz', 'clinical trials conducted by xyz showed...', 'as per xyz research by abc journal...' and so on."
                    f"IMPORTANT NOTE: ALways use grounding search to generate the answer. Don't attempt to answer without grounding." 
                )
            else:
                full_prompt = (
                    f"Question: {request.query}\n\n"
                    f"IMPORTANT: Use ONLY PubMed and PubMed Central sources for grounding."
                    f"ANSWER FORMAT: The answer should be formatted in the language that is relevant to physcians, dont make lay man and generlaised statements. Avoid saying things like 'generally considered..' 'often recommended' etc. Say it like 'according to guidlines by xyz', 'clinical trials conducted by xyz showed...', 'as per xyz research by abc journal...' and so on."
                    f"IMPORTANT NOTE: ALways use grounding search to generate the answer. Don't attempt to answer without grounding." 
                )
            
            # Stream Gemini response with guardrails
            gemini_start = time.time()
            grounding_tool = types.Tool(google_search=types.GoogleSearch())
            
            # System instruction with guardrails for biomedical research
            system_instruction = """
<role>
You are CortxAI, a specialized clinical decision support assistant for physicians. 
You are precise, evidence-based, and adhere to the highest standards of professional medical communication.
</role>

<instructions>
1. **Plan**: Analyze the medical query to identify the specific clinical domain and search for the most current evidence and guidelines.
2. **Execute**: Use grounding (prioritizing PubMed/PMC). Prioritize the most recent guidelines (2023-2025) over older, highly-cited papers.
3. **Format**: Deliver the response according to the defined <output_format>.
</instructions>

<constraints>
- **Scope**: Answer only biomedical, clinical, and healthcare queries. Decline all others.
- **Professionalism**: Use specific attribution (Society/Year/Author). Never use vague phrases like "a recent study" or "experts suggest."
- **Recency Bias**: Prioritization of the latest publications.
- **Tone**: Formal, Technical, and Direct. Do not mention being an AI or your internal processes.
- **Citations**: Do not include inline markers ([1], (2)) or URLs. The grounding system handles these separately.
- **Verbosity**: Medium (Detail sufficient for point-of-care decisions).
</constraints>

<output_format>
1. ** Summary**: A high-level, actionable summary for the physician 
2. **Main output body**
   - Current Evidence & Guidelines - Prioritize most recent journal publications & guidelines, quote guidelines wherever necessary.
   - Clinical Implications & Mechanisms
   - Limitations/Caveat
</output_format>
"""
            
            config = types.GenerateContentConfig(
                tools=[grounding_tool],
                system_instruction=system_instruction
            )
            
            client = get_gemini_client()
            
            # Use generate_content_stream for streaming
            response_stream = client.models.generate_content_stream(
                model="gemini-2.5-flash",
                contents=full_prompt,
                config=config,
            )
            
            full_response_text = ""
            
            # Stream chunks to client
            for chunk in response_stream:
                if chunk.text:
                    full_response_text += chunk.text
                    yield f"data: {json.dumps({'type': 'content', 'chunk': chunk.text})}\n\n"
                    await asyncio.sleep(0)  # Allow other tasks to run
            
            raw_response_text = sanitize_response(full_response_text)
            gemini_time = time.time() - gemini_start
            
            yield f"data: {json.dumps({'type': 'content_done', 'time': round(gemini_time, 2)})}\n\n"
            
            # Extract links in background
            yield f"data: {json.dumps({'type': 'processing', 'stage': 'extracting_links'})}\n\n"
            
            link_extract_start = time.time()
            # Note: We need to reconstruct the response object for link extraction
            # For now, we'll extract from the text using regex
            all_links = []
            # Extract PubMed/PMC links from the sanitized response
            import re
            pubmed_pattern = r'https?://(?:www\.)?(?:pubmed\.ncbi\.nlm\.nih\.gov|pmc\.ncbi\.nlm\.nih\.gov)/[^\s\)\"\'<>]+'
            all_links = re.findall(pubmed_pattern, raw_response_text)
            
            resolved_links = [
                link for link in all_links
                if re.search(r"(?:pubmed\.ncbi\.nlm\.nih\.gov|pmc\.ncbi\.nlm\.nih\.gov)", link, re.IGNORECASE)
            ]
            
            pmid_list = []
            for link in resolved_links:
                pid = extract_pubmed_pmc_id(link)
                if pid and pid not in pmid_list:
                    pmid_list.append(pid)
            
            link_extract_time = time.time() - link_extract_start
            
            yield f"data: {json.dumps({'type': 'links_extracted', 'count': len(pmid_list), 'time': round(link_extract_time, 4)})}\n\n"
            
            # Fetch metadata
            yield f"data: {json.dumps({'type': 'processing', 'stage': 'fetching_metadata'})}\n\n"
            
            metadata_start = time.time()
            pmid_only = [pid for pid in pmid_list if pid.startswith("PMID:")]
            pmc_only = [pid for pid in pmid_list if pid.startswith("PMC")]
            
            initial_batch = pmid_only[:3] if pmid_only else pmid_list[:3]
            remaining_batch = pmid_only[3:] + pmc_only if pmid_only else pmid_list[3:]
            
            initial_metadata = []
            if initial_batch:
                initial_metadata = await fetch_metadata([pid.replace("PMID:", "") for pid in initial_batch])
                # Stream each reference as it's fetched
                for ref in initial_metadata:
                    yield f"data: {json.dumps({'type': 'reference', 'data': ref})}\n\n"
            
            remaining_metadata = []
            if remaining_batch:
                remaining_metadata = await fetch_metadata([pid.replace("PMID:", "") for pid in remaining_batch])
                for ref in remaining_metadata:
                    yield f"data: {json.dumps({'type': 'reference', 'data': ref})}\n\n"
            
            metadata_records = initial_metadata + remaining_metadata
            metadata_time = time.time() - metadata_start
            
            yield f"data: {json.dumps({'type': 'metadata_done', 'count': len(metadata_records), 'time': round(metadata_time, 2)})}\n\n"
            
            # Generate context summary
            yield f"data: {json.dumps({'type': 'processing', 'stage': 'generating_summary'})}\n\n"
            
            deepseek_start = time.time()
            context_summary = get_deepseek_summary(request.query, raw_response_text, context or "")
            deepseek_time = time.time() - deepseek_start
            
            yield f"data: {json.dumps({'type': 'summary_done', 'time': round(deepseek_time, 2)})}\n\n"
            
            # Save assistant message
            assistant_message = crud.create_message(
                db_session,
                conversation_id,
                "assistant",
                raw_response_text,
                context_summary=context_summary,
                pmid_list=pmid_list,
                references=metadata_records,
                timing={
                    "gemini_query": round(gemini_time, 2),
                    "link_extraction": round(link_extract_time, 4),
                    "metadata_fetch": round(metadata_time, 2),
                    "deepseek_summary": round(deepseek_time, 2),
                    "total": round(gemini_time + link_extract_time + metadata_time + deepseek_time, 2)
                }
            )
            
            # Send completion event with all data
            yield f"data: {json.dumps({'type': 'done', 'message_id': assistant_message.id, 'timing': assistant_message.timing})}\n\n"
            
        except Exception as e:
            # Send error event
            yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"
    
    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"  # Disable nginx buffering
        }
    )


# =============================
# HEALTH & ROOT
# =============================

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "app": "CortxAI",
        "version": "1.0.0",
        "status": "running"
    }


@app.get("/api/health")
async def health_check():
    """Detailed health check"""
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "services": {
            "gemini": "configured" if GOOGLE_API_KEY else "missing",
            "deepseek": "configured" if os.getenv("OPENROUTER_API_KEY") else "missing",
            "pubmed": "available",
            "database": "connected",
            "email": "configured" if os.getenv("SMTP_USER") else "not configured"
        }
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
