"""
Route module: /api/files/:id

Provides retrieval, metadata update, and deletion of a single file
belonging to a customer's company. Enforces tenant isolation so that
a user can only access files owned by their own company.
"""

from datetime import datetime
from typing import Annotated, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, ConfigDict, Field

router = APIRouter(prefix="/api/files", tags=["files"])


# ---------------------------------------------------------------------------
# Auth / tenant context (stubbed - wire up to real JWT auth in production)
# ---------------------------------------------------------------------------


class CurrentUser(BaseModel):
    """Represents the authenticated user extracted from a JWT session."""

    model_config = ConfigDict(frozen=True)

    user_id: UUID
    company_id: UUID
    email: str
    is_admin: bool = False


async def get_current_user() -> CurrentUser:
    """Resolve the current authenticated user from the JWT session.

    TODO: Replace with real JWT verification (decode bearer token,
    validate signature/expiry, and load user + company from the DB).
    """
    # Stub user for development purposes only.
    return CurrentUser(
        user_id=UUID("00000000-0000-0000-0000-000000000001"),
        company_id=UUID("00000000-0000-0000-0000-0000000000aa"),
        email="demo@example.com",
        is_admin=False,
    )


CurrentUserDep = Annotated[CurrentUser, Depends(get_current_user)]


# ---------------------------------------------------------------------------
# Models
# ---------------------------------------------------------------------------


class FileResponse(BaseModel):
    """Public representation of a stored file."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    filename: str
    content_type: str
    size_bytes: int = Field(ge=0)
    project_id: UUID
    company_id: UUID
    uploaded_by: UUID
    download_url: str
    created_at: datetime
    updated_at: datetime


class FileUpdateRequest(BaseModel):
    """Fields that may be updated on an existing file's metadata."""

    filename: Optional[str] = Field(default=None, min_length=1, max_length=255)
    project_id: Optional[UUID] = None


class FileDeleteResponse(BaseModel):
    """Confirmation payload returned after a successful delete."""

    id: UUID
    deleted: bool = True


# ---------------------------------------------------------------------------
# Data access stubs
# ---------------------------------------------------------------------------


async def _fetch_file_record(file_id: UUID) -> Optional[FileResponse]:
    """Fetch a file record by id from the database.

    TODO: Replace with real PostgreSQL query (e.g. via asyncpg/SQLAlchemy)
    joining files -> projects -> companies.
    """
    # Placeholder: no persistence layer wired up yet.
    return None


async def _update_file_record(
    file_id: UUID, updates: FileUpdateRequest
) -> Optional[FileResponse]:
    """Persist metadata updates for a file.

    TODO: Implement UPDATE ... RETURNING against the files table.
    """
    return None


async def _delete_file_record(file_id: UUID) -> bool:
    """Delete a file record (and its underlying storage object).

    TODO: Remove the DB row and delete the object from blob storage
    (e.g. S3 / Vercel Blob) in a transaction-safe manner.
    """
    return False


# ---------------------------------------------------------------------------
# Route handlers
# ---------------------------------------------------------------------------


@router.get(
    "/{id}",
    response_model=FileResponse,
    status_code=status.HTTP_200_OK,
    summary="Get a file by id",
)
async def get_file(id: UUID, current_user: CurrentUserDep) -> FileResponse:
    """Retrieve a single file's metadata, scoped to the caller's company."""
    file_record = await _fetch_file_record(id)

    if file_record is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found")

    if file_record.company_id != current_user.company_id:
        # Do not leak existence of files belonging to other companies.
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found")

    return file_record


@router.patch(
    "/{id}",
    response_model=FileResponse,
    status_code=status.HTTP_200_OK,
    summary="Update a file's metadata",
)
async def update_file(
    id: UUID, payload: FileUpdateRequest, current_user: CurrentUserDep
) -> FileResponse:
    """Update mutable metadata (filename, project assignment) for a file."""
    existing = await _fetch_file_record(id)

    if existing is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found")

    if existing.company_id != current_user.company_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found")

    updated = await _update_file_record(id, payload)

    if updated is None:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update file",
        )

    return updated


@router.delete(
    "/{id}",
    response_model=FileDeleteResponse,
    status_code=status.HTTP_200_OK,
    summary="Delete a file",
)
async def delete_file(id: UUID, current_user: CurrentUserDep) -> FileDeleteResponse:
    """Delete a file owned by the caller's company."""
    existing = await _fetch_file_record(id)

    if existing is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found")

    if existing.company_id != current_user.company_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found")

    deleted = await _delete_file_record(id)

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete file",
        )

    return FileDeleteResponse(id=id, deleted=True)