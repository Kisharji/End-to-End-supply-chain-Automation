"""ShopSphere Control Tower — FastAPI Application Entry Point.

Creates the FastAPI app with CORS, structured logging, v1 API routes,
and database lifecycle management.
"""

from contextlib import asynccontextmanager

import structlog
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.core.config import get_settings
from app.core.database import init_db
from app.middleware.logging_middleware import LoggingMiddleware
from app.utils.logging import setup_logging
from app.services.simulator_service import simulator

logger = structlog.get_logger()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup and shutdown lifecycle."""
    settings = get_settings()
    setup_logging(settings.APP_ENV, settings.LOG_LEVEL)
    logger.info(
        "starting_application",
        name=settings.APP_NAME,
        version=settings.APP_VERSION,
        env=settings.APP_ENV,
    )

    # Auto-create tables in development (use Alembic in production)
    if settings.APP_ENV == "development":
        await init_db()
        logger.info("development_database_initialized")

    # Start background simulator for non-test environments only
    if settings.APP_ENV != "testing":
        simulator.start()

    yield

    # Stop background simulator
    simulator.stop()

    logger.info("shutting_down_application")


settings = get_settings()

app = FastAPI(
    title=settings.APP_NAME,
    description=(
        "AI-Powered Digital Twin Control Tower for E-Commerce Fulfillment Centers. "
        "Provides real-time monitoring, AI-driven recommendations, and optimisation "
        "across the ShopSphere Fulfillment Network."
    ),
    version=settings.APP_VERSION,
    lifespan=lifespan,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)

# ---------------------------------------------------------------------------
# Middleware
# ---------------------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(LoggingMiddleware)

# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------
app.include_router(api_router, prefix="/api/v1")


@app.get("/", tags=["Root"])
async def root():
    """Root endpoint returning API metadata."""
    return {
        "name": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "description": "AI-Powered Digital Twin Control Tower",
        "docs": "/api/docs",
        "health": "/api/v1/health",
    }
