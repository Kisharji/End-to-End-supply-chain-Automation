<div align="center">

```
 ███████╗██╗  ██╗ ██████╗ ██████╗ ███████╗██████╗ ██╗  ██╗███████╗██████╗ ███████╗
 ██╔════╝██║  ██║██╔═══██╗██╔══██╗██╔════╝██╔══██╗██║  ██║██╔════╝██╔══██╗██╔════╝
 ███████╗███████║██║   ██║██████╔╝███████╗██████╔╝███████║█████╗  ██████╔╝█████╗  
 ╚════██║██╔══██║██║   ██║██╔═══╝ ╚════██║██╔═══╝ ██╔══██║██╔══╝  ██╔══██╗██╔══╝  
 ███████║██║  ██║╚██████╔╝██║     ███████║██║     ██║  ██║███████╗██║  ██║███████╗
 ╚══════╝╚═╝  ╚═╝ ╚═════╝ ╚═╝     ╚══════╝╚═╝     ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝╚══════╝
```

### 🏭 ShopSphere Control Tower — AI-Powered Supply Chain & Fulfillment Digital Twin

[![Python 3.12](https://img.shields.io/badge/Python-3.12+-3776AB?logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.x-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker&logoColor=white)](docker-compose.yml)

</div>

---

## 📋 Overview

**ShopSphere Control Tower** is an enterprise-grade, AI-powered Digital Twin Control Tower providing end-to-end operational visibility, intelligent automation, and real-time decision support across complex e-commerce fulfillment networks — from multi-facility warehouse inventory and RFID sensor tracking to last-mile carrier delivery and policy-compliant RAG assistance.

Built with a high-performance **React 19 + TypeScript + Vite** frontend and a **FastAPI + Python** async backend, ShopSphere integrates multi-LLM intelligence (Gemini, OpenAI, Anthropic), Retrieval-Augmented Generation (RAG) over operational SOPs, and live telemetry to empower logistics teams with predictive analytics and instant anomaly resolution.

---

## ✨ Features & Key Capabilities

### 🛰️ Operational Dashboard & Live Telemetry
- **Interactive Control Panel** — Real-time KPI summary cards (Fulfillment Rate, Inventory Accuracy, Active Shipments, Alert Frequencies).
- **Geographic Network Tracking** — Interactive maps visualizing warehouse nodes, transit routes, and regional fulfillment hubs.
- **Dynamic Alert Management** — Real-time notifications detailing inventory bottlenecks, sensor anomalies, and SLA violations.

### 🏷️ Item-Level RFID & Warehouse Tracking
- **Granular Inventory Monitoring** — Real-time status breakdown (In Stock, In Transit, Processing, Exceptions) across fulfillment zones.
- **Interactive Product Distribution** — Product-level RFID charts powered by ECharts for seamless capacity planning.
- **Automated RFID Telemetry Ingestion** — Track scanner events, signal strengths, and zone movements.

### 📚 RAG SOP Policy & Intelligent Copilot
- **Policy Retrieval-Augmented Generation (RAG)** — Instant vector search across operational standard operating procedures (e.g., Delhi NCR Returns Policy, Hazardous Materials Handling).
- **Multi-Agent Control Tower** — AI agents monitoring inventory levels, routing anomalies, and return merchandise authorizations (RMA).
- **Conversational AI Assistant** — Natural language interface powered by LLMs to answer operational queries with source citations.

### 🔐 Security & Architecture
- **JWT & Role-Based Access Control (RBAC)** — Enterprise security supporting Admin, Operations Manager, and Operator profiles.
- **Clean Architecture** — Decoupled service layer, async database access, and clean Pydantic schema validation.

---

## 🏛️ System Architecture

```mermaid
graph TB
    subgraph Client["🌐 Client Layer (React 19 + TypeScript)"]
        UI["Single Page Application (Vite)"]
        State["Zustand / TanStack React Query"]
        Charts["ECharts & Leaflet Maps"]
        UI --> State
        UI --> Charts
    end

    subgraph API["⚡ API Layer (FastAPI Backend)"]
        Router["REST Endpoint Routers"]
        Auth["JWT Security & Auth"]
        RAGService["RAG SOP Engine"]
        AgentEngine["AI Control Tower Agents"]
        
        Router --> Auth
        Router --> RAGService
        Router --> AgentEngine
    end

    subgraph Data["💾 Persistence & Knowledge"]
        DB[(SQLite / PostgreSQL DB)]
        SOPDocs["SOP Documents & Policy Files"]
        VectorDB[(Vector Embeddings / RAG Store)]
        
        RAGService --> SOPDocs
        RAGService --> VectorDB
        AgentEngine --> DB
    end

    UI -->|HTTPS / JSON API| Router
```

---

## 🛠️ Technology Stack

| Domain | Framework / Tool | Description |
| :--- | :--- | :--- |
| **Frontend Framework** | React 19 + TypeScript | High-speed component UI |
| **Build Tooling** | Vite 6 | Lightning-fast HMR and bundling |
| **Styling & Icons** | Tailwind CSS 4 + Lucide React | Modern dark/light responsive design |
| **Data Visualization** | ECharts + React Leaflet | Interactive charts & geospatial maps |
| **State Management** | Zustand + TanStack Query | Client state & asynchronous server state |
| **Backend Framework** | FastAPI (Python 3.12+) | Async REST API & OpenAPI documentation |
| **Database & ORM** | SQLite / PostgreSQL + SQLAlchemy 2.0 | High-efficiency structured storage |
| **AI / RAG Pipeline** | Google Gemini / OpenAI / LangChain | Intelligent agents & vector search SOP retrieval |
| **Infrastructure** | Docker & PowerShell Scripts | Automated one-click startup and containerization |

---

## 🚀 Quick Start Guide

### ⚡ Option 1: One-Click Startup (Windows PowerShell)

Run the included automated startup script to launch both the backend and frontend servers simultaneously:

```powershell
powershell -ExecutionPolicy Bypass -File Start.ps1
```

- **Frontend Application**: `http://localhost:5173`
- **Backend API & Swagger Docs**: `http://localhost:8000/api/docs`
- **Default Credentials**: `admin@shopsphere.com` / `admin123`

---

### 🛠️ Option 2: Manual Local Setup

#### 1️⃣ Clone the Repository
```bash
git clone https://github.com/your-username/shopsphere-control-tower.git
cd shopsphere-control-tower
```

#### 2️⃣ Backend Setup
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

#### 3️⃣ Frontend Setup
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

### 🐳 Option 3: Docker Compose

```bash
# Copy environment file template
cp .env.example .env

# Build and start services in background
docker compose up -d --build
```

---

## 📂 Project Structure

```
shopsphere-control-tower/
├── Start.ps1                     # One-click startup script (PowerShell)
├── docker-compose.yml            # Docker orchestration
├── backend/                      # FastAPI Backend Application
│   ├── app/
│   │   ├── api/                  # API routes (Auth, Dashboard, RFID, RAG, etc.)
│   │   ├── core/                 # App configuration & security settings
│   │   ├── models/               # Database ORM models
│   │   ├── schemas/              # Pydantic validation schemas
│   │   ├── services/             # Business logic & AI agent engines
│   │   └── main.py               # FastAPI application entrypoint
│   ├── data/                     # SOP policy texts & RAG documents
│   ├── shopsphere.db             # Pre-seeded database
│   └── requirements.txt          # Python dependencies
├── frontend/                     # React Frontend Application
│   ├── src/
│   │   ├── components/           # Reusable UI components & KPI cards
│   │   ├── features/             # Feature modules (Dashboard, RFID, RAG, etc.)
│   │   ├── services/             # Axios API client & endpoints
│   │   ├── stores/               # Zustand state stores
│   │   └── App.tsx               # Main application component
│   ├── index.html                # HTML entry point
│   ├── vite.config.ts            # Vite build configuration
│   └── package.json              # Node dependencies & scripts
└── README.md                     # Documentation
```

---

## 📡 API Reference

Once the backend is running, interactive API documentation is available at:
- **Swagger UI**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **ReDoc**: [http://localhost:8000/redoc](http://localhost:8000/redoc)

---

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. **Fork** the repository
2. **Create** your feature branch (`git checkout -b feature/AmazingFeature`)
3. **Commit** your changes (`git commit -m 'Add some AmazingFeature'`)
4. **Push** to the branch (`git push origin feature/AmazingFeature`)
5. **Open** a Pull Request

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for details.

---

<div align="center">

**Built with ❤️ for Modern E-Commerce Supply Chain Optimization**

</div>
