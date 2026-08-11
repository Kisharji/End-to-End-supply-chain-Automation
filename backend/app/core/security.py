"""Password hashing and JWT token utilities.

Uses **pwdlib** with Argon2 for password hashing and **PyJWT** (HS256)
for JSON Web Token creation and verification.
"""

from datetime import datetime, timedelta, timezone

import jwt
from fastapi import HTTPException, status
from pwdlib import PasswordHash
from pwdlib.hashers.argon2 import Argon2Hasher

from app.core.config import get_settings

settings = get_settings()

# ── Password hashing ──────────────────────────────────────────────────
_password_hash = PasswordHash((Argon2Hasher(),))

ALGORITHM = "HS256"


def hash_password(password: str) -> str:
    """Return the Argon2 hash of *password*."""
    return _password_hash.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify *plain_password* against *hashed_password*."""
    return _password_hash.verify(plain_password, hashed_password)


# ── JWT helpers ────────────────────────────────────────────────────────

def create_access_token(
    data: dict,
    expires_delta: timedelta | None = None,
) -> str:
    """Create a signed JWT access token.

    Parameters
    ----------
    data:
        Claims to encode inside the token (must include ``sub``).
    expires_delta:
        Custom expiration; defaults to ``ACCESS_TOKEN_EXPIRE_MINUTES``
        from settings.
    """
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (
        expires_delta
        if expires_delta
        else timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode.update({"exp": expire, "type": "access"})
    return jwt.encode(
        to_encode,
        settings.SECRET_KEY.get_secret_value(),
        algorithm=ALGORITHM,
    )


def create_refresh_token(data: dict) -> str:
    """Create a long-lived JWT refresh token.

    Expiration is controlled by ``REFRESH_TOKEN_EXPIRE_DAYS`` in settings.
    """
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(
        days=settings.REFRESH_TOKEN_EXPIRE_DAYS,
    )
    to_encode.update({"exp": expire, "type": "refresh"})
    return jwt.encode(
        to_encode,
        settings.SECRET_KEY.get_secret_value(),
        algorithm=ALGORITHM,
    )


def decode_token(token: str) -> dict:
    """Decode and validate a JWT token.

    Raises
    ------
    HTTPException (401)
        If the token is expired, malformed, or otherwise invalid.
    """
    try:
        payload: dict = jwt.decode(
            token,
            settings.SECRET_KEY.get_secret_value(),
            algorithms=[ALGORITHM],
        )
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token has expired.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token.",
            headers={"WWW-Authenticate": "Bearer"},
        )
