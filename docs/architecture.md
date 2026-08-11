# Architecture — ShopSphere Control Tower

## System Overview

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (React)                      │
│  Dashboard │ Digital Twin │ RFID │ AI Agents │ Reports  │
├─────────────────────────────────────────────────────────┤
│                    Vite Dev Proxy / Nginx                │
├─────────────────────────────────────────────────────────┤
│                  Backend (FastAPI)                        │
│  ┌──────────┐ ┌──────────┐ ┌───────────┐ ┌──────────┐  │
│  │ REST API │ │WebSocket │ │ Services  │ │ Middleware│  │
│  │  (v1)    │ │  Server  │ │  Layer    │ │  (CORS,  │  │
│  └──────────┘ └──────────┘ └───────────┘ │  Logging)│  │
│                                          └──────────┘  │
│  ┌──────────────────────────────────────────────────┐  │
│  │              Repository Layer                     │  │
│  └──────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────┐  │
│  │         SQLAlchemy ORM (18 Models)                │  │
│  └──────────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────────────┤
│           PostgreSQL / SQLite (dev)                      │
└─────────────────────────────────────────────────────────┘
```

## Layer Architecture

```
Router → Service → Repository → Model
  │         │          │          │
  │         │          │          └─ SQLAlchemy ORM mappings
  │         │          └─ Database queries (CRUD)
  │         └─ Business logic, validation, orchestration
  └─ HTTP handling, auth dependencies, request/response
```

**Key Rules:**
- Routers are thin — no business logic
- Services are framework-agnostic
- Repositories encapsulate all DB access
- Models define the schema and relationships

## Authentication Flow

1. Client sends `POST /api/v1/auth/login` with credentials
2. Server validates credentials, returns access + refresh token
3. Client stores tokens, sends `Authorization: Bearer <token>` on every request
4. Server validates JWT signature + expiry on each protected endpoint
5. On token expiry, client uses refresh token to obtain new tokens

## Database Schema (18 Models)

**Core Entities:** User, Warehouse, Product, Supplier, Inventory, Customer, Order, Shipment, Vehicle, Route, DeliveryHub

**IoT Pipeline:** RFIDEvent, RFIDReader, ESP32Device

**Intelligence:** Alert, Recommendation, Incident, KPISnapshot

**Compliance:** AuditLog

## Frontend Architecture

Feature-based structure where each domain has its own directory with components, hooks, services, and types. Shared UI primitives come from shadcn/ui. State management uses Zustand for client state and TanStack Query for server state.

## Security Model

- JWT with access + refresh token pattern
- Role-based access control (admin, operator, viewer, analyst)
- All secrets loaded from environment variables
- CORS configured per environment
- Audit logging on all state-changing operations
