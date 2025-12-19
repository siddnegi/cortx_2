# Cortx AI - Copilot Instructions

## Project Overview
Cortx AI is a medical research intelligence platform that combines:
- **Frontend**: React (Vite) + TypeScript + Tailwind CSS
- **Backend**: FastAPI (Python) + SQLAlchemy + SQLite
- **AI Core**: Google Gemini 2.0 Flash (grounding) + DeepSeek R1 (summarization)
- **Data Sources**: PubMed/PMC APIs + SCImago Journal Rank

## Architecture & Key Components

### Backend (`/`)
- **Entry Point**: `backend_complete.py` (FastAPI app).
- **Core Logic**: `research_pipeline.py` (Standalone AI pipeline, lazy-loaded by backend).
- **Database**: `database.py` (SQLAlchemy models: `User`, `Conversation`, `Message`, `OTPCode`).
- **Auth**: `auth.py` (JWT handling, Gmail SMTP for OTPs).
- **Data Persistence**: SQLite (`cortx_ai.db`).

### Frontend (`/frontend`)
- **Framework**: React 19 + Vite.
- **Styling**: Tailwind CSS 4.
- **State**: Context API (`AuthContext`, `ChatContext`).
- **Routing**: React Router 7.
- **API Client**: Axios (`src/config/api.ts`).

### AI Pipeline (`research_pipeline.py`)
- **Gemini 2.0 Flash**: Primary model for answering queries with web grounding.
- **DeepSeek R1**: Summarizes conversation context via OpenRouter.
- **Metadata Fetching**: `fetch_metadata(id_list)` handles PMC/PMID lookups.
- **Journal Metrics**: `get_journal_metrics` uses fuzzy matching against `scimagojr 2024.csv`.

## Critical Workflows

### Running the Application
1. **Backend**:
   ```bash
   # Activate environment (conda activate marrowlogue)
   python backend_complete.py
   # Runs on http://localhost:8000
   ```
2. **Frontend**:
   ```bash
   cd frontend
   npm run dev
   # Runs on http://localhost:5173
   ```

### Authentication Flow
1. User requests OTP -> `send_otp_email` (Gmail SMTP).
2. User verifies OTP -> Backend issues JWT (valid 30 days).
3. Frontend stores JWT -> Included in `Authorization: Bearer <token>` header.

## Coding Conventions & Patterns

### Python (Backend)
- **Lazy Loading**: Import heavy AI modules (Gemini, Pipeline) *inside* functions or lazily to speed up startup.
- **Error Handling**: 
  - Use "soft" failures for metadata fetching (log warning, continue).
  - Wrap external API calls in `try-except` blocks.
- **Environment Variables**: Use `os.getenv` with `load_dotenv(override=True)`.
- **Type Hinting**: Use `typing.Optional`, `typing.List`, `pydantic.BaseModel`.

### TypeScript (Frontend)
- **Strict Typing**: Define interfaces for all API responses (e.g., `User`, `Message`).
- **Components**: Functional components with typed props.
- **Tailwind**: Use utility classes; avoid custom CSS files where possible.

### Research Pipeline Specifics
- **Citations**: Inject markdown links `[n](url)` into Gemini responses.
- **Sanitization**: `sanitize_response` removes meta-language ("As an AI...").
- **Logging**: Save session logs to `research_logs/` as JSON: `{"metadata": {...}, "turns": [...]}`.
- **Journal Matching**: Use `rapidfuzz` for robust name matching against SCImago data.

## Key Files
- `backend_complete.py`: API routes and orchestration.
- `research_pipeline.py`: The "brain" - AI logic and external API integration.
- `auth.py`: Security logic (OTP, JWT).
- `database.py`: Schema definitions.
- `frontend/src/config/api.ts`: API configuration.
