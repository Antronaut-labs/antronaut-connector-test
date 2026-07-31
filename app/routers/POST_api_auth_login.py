"""
Authentication router: handles customer login for the private customer portal.

Each customer belongs to a company (tenant). On successful login, a JWT is
issued containing the user id and company id so downstream routes can scope
all queries (projects, files, etc.) to the authenticated user's company.
"""

from datetime import datetime, timedelta, timezone
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, ConfigDict, EmailStr, Field

# TODO: replace with real JWT lib usage (python-jose / pyjwt) configured via env/settings.
from jose import jwt

# TODO: replace with real password hashing (e.g. passlib CryptContext) shared across the app.
from passlib.context import CryptContext

router = APIRouter(prefix="/api/auth", tags=["auth"])

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# TODO: move these to app settings / environment variables.
JWT_SECRET_KEY = "CHANGE_ME_SECRET_KEY"
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60


class LoginRequest(BaseModel):
    """Payload for customer login."""

    model_config = ConfigDict(str_strip_whitespace=True)

    email: EmailStr = Field(..., description="Customer's registered email address")
    password: str = Field(..., min_length=8, max_length=128, description="Account password")


class AuthenticatedUser(BaseModel):
    """Public-safe representation of the authenticated customer."""

    id: str = Field(..., description="Unique user identifier")
    email: EmailStr
    full_name: str
    company_id: str = Field(..., description="Tenant/company identifier used for data scoping")
    company_name: str


class LoginResponse(BaseModel):
    """Response returned on successful authentication."""

    access_token: str
    token_type: str = "bearer"
    expires_in: int = Field(..., description="Token lifetime in seconds")
    user: AuthenticatedUser


class UserRecordInDB(BaseModel):
    """Internal representation of a user row fetched from the database."""

    id: str
    email: EmailStr
    full_name: str
    hashed_password: str
    company_id: str
    company_name: str
    is_active: bool = True


async def get_user_by_email(email: str) -> UserRecordInDB | None:
    """
    Look up a user by email for authentication purposes.

    TODO: Replace this stub with a real PostgreSQL query (e.g. via SQLAlchemy/asyncpg)
    joining the `users` table with the `companies` table to fetch company_id/name.
    """
    # Placeholder stub — no real DB lookup implemented yet.
    return None


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a plaintext password against its stored hash."""
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(user: UserRecordInDB) -> tuple[str, int]:
    """
    Create a signed JWT containing user id and company id for tenant scoping.

    Returns the encoded token and its expiry in seconds.
    """
    expire_delta = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    expire_at = datetime.now(timezone.utc) + expire_delta

    payload = {
        "sub": user.id,
        "email": user.email,
        "company_id": user.company_id,
        "exp": expire_at,
    }

    token = jwt.encode(payload, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)
    return token, int(expire_delta.total_seconds())


async def authenticate_user(credentials: LoginRequest) -> UserRecordInDB:
    """
    Dependency-friendly helper that authenticates a user from login credentials.

    Raises HTTPException(401) on any failure (unknown email, bad password,
    or inactive account) to avoid leaking which case occurred.
    """
    user = await get_user_by_email(credentials.email)

    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    if not verify_password(credentials.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    return user


@router.post(
    "/login",
    response_model=LoginResponse,
    status_code=status.HTTP_200_OK,
    summary="Customer email/password login",
)
async def login(
    credentials: LoginRequest,
    authenticated_user: Annotated[UserRecordInDB, Depends(authenticate_user)],
) -> LoginResponse:
    """
    Authenticate a customer with email/password and issue a JWT session token.

    The returned token embeds `company_id`, allowing downstream routes
    (projects, files, dashboard data) to enforce per-company data isolation.
    """
    access_token, expires_in = create_access_token(authenticated_user)

    return LoginResponse(
        access_token=access_token,
        token_type="bearer",
        expires_in=expires_in,
        user=AuthenticatedUser(
            id=authenticated_user.id,
            email=authenticated_user.email,
            full_name=authenticated_user.full_name,
            company_id=authenticated_user.company_id,
            company_name=authenticated_user.company_name,
        ),
    )