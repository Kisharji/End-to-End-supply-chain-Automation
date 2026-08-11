"""SQLAlchemy declarative base with reusable timestamp mixin.

All models should inherit from ``Base`` and optionally include
``TimestampMixin`` for automatic ``created_at`` / ``updated_at`` columns.
"""

import uuid
from datetime import datetime, timezone

from sqlalchemy import DateTime, func
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


def generate_uuid() -> str:
    """Generate a new UUID4 as a string."""
    return str(uuid.uuid4())


class Base(DeclarativeBase):
    """Application-wide declarative base for all ORM models."""

    pass


class TimestampMixin:
    """Mixin that adds ``created_at`` and ``updated_at`` columns.

    Both columns store timezone-aware datetimes and default to the
    current UTC time.  ``updated_at`` is automatically refreshed on
    every UPDATE.
    """

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
