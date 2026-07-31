"""
Files router for the Antronaut customer portal.

Provides endpoints to list, upload, retrieve, and delete files that belong
to projects, scoped strictly to the authenticated user's company so that
customers can only ever see their own company's data.

NOTE: Storage/DB access is stubbed with TODOs. Wire this up to Postgres
(e.g. via SQLAlchemy/asyncpg) and a real object storage backend (e.g. S3 /
Vercel Blob) in production.
"""

from __future__ import annotations

import uuid
from datetime import datetime
from typing import Annotated

from fastapi import (
    APIRouter,
    Depends,
    File as UploadFileParam,
    HTTPException,
    Query,
    UploadFile,
    status,
)
from pydantic import BaseModel, ConfigDict, Field

router = APIRouter(prefix="/files", tags=["files"])


# ---------------------------------------------------------------------------
# Models
# ---------------------------------------------------------------------------


class CurrentUser(BaseModel):
    """Represents the authenticated user extracted from a JWT session."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    email: str
    company_id: uuid.UUID


class FileResponse(BaseModel):
    """Public representation of a stored file."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    project_id: uuid.UUID
    company_id: uuid.UUID
    filename: str = Field(..., examples=["invoice_march.pdf"])
    content_type: str = Field(..., examples=["application/pdf"])
    size_bytes: int = Field(..., ge=0)
    uploaded_by: uuid.UUID
    created_at: datetime


class FileListResponse(BaseModel):
    """Paginated list of files."""

    items: list[FileResponse]
    total: int
    limit: int
    offset: int


class FileDeleteResponse(BaseModel):
    """Confirmation payload after a file is deleted."""

    id: uuid.UUID
    deleted: bool = True


# ---------------------------------------------------------------------------
# Auth dependency (stub)
# ---------------------------------------------------------------------------


async def get_current_user() -> CurrentUser:
    """Decode the JWT session cookie/header and return the current user.

    TODO: Replace with real JWT verification (e.g. using `python-jose` or
    `pyjwt`) against the app's session secret, and load the associated
    company_id from the database/session claims.
    """
    # Stubbed authenticated user for development purposes only.
    return CurrentUser(
        id=uuid.UUID("00000000-0000-0000-0000-000000000001"),
        email="demo@customer.com",
        company_id=uuid.UUID("00000000-0000-0000-0000-0000000000aa"),
    )


CurrentUserDep = Annotated[CurrentUser, Depends(get_current_user)]


# ---------------------------------------------------------------------------
# Data access helpers (stubs)
# ---------------------------------------------------------------------------


async def _fetch_files_for_company(
    company_id: uuid.UUID,
    project_id: uuid.UUID | None,
    limit: int,
    offset: int,
) -> tuple[list[FileResponse], int]:
    """Fetch files scoped to a company, optionally filtered by project.

    TODO: Replace with a real Postgres query, e.g.:
        SELECT * FROM files
        WHERE company_id = :company_id
          AND (:project_id IS NULL OR project_id = :project_id)
        ORDER BY created_at DESC
        LIMIT :limit OFFSET :offset
    """
    return [], 0


async def _fetch_file_by_id(file_id: uuid.UUID, company_id: uuid.UUID) -> FileResponse | None:
    """Fetch a single file by id, scoped to the requesting company.

    TODO: Replace with a real Postgres lookup enforcing company_id match.
    """
    return None


async def _persist_uploaded_file(
    upload: UploadFile,
    project_id: uuid.UUID,
    company_id: uuid.UUID,
    uploaded_by: uuid.UUID,
) -> FileResponse:
    """Persist file bytes to object storage and metadata to Postgres.

    TODO: Stream `upload.file` to S3/Vercel Blob, then insert a row into
    the `files` table with the returned storage key/URL.
    """
    return FileResponse(
        id=uuid.uuid4(),
        project_id=project_id,
        company_id=company_id,
        filename=upload.filename or "unnamed",
        content_type=upload.content_type or "application/octet-stream",
        size_bytes=0,  # TODO: compute actual size after streaming to storage
        uploaded_by=uploaded_by,
        created_at=datetime.utcnow(),
    )


async def _delete_file(file_id: uuid.UUID, company_id: uuid.UUID) -> bool:
    """Delete a file's storage object and metadata row.

    TODO: Ensure the delete is scoped to `company_id` to prevent
    cross-tenant deletion, and remove the underlying storage object too.
    """
    return False


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------


@router.get("", response_model=FileListResponse, status_code=status.HTTP_200_OK)
async def list_files(
    current_user: CurrentUserDep,
    project_id: Annotated[uuid.UUID | None, Query()] = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> FileListResponse:
    """List files belonging to the current user's company.

    Optionally filter by `project_id`. Data is always scoped to the
    authenticated user's `company_id` so customers only see their own
    company's files.
    """
    items, total = await _fetch_files_for_company(
        company_id=current_user.company_id,
        project_id=project_id,
        limit=limit,
        offset=offset,
    )
    return FileListResponse(items=items, total=total, limit=limit, offset=offset)


@router.get("/{file_id}", response_model=FileResponse, status_code=status.HTTP_200_OK)
async def get_file(file_id: uuid.UUID, current_user: CurrentUserDep) -> FileResponse:
    """Retrieve a single file's metadata, if it belongs to the user's company."""
    file = await _fetch_file_by_id(file_id=file_id, company_id=current_user.company_id)
    if file is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found")
    return file


@router.post("", response_model=FileResponse, status_code=status.HTTP_201_CREATED)
async def upload_file(
    current_user: CurrentUserDep,
    project_id: Annotated[uuid.UUID, Query(...)],
    upload: Annotated[UploadFile, UploadFileParam(...)],
) -> FileResponse:
    """Upload a new file and attach it to a project owned by the user's company.

    TODO: Validate that `project_id` actually belongs to
    `current_user.company_id` before persisting the upload.
    """
    if upload.filename is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file must have a filename"
        )

    file = await _persist_uploaded_file(
        upload=upload,
        project_id=project_id,
        company_id=current_user.company_id,
        uploaded_by=current_user.id,
    )
    return file


@router.delete("/{file_id}", response_model=FileDeleteResponse, status_code=status.HTTP_200_OK)
async def delete_file(file_id: uuid.UUID, current_user: CurrentUserDep) -> FileDeleteResponse:
    """Delete a file owned by the current user's company."""
    existing = await _fetch_file_by_id(file_id=file_id, company_id=current_user.company_id)
    if existing is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found")

    deleted = await _delete_file(file_id=file_id, company_id=current_user.company_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to delete file"
        )
    return FileDeleteResponse(id=file_id, deleted=True)