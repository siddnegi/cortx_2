# Cortx AI Backend - Complete Authentication System

## ✅ What's Been Built

### Database Models (`database.py`)
- **User**: Email, full name, specialty, experience, institution, country, license number
- **OTPCode**: 6-digit codes with 10-minute expiry
- **Conversation**: User conversations with timestamps
- **Message**: Chat messages with role, content, references, timing

### Authentication (`auth.py`)
- OTP generation (6-digit codes)
- Email sending (Gmail SMTP with branded HTML template)
- JWT token creation and verification (7-day expiry)

### CRUD Operations (`crud.py`)
- Complete database operations for all models
- User management
- OTP verification
- Conversation and message handling

### API Endpoints (`backend_complete.py`)

#### Authentication Endpoints
- `POST /api/auth/signup` - Register new doctor
- `POST /api/auth/send-otp` - Send OTP to email
- `POST /api/auth/verify-otp` - Verify OTP and get JWT token
- `GET /api/auth/me` - Get current user info
- `POST /api/auth/logout` - Logout

#### Conversation Endpoints
- `POST /api/conversations` - Create new conversation
- `GET /api/conversations` - List user's conversations
- `GET /api/conversations/{id}` - Get conversation with messages
- `PATCH /api/conversations/{id}` - Update conversation title
- `DELETE /api/conversations/{id}` - Delete conversation

#### Query Endpoint
- `POST /api/conversations/{id}/query` - Process medical research query

#### Utility Endpoints
- `GET /` - Root endpoint
- `GET /api/health` - Health check

## 🚀 How to Run

### Step 1: Configure Environment Variables

Edit `.env` file and add your Gmail credentials for OTP emails:

```env
SMTP_USER=your_gmail@gmail.com
SMTP_PASSWORD=your_gmail_app_password
```

To get a Gmail app password:
1. Go to Google Account settings
2. Enable 2-Factor Authentication
3. Go to Security → App Passwords
4. Generate password for "Mail"

### Step 2: Start the Backend Server

**Open Terminal/PowerShell Window #1:**

```powershell
cd c:\Users\Lenovo\Documents\cortx_2_0
python -m uvicorn backend_complete:app --host 127.0.0.1 --port 8000
```

Leave this window running! You should see:
```
✅ Database tables created successfully
INFO: Uvicorn running on http://127.0.0.1:8000
```

### Step 3: Test the API

**Open Terminal/PowerShell Window #2 (NEW WINDOW):**

```powershell
cd c:\Users\Lenovo\Documents\cortx_2_0
python quick_test.py
```

Or use the comprehensive test suite:

```powershell
python test_api.py
```

## 📝 Testing Authentication Flow

### 1. Signup a New Doctor

```bash
curl -X POST http://localhost:8000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "doctor@example.com",
    "full_name": "Dr. John Smith",
    "specialty": "Cardiology",
    "years_of_experience": 15,
    "institution": "City Hospital",
    "country": "USA",
    "license_number": "MED123456"
  }'
```

### 2. Request OTP

```bash
curl -X POST http://localhost:8000/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"email": "doctor@example.com"}'
```

Check your email for the 6-digit code.

### 3. Verify OTP and Get Token

```bash
curl -X POST http://localhost:8000/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{
    "email": "doctor@example.com",
    "code": "123456"
  }'
```

Save the `access_token` from the response.

### 4. Create a Conversation (Authenticated)

```bash
curl -X POST http://localhost:8000/api/conversations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"title": "Hypertension Research"}'
```

### 5. Query with Medical Question

```bash
curl -X POST http://localhost:8000/api/conversations/{conversation_id}/query \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"query": "What are the latest treatments for hypertension?"}'
```

## 🗄️ Database

- SQLite database: `cortx_ai.db`
- Location: `c:\Users\Lenovo\Documents\cortx_2_0\`
- Easy migration to PostgreSQL later

## 📊 API Documentation

Once the server is running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## ⚠️ Important Notes

### ALWAYS Use Separate Terminals!

**❌ WRONG - Don't do this:**
```powershell
# Starting server and testing in same terminal
python -m uvicorn backend_complete:app --host 127.0.0.1 --port 8000
curl http://localhost:8000/  # This will crash!
```

**✅ CORRECT - Do this:**

Terminal 1 (keep running):
```powershell
python -m uvicorn backend_complete:app --host 127.0.0.1 --port 8000
```

Terminal 2 (for testing):
```powershell
python quick_test.py
# or
curl http://localhost:8000/api/health
```

### Email Configuration Required

Without valid Gmail SMTP credentials in `.env`, the OTP email sending will fail with status 500. The endpoint will return an error, but the OTP code is still created in the database.

For testing without email, you can:
1. Check the database directly for OTP codes
2. Or temporarily modify `send_otp` endpoint to return the code in the response

## 🔧 Troubleshooting

### Server crashes immediately
- Make sure you're not running multiple commands in the same terminal
- Check that ports 8000 is available
- Verify all dependencies are installed

### OTP email not sending
- Add valid Gmail credentials to `.env`
- Enable "Less secure app access" or use App Password
- Check SMTP settings (host: smtp.gmail.com, port: 587)

### Database errors
- Delete `cortx_ai.db` and restart to recreate tables
- Check file permissions

## 📦 Dependencies

All installed:
- fastapi
- uvicorn
- sqlalchemy
- python-jose (JWT)
- passlib
- python-multipart
- requests
- google-generativeai
- openai / openrouter
- rapidfuzz
- pandas

## 🎯 Next Steps

1. **Add Email Credentials**: Update `.env` with real Gmail SMTP settings
2. **Test Full Flow**: Signup → OTP → Verify → Create Conversation → Query
3. **Frontend Development**: Build React + TypeScript + Tailwind UI
4. **Streaming Responses**: Implement SSE for real-time response streaming
5. **Production Deployment**: PostgreSQL migration, environment-based config
