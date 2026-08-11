"""User-related response and request schemas."""

from datetime import datetime

from pydantic import BaseModel, Field


class UserResponse(BaseModel):
    """Public representation of a user."""
    id: str
    email: str
    username: str
    full_name: str
    role: str
    is_active: bool
    created_at: datetime
    last_login: datetime | None = None

    model_config = {"from_attributes": True}


class UserListResponse(BaseModel):
    """Paginated list of users."""
    users: list[UserResponse]
    total: int


class UpdateUserRequest(BaseModel):
    """Partial update payload for user management."""
    full_name: str | None = None
    role: str | None = Field(None, pattern=r"^(admin|operator|viewer|analyst)$")
    is_active: bool | None = None
