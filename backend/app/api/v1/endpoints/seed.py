"""Database seeding endpoint — development/demo only."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db
from app.core.config import get_settings
from app.models.user import User
from app.services.seed_service import seed_database

router = APIRouter()


@router.post("/seed", tags=["Admin"])
async def seed_db(db: AsyncSession = Depends(get_db)):
    """Seed the database with synthetic data.

    Only available in development mode. Will skip if data already exists.
    """
    settings = get_settings()
    if settings.APP_ENV not in ("development", "testing"):
        raise HTTPException(status_code=403, detail="Seeding is only available in development mode")

    # Check if already seeded
    result = await db.execute(select(func.count()).select_from(User))
    user_count = result.scalar_one()
    if user_count > 0:
        return {
            "message": "Database already contains data. Drop and recreate to re-seed.",
            "seeded": False,
            "existing_users": user_count,
        }

    counts = await seed_database(db, customer_count=30, order_count=30)
    return {
        "message": "Database seeded successfully with synthetic data!",
        "seeded": True,
        "counts": counts,
    }
