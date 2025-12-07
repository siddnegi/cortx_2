# Cortx AI - Medical Research Intelligence Platform

> AI-powered medical research chat interface with real-time PubMed/PMC citations, journal metrics, and context-aware conversations.

## 🌟 Features

- **Email OTP Authentication** - Secure signup and login with Gmail SMTP
- **JWT Token Management** - 7-day session tokens with secure validation
- **Medical Research Pipeline** - Powered by Google Gemini 2.0 Flash Exp
- **PubMed/PMC Integration** - Real-time citation fetching with metadata
- **Journal Metrics** - SCImago rankings, H-index, and quartile data
- **Context-Aware Conversations** - DeepSeek R1 for dialogue summarization
- **Progressive Loading** - First 3 references in ~13s, full results in 30-45s
- **Multi-turn Conversations** - Context preservation across queries

## 🏗️ Architecture

### Backend Stack
- **FastAPI** - Modern Python web framework
- **SQLAlchemy** - ORM with SQLite (PostgreSQL-ready)
- **Google Gemini 2.0 Flash** - AI model with web grounding
- **DeepSeek R1** - Context summarization via OpenRouter
- **PubMed/PMC APIs** - Medical literature metadata
- **Gmail SMTP** - OTP email delivery

### Database Schema
- `users` - Doctor profiles with credentials
- `otp_codes` - Time-limited verification codes
- `conversations` - User chat sessions
- `messages` - Query/response history with references

## 🚀 Quick Start

### Prerequisites
```bash
Python 3.10+
Gmail account with App Password
Google Gemini API key
OpenRouter API key (DeepSeek)
NCBI API key (optional, for PubMed)
```

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/swarsatkn/cortx.git
cd cortx
```

2. **Install dependencies**
```bash
pip install fastapi uvicorn sqlalchemy python-jose passlib python-multipart
pip install requests httpx google-generativeai pandas rapidfuzz tqdm
```

3. **Configure environment variables**

Create `.env` file:
```env
# API Keys
GOOGLE_API_KEY=your_google_gemini_api_key
OPENROUTER_API_KEY=your_openrouter_api_key
NCBI_API_KEY=your_ncbi_api_key

# JWT Secret
JWT_SECRET_KEY=your-secret-key-change-in-production

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_gmail_app_password
FROM_EMAIL=your_email@gmail.com
```

4. **Download SCImago journal rankings**

Place `scimagojr 2024.csv` in the root directory for journal metrics.

5. **Run the backend**
```bash
python -m uvicorn backend_complete:app --host 127.0.0.1 --port 8000
```

6. **Test the API**

In a new terminal:
```bash
python test_real_email.py
```

## 📚 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new doctor
- `POST /api/auth/send-otp` - Request OTP via email
- `POST /api/auth/verify-otp` - Verify OTP and get JWT token
- `GET /api/auth/me` - Get current user profile
- `POST /api/auth/logout` - Logout

### Conversations
- `POST /api/conversations` - Create new conversation
- `GET /api/conversations` - List user's conversations
- `GET /api/conversations/{id}` - Get conversation with messages
- `PATCH /api/conversations/{id}` - Update conversation title
- `DELETE /api/conversations/{id}` - Delete conversation

### Medical Queries
- `POST /api/conversations/{id}/query` - Process medical research query
  - Returns: AI answer, PubMed/PMC references, journal metrics, timing

### Utility
- `GET /` - Root endpoint
- `GET /api/health` - Health check with service status

## 📖 API Documentation

Once the server is running:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 🧪 Testing

### Exhaustive Test Suite
```bash
python test_exhaustive.py
```
Tests all 33+ endpoint scenarios including edge cases.

### Real Email Flow Test
```bash
python test_real_email.py
```
Complete authentication flow with actual OTP email delivery.

### Quick Health Check
```bash
python quick_test.py
```

## 📊 Performance

- **Perceived Response Time**: ~13 seconds (first 3 references)
- **Total Query Time**: 30-45 seconds (complete with all citations)
- **Breakdown**:
  - Gemini Query: 8-10s
  - Metadata Fetch: 15-20s (parallel batching)
  - DeepSeek Summary: 10-15s
  - Link Extraction: <1s

## 🗄️ Database

- **Default**: SQLite (`cortx_ai.db`)
- **Production**: PostgreSQL-ready (update `database.py` connection string)

### Database Tables
```sql
users (id, email, full_name, specialty, years_of_experience, institution, country, license_number, created_at, last_login)
otp_codes (id, email, code, created_at, expires_at, is_used)
conversations (id, user_id, title, created_at, updated_at)
messages (id, conversation_id, role, content, context_summary, pmid_list, references, timing, created_at)
```

## 🔐 Security

- **JWT Tokens**: HS256 algorithm, 7-day expiry
- **OTP Codes**: 6-digit, 10-minute expiry, single-use
- **Password Hashing**: Bcrypt (ready for password auth)
- **CORS**: Configurable origins
- **Environment Variables**: Sensitive data in `.env`

## 📁 Project Structure

```
cortx_2_0/
├── backend_complete.py      # Main FastAPI application
├── database.py              # SQLAlchemy models
├── crud.py                  # Database operations
├── auth.py                  # Authentication utilities
├── research_pipeline.py     # Medical research pipeline
├── test_exhaustive.py       # Comprehensive API tests
├── test_real_email.py       # Email flow test
├── quick_test.py            # Quick health check
├── .env                     # Environment variables (gitignored)
├── cortx_ai.db             # SQLite database (gitignored)
├── scimagojr 2024.csv      # Journal rankings (gitignored)
└── BACKEND_README.md       # Detailed backend documentation
```

## 🛠️ Development

### Running in Development Mode
```bash
uvicorn backend_complete:app --host 127.0.0.1 --port 8000 --reload
```

### Database Migrations
```bash
# Reset database
rm cortx_ai.db
python database.py
```

## 🚀 Deployment

### Production Checklist
- [ ] Change `JWT_SECRET_KEY` in `.env`
- [ ] Configure CORS allowed origins
- [ ] Migrate to PostgreSQL
- [ ] Set up proper logging
- [ ] Enable HTTPS
- [ ] Configure production SMTP
- [ ] Set up monitoring/alerts
- [ ] Implement rate limiting
- [ ] Add database backups

### Example Production Setup
```bash
# Use production-grade server
gunicorn backend_complete:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

MIT License - see LICENSE file for details

## 👥 Authors

- **Swarsat Kumar** - [@swarsatkn](https://github.com/swarsatkn)

## 🙏 Acknowledgments

- Google Gemini 2.0 Flash for AI responses
- DeepSeek R1 for context summarization
- PubMed/PMC for medical literature access
- SCImago for journal metrics
- FastAPI for the excellent web framework

## 📞 Support

For issues and questions:
- GitHub Issues: https://github.com/swarsatkn/cortx/issues
- Email: info.cortxai@gmail.com

---

**Built with ❤️ for the medical research community**
