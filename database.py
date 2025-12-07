"""
Database models and configuration for Cortx AI
Using SQLAlchemy with SQLite (easy migration to PostgreSQL later)
"""

from sqlalchemy import create_engine, Column, String, Integer, Boolean, DateTime, Text, ForeignKey, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime, timedelta
import uuid

# Database URL (SQLite for now, easy to switch to PostgreSQL)
DATABASE_URL = "sqlite:///./cortx_ai.db"

engine = create_engine(
    DATABASE_URL, 
    connect_args={"check_same_thread": False},  # Needed for SQLite
    echo=False  # Set to True for SQL debugging
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


# Helper function to generate UUIDs
def generate_uuid():
    return str(uuid.uuid4())


class User(Base):
    """Doctor/medical professional user"""
    __tablename__ = "users"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    email = Column(String(255), unique=True, nullable=False, index=True)
    full_name = Column(String(255), nullable=False)
    specialty = Column(String(255), nullable=False)
    years_of_experience = Column(Integer, nullable=False)
    institution = Column(String(255), nullable=False)
    country = Column(String(100), nullable=False)
    license_number = Column(String(100), nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    last_login = Column(DateTime, nullable=True)
    is_verified = Column(Boolean, default=True)  # Set to True after OTP verification
    
    # Relationships
    conversations = relationship("Conversation", back_populates="user", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<User {self.email} - {self.specialty}>"


class OTPCode(Base):
    """OTP codes for email verification"""
    __tablename__ = "otp_codes"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    email = Column(String(255), nullable=False, index=True)
    code = Column(String(6), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    expires_at = Column(DateTime, nullable=False)
    is_used = Column(Boolean, default=False)
    
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        if not self.expires_at:
            self.expires_at = datetime.utcnow() + timedelta(minutes=10)
    
    def is_valid(self):
        """Check if OTP is still valid"""
        return not self.is_used and datetime.utcnow() < self.expires_at
    
    def __repr__(self):
        return f"<OTP {self.email} - {'valid' if self.is_valid() else 'invalid'}>"


class Conversation(Base):
    """Chat conversation"""
    __tablename__ = "conversations"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    title = Column(String(255), nullable=False, default="New Conversation")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="conversations")
    messages = relationship("Message", back_populates="conversation", cascade="all, delete-orphan", order_by="Message.created_at")
    
    def __repr__(self):
        return f"<Conversation {self.title[:30]}>"


class Message(Base):
    """Individual message in a conversation"""
    __tablename__ = "messages"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    conversation_id = Column(String, ForeignKey("conversations.id"), nullable=False)
    role = Column(String(10), nullable=False)  # 'user' or 'assistant'
    content = Column(Text, nullable=False)
    
    # Assistant-specific fields
    context_summary = Column(Text, nullable=True)  # For next turn context
    pmid_list = Column(JSON, nullable=True)  # Array of PMIDs
    references = Column(JSON, nullable=True)  # Array of reference objects
    timing = Column(JSON, nullable=True)  # Performance metrics
    
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    conversation = relationship("Conversation", back_populates="messages")
    
    def __repr__(self):
        return f"<Message {self.role} - {self.content[:50]}>"


# Database initialization
def init_db():
    """Create all tables"""
    Base.metadata.create_all(bind=engine)
    print("✅ Database tables created successfully")


def get_db():
    """Dependency to get database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


if __name__ == "__main__":
    # Initialize database when run directly
    init_db()
    print("\nDatabase schema:")
    for table in Base.metadata.sorted_tables:
        print(f"  - {table.name}")
