"""Async SQLAlchemy database engine and session management.

Supports both SQLite (via aiosqlite) for development and PostgreSQL
(via asyncpg) for production.  The driver is auto-detected from
DATABASE_URL in settings.
"""

from collections.abc import AsyncGenerator

from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.core.config import get_settings

settings = get_settings()

# ── Engine kwargs differ between SQLite and PostgreSQL ─────────────────
_engine_kwargs: dict = {
    "echo": False, # Explicitly disable SQL echo to prevent severe console I/O blocking
    "future": True,
}

if settings.db_is_sqlite:
    # SQLite requires check_same_thread=False for async usage
    _engine_kwargs["connect_args"] = {"check_same_thread": False}
else:
    # PostgreSQL connection-pool tuning
    _engine_kwargs["pool_size"] = 20
    _engine_kwargs["max_overflow"] = 10
    _engine_kwargs["pool_pre_ping"] = True

engine = create_async_engine(settings.DATABASE_URL, **_engine_kwargs)

async_session_factory = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """FastAPI dependency that yields an async database session.

    The session is automatically closed when the request is complete.
    """
    async with async_session_factory() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def init_db() -> None:
    """Create all tables from the ORM metadata.

    This is intended for **development only**.  Production deployments
    should use Alembic migrations.
    """
    from app.models.base import Base  # noqa: F811 — deferred to avoid circular imports

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


async def close_db() -> None:
    """Dispose of the database engine and release all connections."""
    await engine.dispose()
