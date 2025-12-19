"""
Authentication utilities for Cortx AI
- OTP generation and email sending
- JWT token management
- Password hashing (future use)
"""

import os
import random
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from dotenv import load_dotenv

load_dotenv(override=True)

# JWT Configuration
SECRET_KEY = os.getenv("JWT_SECRET_KEY", "your-secret-key-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 30  # 30 days

# Email Configuration
SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER")  # Your Gmail address
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD")  # Gmail app password
FROM_EMAIL = os.getenv("FROM_EMAIL", SMTP_USER)
FROM_NAME = "CortxAI"


def generate_otp() -> str:
    """Generate a 6-digit OTP"""
    return str(random.randint(100000, 999999))


def send_otp_email(email: str, otp: str, name: str = "Doctor") -> bool:
    """
    Send OTP via email using Gmail SMTP
    
    Args:
        email: Recipient email
        otp: 6-digit OTP code
        name: Recipient name for personalization
    
    Returns:
        bool: True if sent successfully, False otherwise
    """
    try:
        # Create message
        msg = MIMEMultipart('alternative')
        msg['Subject'] = f"Your CortxAI Verification Code: {otp}"
        msg['From'] = f"{FROM_NAME} <{FROM_EMAIL}>"
        msg['To'] = email
        
        # HTML email body
        html = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ text-align: center; padding: 30px 0; }}
                .logo {{ font-size: 32px; font-weight: 700; color: #000; }}
                .otp-box {{ background: #f5f5f5; border-radius: 8px; padding: 30px; text-align: center; margin: 30px 0; }}
                .otp-code {{ font-size: 36px; font-weight: 700; letter-spacing: 8px; color: #0ea5e9; margin: 20px 0; }}
                .message {{ color: #262626; line-height: 1.6; margin: 20px 0; }}
                .footer {{ text-align: center; color: #737373; font-size: 14px; margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e5e5; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <div class="logo">CortxAI</div>
                    <p style="color: #737373;">www.cortx.in</p>
                </div>
                
                <p class="message">Hello {name},</p>
                
                <p class="message">
                    Thank you for joining CortxAI, your clinical decision support tool.
                    To complete your verification, please use the following code:
                </p>
                
                <div class="otp-box">
                    <div style="color: #737373; font-size: 14px; margin-bottom: 10px;">VERIFICATION CODE</div>
                    <div class="otp-code">{otp}</div>
                    <div style="color: #737373; font-size: 14px; margin-top: 10px;">Valid for 10 minutes</div>
                </div>
                
                <p class="message">
                    If you didn't request this code, please ignore this email.
                </p>
                
                <div class="footer">
                    <p>CortxAI - Your clinical decision support tool</p>
                    <p style="font-weight: bold; color: #0ea5e9; text-decoration: underline;">www.cortx.in</p>
                    <p>This is an automated message, please do not reply.</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        # Plain text fallback
        text = f"""
        Hello {name},
        
        Your CortxAI verification code is: {otp}
        
        This code will expire in 10 minutes.
        
        If you didn't request this code, please ignore this email.
        
        - CortxAI Team
        """
        
        part1 = MIMEText(text, 'plain')
        part2 = MIMEText(html, 'html')
        msg.attach(part1)
        msg.attach(part2)
        
        # Send email
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
            server.starttls()
            server.login(SMTP_USER, SMTP_PASSWORD)
            server.send_message(msg)
        
        print(f"✅ OTP email sent to {email}")
        return True
        
    except Exception as e:
        print(f"❌ Failed to send OTP email: {e}")
        return False


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """
    Create JWT access token
    
    Args:
        data: Data to encode in token (typically user_id and email)
        expires_delta: Token expiration time
    
    Returns:
        str: Encoded JWT token
    """
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    
    return encoded_jwt


def verify_token(token: str) -> Optional[dict]:
    """
    Verify and decode JWT token
    
    Args:
        token: JWT token string
    
    Returns:
        dict: Decoded token data, or None if invalid
    """
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        return None


def get_user_from_token(token: str) -> Optional[str]:
    """
    Extract user_id from JWT token
    
    Args:
        token: JWT token string
    
    Returns:
        str: user_id if valid, None otherwise
    """
    payload = verify_token(token)
    if payload:
        return payload.get("user_id")
    return None


# Test function
if __name__ == "__main__":
    print("Testing authentication utilities...\n")
    
    # Test OTP generation
    otp = generate_otp()
    print(f"Generated OTP: {otp}")
    
    # Test JWT token
    token = create_access_token({"user_id": "test-123", "email": "test@example.com"})
    print(f"\nGenerated Token: {token[:50]}...")
    
    # Verify token
    payload = verify_token(token)
    print(f"Decoded Payload: {payload}")
    
    # Test email (will fail without SMTP credentials)
    if SMTP_USER and SMTP_PASSWORD:
        print(f"\n📧 Testing email with credentials from .env...")
        result = send_otp_email("test@example.com", otp, "Test Doctor")
        print(f"Email send result: {'✅ Success' if result else '❌ Failed'}")
    else:
        print("\n⚠️  SMTP credentials not found in .env - email sending skipped")
        print("Add SMTP_USER and SMTP_PASSWORD to .env for email functionality")
