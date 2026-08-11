"""Generic base repository with common CRUD operations."""

from __future__ import annotations

from typing import Generic, Optional, Type, TypeVar

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.base import Base

ModelType = TypeVar("ModelType", bound=Base)


class BaseRepository(Generic[ModelType]):
    """Provides reusable database access methods for any SQLAlchemy model."""

    def __init__(self, model: Type[ModelType]) -> None:
        self.model = model

    async def get_by_id(self, db: AsyncSession, id: str) -> Optional[ModelType]:
        """Fetch a single record by primary key."""
        result = await db.execute(select(self.model).where(self.model.id == id))
        return result.scalar_one_or_none()

    async def get_all(
        self, db: AsyncSession, *, skip: int = 0, limit: int = 100
    ) -> list[ModelType]:
        """Return a paginated list of records."""
        result = await db.execute(
            select(self.model).offset(skip).limit(limit)
        )
        return list(result.scalars().all())

    async def count(self, db: AsyncSession) -> int:
        """Return the total number of rows."""
        result = await db.execute(select(func.count()).select_from(self.model))
        return result.scalar_one()

    async def create(self, db: AsyncSession, **kwargs) -> ModelType:
        """Insert a new record."""
        instance = self.model(**kwargs)
        db.add(instance)
        await db.commit()
        await db.refresh(instance)
        return instance

    async def update(
        self, db: AsyncSession, id: str, **kwargs
    ) -> Optional[ModelType]:
        """Partially update a record by primary key."""
        instance = await self.get_by_id(db, id)
        if instance:
            for key, value in kwargs.items():
                if value is not None:
                    setattr(instance, key, value)
            await db.commit()
            await db.refresh(instance)
        return instance

    async def delete(self, db: AsyncSession, id: str) -> bool:
        """Delete a record by primary key. Returns True if found and deleted."""
        instance = await self.get_by_id(db, id)
        if instance:
            await db.delete(instance)
            await db.commit()
            return True
        return False
