"""User management service — CRUD operations for admin use."""

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.schemas.user import UpdateUserRequest


async def get_users(
    db: AsyncSession, skip: int = 0, limit: int = 50
) -> tuple[list[User], int]:
    """Return a paginated list of users and the total count."""

    count_result = await db.execute(select(func.count()).select_from(User))
    total = count_result.scalar_one()

    result = await db.execute(select(User).offset(skip).limit(limit).order_by(User.created_at.desc()))
    users = list(result.scalars().all())
    return users, total


async def get_user_by_id(db: AsyncSession, user_id: str) -> User:
    """Fetch a single user or raise 404."""

    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return user


async def update_user(db: AsyncSession, user_id: str, data: UpdateUserRequest) -> User:
    """Partially update a user record."""

    user = await get_user_by_id(db, user_id)
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(user, key, value)
    await db.commit()
    await db.refresh(user)
    return user


async def deactivate_user(db: AsyncSession, user_id: str) -> User:
    """Soft-delete a user by setting ``is_active = False``."""

    user = await get_user_by_id(db, user_id)
    user.is_active = False
    await db.commit()
    await db.refresh(user)
    return user
