# Copilot Instructions for Medical Research Pipeline

## Project Overview
This project is a medical research chat interface (`research_pipeline.py`) that integrates:
- **Google Gemini (2.0 Flash Exp)**: For answering queries with web grounding.
- **DeepSeek (via OpenRouter)**: For summarizing dialogue context.
- **PubMed/PMC APIs**: For fetching metadata of cited research papers.
- **SCImago Data**: For journal metrics (H-index, Quartile).

## Architecture & Key Components
- **Single-Script Design**: The entire logic resides in `research_pipeline.py`.
- **Metadata Fetching**: 
  - `fetch_metadata(id_list)`: The core function. Handles both `PMC` (OAI-PMH) and `PMID` (E-utilities) identifiers.
  - **Robustness**: Uses extensive `try-except` blocks to prevent API failures from crashing the pipeline.
- **Journal Metrics**: 
  - `get_journal_metrics(journal_name)`: Uses `rapidfuzz` to match journal names against `scimagojr 2024.csv`.
  - **Caching**: Caches the loaded CSV dataframe on the function attribute `get_journal_metrics.ranking_df`.
- **Context Loop**: 
  - `main_chat_loop()`: Manages the conversation, calls Gemini, extracts links, fetches metadata, and updates the DeepSeek summary.

## Setup & Environment
- **Dependencies**: `rapidfuzz`, `requests`, `pandas`, `tqdm`, `google-genai`, `xml.etree.ElementTree`.
- **External Data**: Requires `scimagojr 2024.csv` in the root directory for journal metrics.
- **API Keys**: 
  - `GOOGLE_API_KEY` (Gemini)
  - `OPENROUTER_API_KEY` (DeepSeek)
  - `NCBI_API_KEY` (PubMed/PMC)
  - *Note*: The codebase currently contains fallback hardcoded keys. Prefer using environment variables.

## Coding Conventions & Patterns
- **Colab Origin**: The code structure reflects a Google Colab export (e.g., `!pip install` comments, cell markers). Maintain compatibility where possible.
- **Error Handling**: 
  - Use "soft" failures for metadata fetching (log warning, continue).
  - Use "hard" safety nets (catch-all `Exception`) inside loops to ensure one bad record doesn't stop the batch.
- **Data Normalization**:
  - Use `normalize_title_for_match` for fuzzy matching.
  - `parse_pubdate` handles various XML date formats.
- **Logging**:
  - Session logs are saved as JSON in `research_logs/`.
  - Log format: `{"metadata": {...}, "turns": [...]}`.

## Critical Workflows
- **Running the Pipeline**: `python research_pipeline.py`
- **Adding Citations**: `add_citations` injects markdown links `[n](url)` into the Gemini response based on grounding metadata.
- **Sanitization**: `sanitize_response` removes meta-language (e.g., "As an AI...") from the output.
