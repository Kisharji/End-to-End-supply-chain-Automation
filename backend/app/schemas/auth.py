"""Authentication request / response schemas."""

from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    """Credentials for the login endpoint."""
    email: str = Field(..., description="User email address")
    password: str = Field(..., min_length=6, description="Account password")


class RegisterRequest(BaseModel):
    """Payload for new user registration."""
    email: str = Field(..., description="User email address")
    username: str = Field(..., min_length=3, max_length=50)
    password: str = Field(..., min_length=6)
    full_name: str = Field(..., min_length=2, max_length=100)


class TokenResponse(BaseModel):
    """JWT token pair returned after successful authentication."""
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class RefreshTokenRequest(BaseModel):
    """Payload for refreshing an access token."""
    refresh_token: str
