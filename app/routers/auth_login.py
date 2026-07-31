"""
Authentication route: email/password login issuing a JWT session token.

This module is part of the Antronaut customer portal backend. Each customer
belongs to a company (tenant) and JWTs embed the company_id so downstream
routes can scope all queries (projects, files, etc.) to that tenant only.
"""

from __future__ import annotations

import os
from datetime import datetime, timedelta, timezone
from typing import Annotated
from uuid import UUID

import jwt
from fastapi import APIRouter, HTTPException, status
from passlib.context import CryptContext
from pydantic import BaseModel, ConfigDict, EmailStr, Field

router = APIRouter(prefix="/api/auth", tags=["auth"])

# ---------------------------------------------------------------------------
# Config (in production, load from env / settings module)
# ---------------------------------------------------------------------------

JWT_SECRET = os.getenv("JWT_SECRET", "CHANGE_ME_IN_PRODUCTION")
JWT_ALGORITHM = "HS256"
JWT_EXPIRES_MINUTES = int(os.getenv("JWT_EXPIRES_MINUTES", "60"))

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


# ---------------------------------------------------------------------------
# Models
# ---------------------------------------------------------------------------

class LoginRequest(BaseModel):
    """Payload for an email/password login attempt."""

    model_config = ConfigDict(str_strip_whitespace=True)

    email: EmailStr = Field(..., description="Customer's account email")
    password: str = Field(..., min_length=8, max_length=128)


class AuthenticatedUser(BaseModel):
    """Public-safe representation of the authenticated user."""

    id: UUID
    email: EmailStr
    full_name: str
    company_id: UUID
    company_name: str
    is_active: bool


class LoginResponse(BaseModel):
    """Response returned on successful authentication."""

    access_token: str
    token_type: str = "bearer"
    expires_at: datetime
    user: AuthenticatedUser


# ---------------------------------------------------------------------------
# Stubbed data access (replace with real DB/service calls)
# ---------------------------------------------------------------------------

async def _get_user_by_email(email: str) -> dict | None:
    """
    TODO: Replace with actual PostgreSQL query (e.g. via asyncpg / SQLAlchemy).

    Expected shape of the returned row:
    {
        "id": UUID,
        "email": str,
        "full_name": str,
        "hashed_password": str,
        "company_id": UUID,
        "company_name": str,
        "is_active": bool,
    }
    """
    # Placeholder: no user found. Wire this up to your users/companies tables.
    return None


def _create_access_token(user_id: str, company_id: str) -> tuple[str, datetime]:
    """Create a signed JWT embedding user and company (tenant) identifiers."""
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=JWT_EXPIRES_MINUTES)
    payload = {
        "sub": user_id,
        "company_id": company_id,
        "exp": expires_at,
        "iat": datetime.now(timezone.utc),
    }
    token = jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)
    return token, expires_at


# ---------------------------------------------------------------------------
# Route
# ---------------------------------------------------------------------------

@router.post(
    "/login",
    response_model=LoginResponse,
    status_code=status.HTTP_200_OK,
    summary="Authenticate a customer with email and password",
)
async def login(payload: LoginRequest) -> LoginResponse:
    """
    Authenticate a customer via email/password and issue a JWT session token.

    The JWT includes the user's `company_id` so that all subsequent requests
    (projects, files, etc.) can be scoped to that company only, ensuring
    strict multi-tenant data isolation.
    """
    user = await _get_user_by_email(payload.email)

    if user is None or not pwd_context.verify(payload.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    if not user["is_active"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been deactivated. Contact support.",
        )

    token, expires_at = _create_access_token(
        user_id=str(user["id"]),
        company_id=str(user["company_id"]),
    )

    return LoginResponse(
        access_token=token,
        expires_at=expires_at,
        user=AuthenticatedUser(
            id=user["id"],
            email=user["email"],
            full_name=user["full_name"],
            company_id=user["company_id"],
            company_name=user["company_name"],
            is_active=user["is_active"],
        ),
    )