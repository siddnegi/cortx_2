"""
CRUD operations for Cortx AI database
"""

from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
import database as db
import auth


# =============================
# USER OPERATIONS
# =============================

def create_user(
    db_session: Session,
    email: str,
    full_name: str,
    specialty: str,
    years_of_experience: int,
    institution: str,
    country: str,
    license_number: Optional[str] = None
) -> db.User:
    """Create a new user"""
    user = db.User(
        email=email.lower(),
        full_name=full_name,
        specialty=specialty,
        years_of_experience=years_of_experience,
        institution=institution,
        country=country,
        license_number=license_number
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


def get_user_by_email(db_session: Session, email: str) -> Optional[db.User]:
    """Get user by email"""
    return db_session.query(db.User).filter(db.User.email == email.lower()).first()


def get_user_by_id(db_session: Session, user_id: str) -> Optional[db.User]:
    """Get user by ID"""
    return db_session.query(db.User).filter(db.User.id == user_id).first()


def update_last_login(db_session: Session, user_id: str):
    """Update user's last login timestamp"""
    user = get_user_by_id(db_session, user_id)
    if user:
        user.last_login = datetime.utcnow()
        db_session.commit()


# =============================
# OTP OPERATIONS
# =============================

def create_otp(db_session: Session, email: str) -> tuple[db.OTPCode, str]:
    """
    Create and send OTP code
    Returns: (OTPCode object, otp_string)
    """
    # Generate OTP
    otp_code = auth.generate_otp()
    
    # Create OTP record
    otp = db.OTPCode(email=email.lower(), code=otp_code)
    db_session.add(otp)
    db_session.commit()
    db_session.refresh(otp)
    
    return otp, otp_code


def verify_otp(db_session: Session, email: str, code: str) -> bool:
    """Verify OTP code"""
    otp = (
        db_session.query(db.OTPCode)
        .filter(db.OTPCode.email == email.lower(), db.OTPCode.code == code)
        .order_by(db.OTPCode.created_at.desc())
        .first()
    )
    
    if otp and otp.is_valid():
        otp.is_used = True
        db_session.commit()
        return True
    
    return False


def cleanup_expired_otps(db_session: Session):
    """Delete expired OTP codes"""
    expired = db_session.query(db.OTPCode).filter(
        db.OTPCode.expires_at < datetime.utcnow()
    ).delete()
    db_session.commit()
    return expired


# =============================
# CONVERSATION OPERATIONS
# =============================

def create_conversation(
    db_session: Session,
    user_id: str,
    title: str = "New Conversation"
) -> db.Conversation:
    """Create a new conversation"""
    conversation = db.Conversation(user_id=user_id, title=title)
    db_session.add(conversation)
    db_session.commit()
    db_session.refresh(conversation)
    return conversation


def get_user_conversations(
    db_session: Session,
    user_id: str,
    limit: int = 50
) -> List[db.Conversation]:
    """Get all conversations for a user"""
    return (
        db_session.query(db.Conversation)
        .filter(db.Conversation.user_id == user_id)
        .order_by(db.Conversation.updated_at.desc())
        .limit(limit)
        .all()
    )


def get_conversation_by_id(
    db_session: Session,
    conversation_id: str,
    user_id: str
) -> Optional[db.Conversation]:
    """Get conversation by ID (with user ownership check)"""
    return (
        db_session.query(db.Conversation)
        .filter(
            db.Conversation.id == conversation_id,
            db.Conversation.user_id == user_id
        )
        .first()
    )


def update_conversation_title(
    db_session: Session,
    conversation_id: str,
    user_id: str,
    title: str
) -> Optional[db.Conversation]:
    """Update conversation title"""
    conversation = get_conversation_by_id(db_session, conversation_id, user_id)
    if conversation:
        conversation.title = title
        conversation.updated_at = datetime.utcnow()
        db_session.commit()
        db_session.refresh(conversation)
    return conversation


def delete_conversation(
    db_session: Session,
    conversation_id: str,
    user_id: str
) -> bool:
    """Delete a conversation"""
    conversation = get_conversation_by_id(db_session, conversation_id, user_id)
    if conversation:
        db_session.delete(conversation)
        db_session.commit()
        return True
    return False


# =============================
# MESSAGE OPERATIONS
# =============================

def create_message(
    db_session: Session,
    conversation_id: str,
    role: str,
    content: str,
    context_summary: Optional[str] = None,
    pmid_list: Optional[list] = None,
    references: Optional[list] = None,
    timing: Optional[dict] = None
) -> db.Message:
    """Create a new message"""
    message = db.Message(
        conversation_id=conversation_id,
        role=role,
        content=content,
        context_summary=context_summary,
        pmid_list=pmid_list,
        references=references,
        timing=timing
    )
    db_session.add(message)
    
    # Update conversation's updated_at timestamp
    conversation = db_session.query(db.Conversation).filter(
        db.Conversation.id == conversation_id
    ).first()
    if conversation:
        conversation.updated_at = datetime.utcnow()
    
    db_session.commit()
    db_session.refresh(message)
    return message


def get_conversation_messages(
    db_session: Session,
    conversation_id: str
) -> List[db.Message]:
    """Get all messages in a conversation"""
    return (
        db_session.query(db.Message)
        .filter(db.Message.conversation_id == conversation_id)
        .order_by(db.Message.created_at.asc())
        .all()
    )


def get_last_assistant_message(
    db_session: Session,
    conversation_id: str
) -> Optional[db.Message]:
    """Get the last assistant message (for context)"""
    return (
        db_session.query(db.Message)
        .filter(
            db.Message.conversation_id == conversation_id,
            db.Message.role == "assistant"
        )
        .order_by(db.Message.created_at.desc())
        .first()
    )


# =============================
# UTILITY FUNCTIONS
# =============================

def get_user_stats(db_session: Session, user_id: str) -> dict:
    """Get user statistics"""
    user = get_user_by_id(db_session, user_id)
    if not user:
        return {}
    
    conversation_count = (
        db_session.query(db.Conversation)
        .filter(db.Conversation.user_id == user_id)
        .count()
    )
    
    message_count = (
        db_session.query(db.Message)
        .join(db.Conversation)
        .filter(db.Conversation.user_id == user_id)
        .count()
    )
    
    return {
        "user_id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "specialty": user.specialty,
        "conversations": conversation_count,
        "messages": message_count,
        "member_since": user.created_at.isoformat(),
        "last_login": user.last_login.isoformat() if user.last_login else None
    }


# Test functions
if __name__ == "__main__":
    print("Testing CRUD operations...\n")
    
    # Initialize database
    db.init_db()
    
    # Create session
    session = next(db.get_db())
    
    try:
        # Test user creation
        print("1. Creating test user...")
        user = create_user(
            session,
            email="dr.john@example.com",
            full_name="Dr. John Smith",
            specialty="Cardiology",
            years_of_experience=15,
            institution="City Hospital",
            country="USA",
            license_number="MD123456"
        )
        print(f"   ✅ Created: {user}")
        
        # Test OTP
        print("\n2. Creating OTP...")
        otp, code = create_otp(session, user.email)
        print(f"   ✅ OTP created: {code}")
        
        # Test OTP verification
        print("\n3. Verifying OTP...")
        valid = verify_otp(session, user.email, code)
        print(f"   ✅ OTP verification: {valid}")
        
        # Test conversation creation
        print("\n4. Creating conversation...")
        conv = create_conversation(session, user.id, "Test Conversation")
        print(f"   ✅ Created: {conv}")
        
        # Test message creation
        print("\n5. Creating messages...")
        msg1 = create_message(session, conv.id, "user", "What is hypertension?")
        print(f"   ✅ User message: {msg1}")
        
        msg2 = create_message(
            session,
            conv.id,
            "assistant",
            "Hypertension is high blood pressure...",
            context_summary="Discussion about hypertension",
            pmid_list=["PMID:12345", "PMID:67890"],
            timing={"total": 25.5}
        )
        print(f"   ✅ Assistant message: {msg2}")
        
        # Test retrieval
        print("\n6. Retrieving data...")
        user_convs = get_user_conversations(session, user.id)
        print(f"   ✅ User has {len(user_convs)} conversation(s)")
        
        messages = get_conversation_messages(session, conv.id)
        print(f"   ✅ Conversation has {len(messages)} message(s)")
        
        # Test stats
        print("\n7. User statistics...")
        stats = get_user_stats(session, user.id)
        print(f"   ✅ Stats: {stats}")
        
        print("\n✅ All CRUD tests passed!")
        
    except Exception as e:
        print(f"\n❌ Error: {e}")
        session.rollback()
    finally:
        session.close()
