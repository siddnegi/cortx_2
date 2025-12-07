"""
FastAPI Backend for Medical Research Chat Pipeline
Provides REST API endpoints for the research pipeline
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import asyncio
from datetime import datetime
import os
from dotenv import load_dotenv

# Import pipeline functions
from research_pipeline import (
    extract_links_from_response,
    extract_pubmed_pmc_id,
    fetch_metadata,
    get_deepseek_summary,
    sanitize_response,
    add_citations
)

load_dotenv(override=True)

# Initialize Gemini client
from google import genai
from google.genai import types

GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
if not GOOGLE_API_KEY:
    raise ValueError("GOOGLE_API_KEY not found in environment variables")

client_gemini = genai.Client(api_key=GOOGLE_API_KEY)

app = FastAPI(
    title="Medical Research Chat API",
    description="Backend API for medical research queries with PubMed/PMC grounding",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models
class QueryRequest(BaseModel):
    query: str
    context: Optional[str] = None  # Previous dialogue summary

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

class QueryResponse(BaseModel):
    answer: str
    references: List[Reference]
    context_summary: str
    timing: Dict[str, float]
    pmid_list: List[str]

class HealthResponse(BaseModel):
    status: str
    timestamp: str

# In-memory session storage (use Redis/database in production)
sessions: Dict[str, List[Dict[str, Any]]] = {}

@app.get("/", response_model=HealthResponse)
async def root():
    """Health check endpoint"""
    return {
        "status": "Medical Research Chat API is running",
        "timestamp": datetime.now().isoformat()
    }

@app.post("/api/query", response_model=QueryResponse)
async def process_query(request: QueryRequest):
    """
    Process a medical research query
    
    - **query**: The user's medical research question
    - **context**: Optional context from previous conversation turns
    """
    import time
    
    try:
        # Construct prompt with context if available
        if request.context:
            full_prompt = (
                f"CONTEXT FROM PREVIOUS TURN:{request.context}\n\n"
                f"Question: {request.query}\n\n"
                f"IMPORTANT: Use ONLY PubMed and PubMed Central sources for grounding."
            )
        else:
            full_prompt = (
                f"Question: {request.query}\n\n"
                f"IMPORTANT: Use ONLY PubMed and PubMed Central sources for grounding."
            )
        
        # Query Gemini
        gemini_start = time.time()
        grounding_tool = types.Tool(google_search=types.GoogleSearch())
        config = types.GenerateContentConfig(tools=[grounding_tool])
        
        gemini_response = client_gemini.models.generate_content(
            model="gemini-2.0-flash-exp",
            contents=full_prompt,
            config=config,
        )
        
        raw_response_text = sanitize_response(gemini_response.text)
        gemini_time = time.time() - gemini_start
        
        # Extract PubMed/PMC links
        link_extract_start = time.time()
        all_links = await extract_links_from_response(gemini_response)
        
        import re
        resolved_links = [
            link for link in all_links
            if re.search(r"(?:pubmed\.ncbi\.nlm\.nih\.gov|pmc\.ncbi\.nlm\.nih\.gov)", link, re.IGNORECASE)
        ]
        
        # Extract PubMed IDs
        pmid_list = []
        for link in resolved_links:
            pid = extract_pubmed_pmc_id(link)
            if pid and pid not in pmid_list:
                pmid_list.append(pid)
        
        link_extract_time = time.time() - link_extract_start
        
        # Separate PMID and PMC for prioritized fetching
        pmid_only = [pid for pid in pmid_list if pid.startswith("PMID:")]
        pmc_only = [pid for pid in pmid_list if pid.startswith("PMC")]
        
        # Fetch first 3 PMID references for quick response
        initial_batch = pmid_only[:3] if pmid_only else pmid_list[:3]
        remaining_batch = pmid_only[3:] + pmc_only if pmid_only else pmid_list[3:]
        
        # Fetch initial metadata
        metadata_start = time.time()
        initial_metadata = []
        if initial_batch:
            initial_metadata = await fetch_metadata([pid.replace("PMID:", "") for pid in initial_batch])
        
        # Fetch remaining metadata
        remaining_metadata = []
        if remaining_batch:
            remaining_metadata = await fetch_metadata([pid.replace("PMID:", "") for pid in remaining_batch])
        
        metadata_records = initial_metadata + remaining_metadata
        metadata_time = time.time() - metadata_start
        
        # Generate context summary
        deepseek_start = time.time()
        context_summary = get_deepseek_summary(request.query, raw_response_text, request.context or "")
        deepseek_time = time.time() - deepseek_start
        
        # Format references
        references = []
        for record in metadata_records:
            references.append(Reference(
                id=record.get('id', ''),
                title=record.get('title', ''),
                authors=record.get('authors', ''),
                journal=record.get('journal', ''),
                citations=record.get('citations', 0),
                h_index=record.get('h_index'),
                quartile=record.get('quartile'),
                journal_type=record.get('journal_type'),
                doi=record.get('doi'),
                date_of_publishing=record.get('date_of_publishing')
            ))
        
        return QueryResponse(
            answer=raw_response_text,
            references=references,
            context_summary=context_summary,
            timing={
                "gemini_query": round(gemini_time, 2),
                "link_extraction": round(link_extract_time, 4),
                "metadata_fetch": round(metadata_time, 2),
                "deepseek_summary": round(deepseek_time, 2),
                "total": round(gemini_time + link_extract_time + metadata_time + deepseek_time, 2)
            },
            pmid_list=pmid_list
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing query: {str(e)}")

@app.get("/api/health")
async def health_check():
    """Detailed health check with API status"""
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "services": {
            "gemini": "configured" if GOOGLE_API_KEY else "missing",
            "deepseek": "configured" if os.getenv("OPENROUTER_API_KEY") else "missing",
            "pubmed": "available"
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
