from datetime import timedelta

import jwt
import pytest
from fastapi import HTTPException

from app.core.config import get_settings
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    verify_password,
)


def test_hash_and_verify_password_work_together():
    plain = "TestPassword123!"
    hashed = hash_password(plain)

    assert hashed != plain
    assert verify_password(plain, hashed)
    assert not verify_password("wrong-password", hashed)


def test_create_and_decode_access_token():
    settings = get_settings()
    token = create_access_token({"sub": "user-id", "role": "viewer"})
    payload = decode_token(token)

    assert payload["sub"] == "user-id"
    assert payload["role"] == "viewer"
    assert payload["type"] == "access"
    assert "exp" in payload
    assert payload["exp"] > 0


def test_create_and_decode_refresh_token():
    token = create_refresh_token({"sub": "user-id", "role": "viewer"})
    payload = decode_token(token)

    assert payload["sub"] == "user-id"
    assert payload["type"] == "refresh"


def test_decode_token_raises_for_invalid_token():
    with pytest.raises(HTTPException) as excinfo:
        decode_token("invalid.token.value")

    assert excinfo.value.status_code == 401


def test_decode_token_raises_for_tampered_token():
    token = create_access_token({"sub": "user-id", "role": "viewer"})
    tampered_token = token + "a"

    with pytest.raises(HTTPException) as excinfo:
        decode_token(tampered_token)

    assert excinfo.value.status_code == 401
    assert excinfo.value.detail == "Invalid token."


def test_decode_token_raises_for_wrong_secret():
    settings = get_settings()
    token = jwt.encode(
        {"sub": "user-id", "type": "access", "exp": 9999999999},
        "wrong-secret",
        algorithm="HS256",
    )

    with pytest.raises(HTTPException) as excinfo:
        decode_token(token)

    assert excinfo.value.status_code == 401
    assert excinfo.value.detail == "Invalid token."


def test_create_access_token_has_access_type_and_custom_expiry():
    token = create_access_token({"sub": "user-id", "role": "viewer"}, expires_delta=timedelta(minutes=5))
    payload = decode_token(token)

    assert payload["type"] == "access"
    assert payload["sub"] == "user-id"
    assert payload["role"] == "viewer"
    assert payload["exp"] > 0


def test_create_refresh_token_has_refresh_type():
    token = create_refresh_token({"sub": "user-id", "role": "viewer"})
    payload = decode_token(token)

    assert payload["type"] == "refresh"
    assert payload["sub"] == "user-id"
    assert payload["role"] == "viewer"
