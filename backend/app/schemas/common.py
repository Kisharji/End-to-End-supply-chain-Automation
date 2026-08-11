"""Common Pydantic schemas used across the API."""

from __future__ import annotations

from datetime import datetime
from typing import Generic, List, TypeVar

from pydantic import BaseModel

T = TypeVar("T")


class MessageResponse(BaseModel):
    """Generic message response."""
    message: str
    success: bool = True


class ErrorResponse(BaseModel):
    """Standardised error payload."""
    detail: str
    error_code: str | None = None


class HealthResponse(BaseModel):
    """Response from the /health endpoint."""
    status: str
    version: str
    environment: str
    database: str
    uptime_seconds: float
    timestamp: datetime


class PaginatedResponse(BaseModel, Generic[T]):
    """Wrapper for paginated list endpoints."""
    items: List[T]
    total: int
    page: int
    page_size: int
    total_pages: int
