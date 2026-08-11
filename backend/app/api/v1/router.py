"""Aggregated API v1 router — all endpoints registered here."""

from fastapi import APIRouter

from app.api.v1.endpoints import (
    auth, dashboard, health, seed, users, warehouses,
    ws, scenarios, agents, analytics, optimization, rag,
)

api_router = APIRouter()

# ── Core ──────────────────────────────────────────────────
api_router.include_router(health.router,      tags=["Health"])
api_router.include_router(auth.router,        prefix="/auth",       tags=["Authentication"])
api_router.include_router(users.router,       prefix="/users",      tags=["Users"])
api_router.include_router(dashboard.router,   prefix="/dashboard",  tags=["Dashboard"])
api_router.include_router(warehouses.router,  prefix="/warehouses", tags=["Warehouses"])
from app.api.v1.endpoints import inventory
api_router.include_router(inventory.router,   prefix="/inventory",  tags=["Inventory"])

from app.api.v1.endpoints import audit_logs
api_router.include_router(audit_logs.router,  prefix="/audit",      tags=["Audit Logs"])

# ── Admin ─────────────────────────────────────────────────
api_router.include_router(seed.router,        prefix="/admin",      tags=["Admin"])

# ── Real-time ─────────────────────────────────────────────
api_router.include_router(ws.router,          tags=["WebSocket"])

# ── Intelligence ──────────────────────────────────────────
api_router.include_router(scenarios.router,   prefix="/scenarios",   tags=["Scenarios"])
api_router.include_router(agents.router,      prefix="/agents",      tags=["AI Agents"])
api_router.include_router(analytics.router,   prefix="/analytics",   tags=["Analytics"])
api_router.include_router(optimization.router,prefix="/optimization",tags=["Optimization"])
api_router.include_router(rag.router,         prefix="/rag",         tags=["RAG Assistant"])

