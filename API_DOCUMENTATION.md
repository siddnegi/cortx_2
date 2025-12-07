# Medical Research Chat API

## Overview
FastAPI backend providing REST endpoints for medical research queries with PubMed/PMC grounding via Google Gemini 2.0 Flash.

## Base URL
```
http://localhost:8000
```

## Endpoints

### 1. Root / Health Check
```
GET /
```
**Response:**
```json
{
  "status": "Medical Research Chat API is running",
  "timestamp": "2025-12-08T02:55:10.525508"
}
```

### 2. Detailed Health Check
```
GET /api/health
```
**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-12-08T02:55:12.562925",
  "services": {
    "gemini": "configured",
    "deepseek": "configured",
    "pubmed": "available"
  }
}
```

### 3. Process Query
```
POST /api/query
```
**Request Body:**
```json
{
  "query": "What are the benefits of intermittent fasting?",
  "context": "optional_previous_context_summary"
}
```

**Response:**
```json
{
  "answer": "Full answer text from Gemini...",
  "references": [
    {
      "id": "35276989",
      "title": "Intermittent Fasting and Metabolic Health.",
      "authors": "Vasim I; Majeed CN; DeBoer MD",
      "journal": "Nutrients",
      "citations": 117,
      "h_index": 243,
      "quartile": "Q1",
      "journal_type": "journal",
      "doi": "https://doi.org/10.3390/nu14030631",
      "date_of_publishing": "2022-01-31"
    }
  ],
  "context_summary": "Summary for next turn context...",
  "timing": {
    "gemini_query": 4.99,
    "link_extraction": 3.76,
    "metadata_fetch": 25.2,
    "deepseek_summary": 13.17,
    "total": 47.11
  },
  "pmid_list": ["PMID:35276989", "PMC8839325"]
}
```

## Features

### Progressive Loading
- Fetches first 3 PMID references immediately for fast response
- Loads remaining PMC references in background
- Generates context summary after initial display

### Multi-Turn Conversation
- Include `context` field with previous `context_summary` for follow-up questions
- DeepSeek R1 maintains dialogue context across turns

### Performance Metrics
- Individual timing for each pipeline stage
- Total request time tracking
- Typical response: 30-50 seconds

### Robust Error Handling
- Graceful degradation if metadata fails
- Retry logic with exponential backoff
- Dual metadata prefix support for PMC (pmc/pmc_fm)

## Running the Server

### Development
```bash
uvicorn backend_api:app --reload
```

### Production
```bash
uvicorn backend_api:app --host 0.0.0.0 --port 8000 --workers 4
```

### Using Python directly
```bash
python backend_api.py
```

## Interactive API Documentation

Once the server is running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Testing

Run the test suite:
```bash
python test_api.py
```

## Environment Variables Required
```
GOOGLE_API_KEY=your_gemini_api_key
OPENROUTER_API_KEY=your_deepseek_api_key
NCBI_API_KEY=your_ncbi_api_key (optional)
```

## Architecture

```
Client Request
    ↓
FastAPI Endpoint (/api/query)
    ↓
1. Gemini 2.0 Flash (with Google Search grounding)
    ↓
2. Link Extraction (parallel async)
    ↓
3. Metadata Fetch (first 3 PMIDs → remaining)
   - PubMed E-utilities (async httpx)
   - PMC OAI-PMH (sync requests in thread pool)
   - SCImago journal metrics (cached, optimized)
    ↓
4. DeepSeek R1 Context Summary
    ↓
JSON Response
```

## Performance Optimizations

1. **Progressive Display**: Show first 3 refs (~13s) while loading remaining
2. **Parallel Async**: httpx for concurrent PubMed fetching
3. **Thread Pool**: Sync PMC calls don't block event loop
4. **Journal Metrics Cache**: rapidfuzz with result caching
5. **Lazy Loading**: Heavy imports only when needed

## CORS Configuration

Current: `allow_origins=["*"]` (development)

For production, configure specific origins:
```python
allow_origins=["https://yourfrontend.com"]
```
