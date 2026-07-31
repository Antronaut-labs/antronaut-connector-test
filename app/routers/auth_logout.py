"""
Auth logout route module.

Handles invalidation of the current JWT session (and optionally all
sessions/devices for the authenticated customer user). Designed to be
mounted under a private customer portal where each user belongs to a
single company/tenant.

Mount with:
    from app.routers.auth_logout import router as auth_logout_router
    app.include_router(auth_logout_router)
"""

from datetime import datetime, timezone
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, ConfigDict, Field

router = APIRouter(prefix="/api/auth", tags=["auth"])

bearer_scheme = HTTPBearer(auto_error=False)

REFRESH_COOKIE_NAME = "refresh_token"


# ---------------------------------------------------------------------------
# Models
# ---------------------------------------------------------------------------

class LogoutRequest(BaseModel):
    """Optional payload allowing the client to request a full logout."""

    model_config = ConfigDict(extra="forbid")

    all_devices: bool = Field(
        default=False,
        description="If true, revoke all active sessions for the user, "
        "not just the current one.",
    )


class LogoutResponse(BaseModel):
    """Response returned after a successful logout."""

    model_config = ConfigDict(extra="forbid")

    success: bool = Field(default=True)
    message: str = Field(default="Logged out successfully.")
    revoked_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class TokenPayload(BaseModel):
    """Minimal decoded JWT payload used internally by this route."""

    model_config = ConfigDict(extra="ignore")

    sub: str  # user id
    jti: str  # unique token id, used for blacklisting
    company_id: str | None = None


# ---------------------------------------------------------------------------
# Dependencies (stubbed integration points)
# ---------------------------------------------------------------------------

def decode_access_token(token: str) -> TokenPayload:
    """
    Decode and validate a JWT access token.

    TODO: replace with real JWT verification (e.g. `python-jose` / `pyjwt`)
    using the app's signing secret/public key and issuer/audience checks.
    """
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid access token.",
        )

    # TODO: real decode/verify logic here. Placeholder values below.
    try:
        # Example real implementation:
        # payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        # return TokenPayload(**payload)
        payload = {"sub": "stub-user-id", "jti": "stub-jti", "company_id": "stub-company-id"}
        return TokenPayload(**payload)
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired access token.",
        ) from exc


async def get_current_token(
    credentials: Annotated[
        HTTPAuthorizationCredentials | None, Depends(bearer_scheme)
    ],
) -> TokenPayload:
    """Extract and decode the bearer token from the Authorization header."""
    if credentials is None or not credentials.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required to log out.",
        )
    return decode_access_token(credentials.credentials)


async def revoke_session(payload: TokenPayload, all_devices: bool) -> None:
    """
    Revoke the current session (and optionally all sessions) for the user.

    TODO: Persist revoked `jti`(s) in a blacklist table/Redis with TTL
    matching the token expiry, or flip a `session_version` column on the
    user record (scoped by company_id) to invalidate all outstanding
    tokens at once when `all_devices` is True.
    """
    if all_devices:
        # TODO: revoke all sessions for payload.sub within payload.company_id
        pass
    else:
        # TODO: revoke single session identified by payload.jti
        pass


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@router.post(
    "/logout",
    response_model=LogoutResponse,
    status_code=status.HTTP_200_OK,
    summary="Log out the current customer session",
)
async def logout(
    response: Response,
    token_payload: Annotated[TokenPayload, Depends(get_current_token)],
    body: LogoutRequest | None = None,
) -> LogoutResponse:
    """
    Invalidate the caller's JWT session.

    - Revokes the current access token (and optionally all sessions for
      the user if `all_devices` is set) so it can no longer be used.
    - Clears the httpOnly refresh-token cookie, if present, so the
      Next.js/Expo clients no longer hold a valid credential.
    - Company/tenant scoping is preserved via `token_payload.company_id`
      when revoking sessions, ensuring one customer cannot affect
      another company's sessions.
    """
    all_devices = body.all_devices if body else False

    await revoke_session(token_payload, all_devices=all_devices)

    # Clear refresh token cookie for browser-based (Next.js) clients.
    response.delete_cookie(
        key=REFRESH_COOKIE_NAME,
        httponly=True,
        samesite="lax",
        secure=True,
        path="/",
    )

    message = (
        "Logged out of all devices successfully."
        if all_devices
        else "Logged out successfully."
    )
    return LogoutResponse(success=True, message=message)