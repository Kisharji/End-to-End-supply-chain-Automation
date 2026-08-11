# Setup Guide — ShopSphere Control Tower

## Prerequisites

| Tool | Version | Required |
|------|---------|----------|
| Node.js | 20+ | Yes |
| Python | 3.12+ | Yes |
| PostgreSQL | 16+ | No (SQLite for dev) |
| Docker | 24+ | No (optional) |

## Quick Start (Local Development)

### 1. Clone & Configure

```bash
git clone <repository-url>
cd shopsphere-control-tower
cp .env.example .env
```

Edit `.env` and set a `SECRET_KEY`:
```bash
python -c "import secrets; print(secrets.token_urlsafe(64))"
```

### 2. Backend Setup

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate
# macOS/Linux
source .venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000/api/docs`.

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The UI will be available at `http://localhost:5173`.

### 4. Docker Setup (Alternative)

```bash
docker-compose up --build
```

- Frontend: `http://localhost:80`
- Backend: `http://localhost:8000`

## Environment Variables Reference

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DATABASE_URL` | No | `sqlite+aiosqlite:///./shopsphere.db` | Database connection string |
| `SECRET_KEY` | **Yes** | — | JWT signing key (generate with secrets module) |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | No | `30` | Access token TTL |
| `REFRESH_TOKEN_EXPIRE_DAYS` | No | `7` | Refresh token TTL |
| `APP_ENV` | No | `development` | Environment mode |
| `LOG_LEVEL` | No | `INFO` | Logging level |
| `CORS_ORIGINS` | No | `["http://localhost:5173"]` | Allowed CORS origins |
| `LLM_PROVIDER` | No | `openai` | Active LLM provider |
| `OPENAI_API_KEY` | No | — | OpenAI API key |
| `GEMINI_API_KEY` | No | — | Google Gemini API key |
| `ANTHROPIC_API_KEY` | No | — | Anthropic API key |
| `VECTOR_DB_PATH` | No | `./data/vector_db` | RAG vector store path |

## Switching LLM Providers

Set `LLM_PROVIDER` in your `.env` file to one of: `openai`, `gemini`, `anthropic`. Then provide the corresponding API key. No code changes required.

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `SECRET_KEY` validation error | Generate a key: `python -c "import secrets; print(secrets.token_urlsafe(64))"` |
| SQLite lock errors | Only one uvicorn worker in dev; use PostgreSQL for multiple workers |
| CORS errors | Ensure `CORS_ORIGINS` includes your frontend URL |
| Port already in use | Change port: `uvicorn app.main:app --port 8001` |
