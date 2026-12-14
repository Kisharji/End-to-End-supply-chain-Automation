<div align="center">

<img src="docs/assets/hero-banner.svg" alt="ShopSphere Control Tower hero banner" width="100%">

# ShopSphere Control Tower

### AI-powered supply chain digital twin and fulfillment operations platform

[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Python](https://img.shields.io/badge/Python-3.12+-3776AB?logo=python&logoColor=white)](https://python.org)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker&logoColor=white)](docker-compose.yml)

<img src="docs/assets/typing.svg" alt="Animated ShopSphere introduction" width="900">

</div>

## Overview

ShopSphere Control Tower is a full-stack supply chain operations application for monitoring fulfillment activity, inventory, warehouses, routes, RFID events, operational scenarios, and AI-generated recommendations.

The frontend is a React 19 single-page application with TypeScript, Vite, React Flow, ECharts, and Leaflet. The backend is an asynchronous FastAPI application using SQLAlchemy, Pydantic, JWT authentication, WebSockets, a background telemetry simulator, and optional external LLM providers.

## Problem Statement

Fulfillment networks produce operational data across inventory, warehouses, orders, shipments, routes, RFID readers, alerts, and SOP documentation. Static dashboards make it difficult to correlate this information and evaluate operational decisions across a distributed network.

## Proposed Solution

ShopSphere combines live and simulated operational data with a single control-tower interface:

- Aggregated fulfillment KPIs and alerts
- Interactive warehouse and delivery-hub topology
- Inventory and RFID / IoT monitoring
- Scenario injection for operational disruption testing
- AI-agent and optimization endpoints
- Retrieval over local SOP documents
- JWT-protected REST APIs and real-time WebSocket support

---

## Key Features

| Area | Implemented Capability |
|---|---|
| Operations dashboard | KPI aggregation, warehouse health, supplier monitoring, alerts, and scheduled frontend refresh |
| Digital twin | React Flow warehouse, hub, and RFID network topology |
| Inventory | Warehouse and product inventory endpoints with inventory ledger views |
| RFID / IoT | RFID reader, ESP32 device, event stream, and hub movement monitoring |
| Scenario simulation | Backend scenario injection and resolution endpoints |
| AI agents | Inventory and recommendation analysis with database and SOP context |
| RAG assistant | SOP chunk retrieval from local text documents and cached embeddings |
| Optimization | Inventory-allocation and network optimization endpoints |
| Authentication | JWT access and refresh tokens with protected API dependencies |
| Audit | State-change audit-log endpoints and audit UI |

## Core Modules

- **Dashboard:** fulfillment KPIs, network map, route status, and operational feeds
- **Digital Twin:** live React Flow topology with warehouse, hub, and RFID nodes
- **Inventory:** stock records and safety-stock status
- **RFID / IoT:** virtual RFID readers, ESP32 devices, and event analytics
- **AI Agents:** demand, inventory, route, and recommendation orchestration
- **RAG Assistant:** semantic retrieval from `backend/data/sops`
- **Optimization:** inventory allocation and run-all endpoint
- **Scenarios:** disruption injection and resolution workflows
- **Reports and Audit:** operational reporting and audit-log views

---

## System Architecture

```mermaid
flowchart LR
    Browser[React 19 SPA] -->|HTTP JSON| Vite[Vite Proxy or Nginx]
    Vite --> API[FastAPI API v1]

    API --> Auth[JWT Authentication]
    API --> Services[Business Services]
    API --> WS[WebSocket Broadcast]

    Services --> ORM[SQLAlchemy Async ORM]
    ORM --> DB[(SQLite Development / PostgreSQL Production)]

    Services --> Agents[AI Agent Service]
    Services --> RAG[RAG Service]
    Services --> Simulator[Background Simulator]

    Agents --> LLM[OpenAI Compatible Provider]
    RAG --> SOP[(SOP Text Files)]
    RAG --> Cache[(Cached Embeddings JSON)]

    LLM -. configured externally .-> Agents
    LLM -. configured externally .-> RAG
```

## End-to-End Workflow

```mermaid
sequenceDiagram
    participant U as User
    participant F as React Frontend
    participant A as FastAPI
    participant D as SQLAlchemy Database
    participant S as Simulator
    participant AI as LLM / RAG

    U->>F: Sign in
    F->>A: POST /api/v1/auth/login
    A->>D: Verify user and password
    D-->>A: Authenticated user
    A-->>F: Access and refresh tokens

    S->>D: Mutate orders, inventory, alerts, and telemetry
    F->>A: Periodic protected API requests
    A->>D: Aggregate dashboard and topology data
    D-->>A: Operational records
    A-->>F: JSON response

    U->>F: Ask a RAG question or run diagnostics
    F->>A: POST RAG or agent request
    A->>AI: Retrieve SOP context or run provider request
    AI-->>A: Answer or recommendation
    A->>D: Persist recommendations or audit activity
    A-->>F: Rendered operational result
```

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript 5, Vite 6, Tailwind CSS 4 |
| State and data | Zustand, TanStack React Query, Axios |
| Visualization | ECharts, React Leaflet, React Flow |
| Backend | Python 3.11+, FastAPI, Uvicorn, Pydantic 2 |
| Data access | SQLAlchemy 2 async, aiosqlite, asyncpg, Alembic |
| Authentication | PyJWT, pwdlib with Argon2 |
| Real-time | WebSockets and an application broadcaster |
| AI integration | OpenAI-compatible AsyncOpenAI client for OpenAI, Gemini, Groq, or OpenRouter |
| RAG | Local SOP text chunks, cosine similarity, cached JSON embeddings |
| Testing | Vitest, Testing Library, pytest, pytest-asyncio |
| Deployment | Docker Compose, Nginx, PostgreSQL 16 |

## Application Screenshots

### RFID / IoT Monitoring

<img src="docs/assets/screenshots/rfid-iot.png" alt="ShopSphere RFID and IoT monitoring interface" width="100%">

### AI Agents

<img src="docs/assets/screenshots/ai-agents.png" alt="ShopSphere AI agents interface" width="100%">

### RAG Assistant

<img src="docs/assets/screenshots/rag-assistant.png" alt="ShopSphere RAG assistant interface" width="100%">

The screenshots above are captured from the running application.

## AI and RAG Architecture

```mermaid
flowchart LR
    Request[Agent or RAG Request] --> Context[Database Metrics or SOP Context]
    Context --> Client[OpenAI-Compatible Async Client]
    Client --> Provider[Configured External Provider]
    Provider --> Response[Chat Response or Embeddings]
    Response --> Parse[Recommendation Parsing or Cosine Search]
    Parse --> API[FastAPI Response]

    Request -. no provider key .-> Mock[Local Mock / Fallback Response]
    Mock --> API
```

The provider is selected with `LLM_PROVIDER`: `openai`, `gemini`, `groq`, or `openrouter`. Missing credentials or unavailable API calls fall back to local mock responses in `llm_client.py`.

RAG reads text files from `backend/data/sops`, creates document chunks, generates or loads embeddings, ranks chunks with cosine similarity, and sends retrieved context to the configured chat provider.

## Database Architecture

Development uses SQLite through `sqlite+aiosqlite`. Docker production configuration uses PostgreSQL 16 and asyncpg.

The SQLAlchemy model set includes users, warehouses, products, suppliers, inventory, customers, orders, shipments, vehicles, routes, delivery hubs, RFID readers, ESP32 devices, RFID events, alerts, recommendations, incidents, KPI snapshots, and audit logs.

---

## Installation and Setup

### Windows One-Click Startup

Run the included automated startup script to launch both the backend and frontend servers simultaneously:

```powershell
powershell -ExecutionPolicy Bypass -File Start.ps1
```

- **Frontend Application**: `http://localhost:5173`
- **Backend API & Swagger Docs**: `http://localhost:8000/api/docs`
- **Default Credentials**: `admin@shopsphere.com` / `admin123`

---

### Manual Local Setup

#### 1. Clone the Repository
```bash
git clone https://github.com/Kisharji/End-to-End-supply-chain-Automation.git
cd End-to-End-supply-chain-Automation
```

#### 2. Backend Setup
```bash
cd backend

# Create & activate virtual environment
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS/Linux:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start FastAPI dev server
uvicorn app.main:app --reload --port 8000
```

#### 3. Frontend Setup
```bash
# Open a new terminal
cd frontend

# Install node dependencies
npm install

# Start Vite dev server
npm run dev
```

Open **`http://localhost:5173`** in your browser.

---

### Docker Compose

```bash
# Copy environment file template
cp .env.example .env

# Build and start services in background
docker compose up -d --build
```

---

## Environment Configuration

Start from the repository template:

```bash
cp .env.example .env
```

Generate a JWT signing key:

```bash
python -c "import secrets; print(secrets.token_urlsafe(64))"
```

Set the generated value as `SECRET_KEY` in `.env`. Do not commit `.env` or API keys.

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `APP_ENV` | No | `development` | Application environment |
| `APP_NAME` | No | `ShopSphere Control Tower` | Application name |
| `LOG_LEVEL` | No | `INFO` | Structured logging level |
| `DATABASE_URL` | No | SQLite URL | SQLAlchemy database connection |
| `SECRET_KEY` | Yes | None | JWT signing secret |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | No | `30` | Access-token lifetime |
| `REFRESH_TOKEN_EXPIRE_DAYS` | No | `7` | Refresh-token lifetime |
| `CORS_ORIGINS` | No | Local frontend origin | Allowed browser origins |
| `LLM_PROVIDER` | No | `openai` | `openai`, `gemini`, `groq`, or `openrouter` |
| `OPENAI_API_KEY` | Conditional | Empty | OpenAI API key |
| `GEMINI_API_KEY` | Conditional | Empty | Gemini API key |
| `GROQ_API_KEY` | Conditional | Empty | Groq API key |
| `OPENROUTER_API_KEY` | Conditional | Empty | OpenRouter API key |
| `VECTOR_DB_PATH` | No | `./data/vector_db` | RAG vector path setting |

## Running the Application

### Local development

```powershell
powershell -ExecutionPolicy Bypass -File Start.ps1
```

- Frontend: http://localhost:5173
- API docs: http://localhost:8000/api/docs
- ReDoc: http://localhost:8000/redoc
- Demo login: `admin@shopsphere.com` / `admin123`

### Backend only

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate  # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend only

```bash
cd frontend
npm install
npm run dev
```

### Docker

```bash
cp .env.example .env
# Set SECRET_KEY and optional provider keys
docker compose up -d --build
```

Docker services expose the frontend on port `80`, the backend on port `8000`, and PostgreSQL on port `5432`.

## Project Structure

```
End-to-End-supply-chain-Automation/
├── Start.ps1
├── docker-compose.yml
├── docker-compose.dev.yml
├── .env.example
├── backend/
│   ├── app/
│   │   ├── api/v1/endpoints/    # REST and WebSocket routes
│   │   ├── core/                 # Settings, database, security, WebSockets
│   │   ├── models/               # SQLAlchemy entities
│   │   ├── repositories/        # Base and user repositories
│   │   ├── schemas/             # Pydantic request and response models
│   │   ├── services/            # Dashboard, simulator, agents, RAG, auth
│   │   └── main.py
│   ├── data/
│   │   ├── sops/                # Local SOP documents
│   │   └── sop_embeddings.json  # Cached RAG embeddings
│   ├── alembic/                 # Migration environment and revisions
│   ├── tests/
│   ├── requirements.txt
│   └── pyproject.toml
├── frontend/
│   ├── src/
│   │   ├── app/                 # Router and providers
│   │   ├── components/          # Shared layout and UI components
│   │   ├── features/            # Dashboard and functional modules
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── services/
│   │   ├── stores/
│   │   └── types/
│   ├── package.json
│   └── vite.config.ts
└── docs/
    ├── architecture.md
    ├── setup.md
    └── assets/
        ├── hero-banner.svg
        ├── typing.svg
        └── screenshots/
```

---

## API Reference

Once the backend is running:

- Swagger UI: http://localhost:8000/api/docs
- ReDoc: http://localhost:8000/redoc
- OpenAPI JSON: http://localhost:8000/api/openapi.json
- Health endpoint: http://localhost:8000/api/v1/health

Protected routes require `Authorization: Bearer <access_token>`.

---

## Future Enhancements

- Add a persistent vector database rather than JSON-cached embeddings
- Add provider-specific integration tests and credential health checks
- Expand RBAC enforcement across all state-changing endpoints
- Add end-to-end and real-time WebSocket integration tests
- Extend the Digital Twin layout for larger warehouse and hub datasets
- Add a repository license file matching the project metadata

## Contributing

Contributions are welcome! Please follow these guidelines:

1. **Fork** the repository
2. **Create** your feature branch (`git checkout -b feature/AmazingFeature`)
3. **Commit** your changes (`git commit -m 'Add some AmazingFeature'`)
4. **Push** to the branch (`git push origin feature/AmazingFeature`)
5. **Open** a Pull Request

---

## Contributors

- [Kisharji](https://github.com/Kisharji) - repository owner and project maintainer

## License

The backend package metadata declares MIT licensing in `backend/pyproject.toml`. A repository-level `LICENSE` file is not currently present.

---

<div align="center">

**ShopSphere Control Tower**

</div>
