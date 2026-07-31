"""Auth router: logout endpoint.

Invalidates the caller's current JWT session. Since JWTs are stateless,
logout is implemented via a server-side denylist/blacklist (e.g. Redis or a
`revoked_tokens` table in PostgreSQL) keyed by the token's `jti` claim.
"""

from datetime import datetime, timezone
from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException, status
from pydantic import BaseModel, ConfigDict, Field

router = APIRouter(prefix="/api/auth", tags=["auth"])


class LogoutResponse(BaseModel):
    """Response returned after a successful logout."""

    model_config = ConfigDict(from_attributes=True)

    message: str = Field(..., examples=["Logged out successfully."])
    logged_out_at: datetime = Field(..., description="UTC timestamp of logout")


class AuthenticatedUser(BaseModel):
    """Minimal representation of the authenticated user/session."""

    model_config = ConfigDict(from_attributes=True)

    user_id: str
    company_id: str
    jti: str  # JWT ID claim, used to identify the session for revocation


async def get_bearer_token(
    authorization: Annotated[str | None, Header()] = None,
) -> str:
    """Extract the raw bearer token from the Authorization header."""
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or malformed Authorization header.",
        )
    return authorization.split(" ", 1)[1].strip()


async def get_current_user(
    token: Annotated[str, Depends(get_bearer_token)],
) -> AuthenticatedUser:
    """Decode and validate the JWT, returning the associated session/user.

    TODO: Replace stub with real JWT decoding (e.g. via `jose.jwt.decode`)
    and lookup against the PostgreSQL `users` table, scoped by company_id
    for multi-tenant isolation.
    """
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token.",
        )
    # TODO: decode token, verify signature/expiry, extract claims.
    return AuthenticatedUser(user_id="stub-user-id", company_id="stub-company-id", jti="stub-jti")


async def revoke_session(jti: str) -> None:
    """Mark the given token's `jti` as revoked.

    TODO: Persist to a `revoked_tokens` table (jti, revoked_at, expires_at)
    or a Redis denylist with TTL matching the token's remaining lifetime.
    """
    # TODO: implement actual revocation persistence.
    return None


@router.post(
    "/logout",
    response_model=LogoutResponse,
    status_code=status.HTTP_200_OK,
    summary="Log out the current user",
)
async def logout(
    current_user: Annotated[AuthenticatedUser, Depends(get_current_user)],
) -> LogoutResponse:
    """Invalidate the current session's JWT.

    Revokes the token identified by its `jti` claim so it can no longer be
    used to authenticate, even though it has not yet expired. Clients should
    also discard the token locally after calling this endpoint.
    """
    await revoke_session(current_user.jti)

    return LogoutResponse(
        message="Logged out successfully.",
        logged_out_at=datetime.now(timezone.utc),
    )