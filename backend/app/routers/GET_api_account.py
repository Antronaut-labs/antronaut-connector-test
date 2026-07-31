"""
GET /api/account

Returns the authenticated customer's account information, scoped to their
own company. Used by the customer portal dashboard (web + Expo mobile).
"""

from datetime import datetime
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, ConfigDict, EmailStr, Field

router = APIRouter(prefix="/api/account", tags=["account"])

bearer_scheme = HTTPBearer(auto_error=False)


class CompanySummary(BaseModel):
    """Minimal company info tied to the authenticated user's account."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str = Field(..., examples=["Acme Corp"])
    created_at: datetime


class AccountResponse(BaseModel):
    """Authenticated user's account profile."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: EmailStr
    full_name: str
    role: str = Field(..., examples=["customer", "admin"])
    company: CompanySummary
    created_at: datetime
    last_login_at: datetime | None = None


class CurrentUser(BaseModel):
    """Decoded JWT claims used internally for authorization scoping."""

    user_id: UUID
    company_id: UUID


async def get_current_user(
    credentials: Annotated[
        HTTPAuthorizationCredentials | None, Depends(bearer_scheme)
    ],
) -> CurrentUser:
    """
    Validate the JWT bearer token and extract the current user's identity.

    TODO: Replace stub with real JWT verification (e.g. via python-jose)
    and lookup against the auth/session service.
    """
    if credentials is None or not credentials.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid authorization token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = credentials.credentials

    # TODO: decode + verify JWT signature/expiry, raise 401 on failure.
    if token == "invalid":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # TODO: replace with actual decoded claims from the verified JWT.
    return CurrentUser(
        user_id=UUID("00000000-0000-0000-0000-000000000001"),
        company_id=UUID("00000000-0000-0000-0000-0000000000aa"),
    )


async def fetch_account_by_id(
    user_id: UUID, company_id: UUID
) -> AccountResponse | None:
    """
    Fetch the account record for the given user, scoped to their company.

    TODO: Replace with real PostgreSQL query, e.g.:
        SELECT u.*, c.* FROM users u
        JOIN companies c ON c.id = u.company_id
        WHERE u.id = :user_id AND u.company_id = :company_id
    Ensures tenant isolation (customers only see their own company's data).
    """
    # Stubbed data for scaffolding purposes.
    return AccountResponse(
        id=user_id,
        email="customer@example.com",
        full_name="Jane Doe",
        role="customer",
        company=CompanySummary(
            id=company_id,
            name="Acme Corp",
            created_at=datetime(2024, 1, 1),
        ),
        created_at=datetime(2024, 1, 1),
        last_login_at=datetime(2024, 6, 1, 12, 30),
    )


@router.get(
    "",
    response_model=AccountResponse,
    status_code=status.HTTP_200_OK,
    summary="Get the authenticated user's account details",
)
async def get_account(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
) -> AccountResponse:
    """
    Return the current customer's account profile and company summary.

    Data is strictly scoped to the caller's own company via their JWT claims,
    ensuring multi-tenant isolation in the customer portal.
    """
    account = await fetch_account_by_id(
        user_id=current_user.user_id, company_id=current_user.company_id
    )

    if account is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Account not found",
        )

    return account