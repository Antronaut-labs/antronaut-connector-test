"""
Route: POST /api/files/upload

Handles secure file uploads for the Antronaut customer portal.
Each authenticated user may only upload files into projects that belong
to their own company (multi-tenant isolation is enforced here).

NOTE: Actual persistence (DB writes, object storage) is stubbed with
TODOs. Wire these up to your PostgreSQL layer / storage provider
(e.g. S3, local disk, etc.) in production.
"""

import os
import uuid
from datetime import datetime, timezone
from typing import Annotated

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    UploadFile,
    status,
)
from pydantic import BaseModel, ConfigDict, Field

router = APIRouter(prefix="/api/files", tags=["files"])

# --------------------------------------------------------------------------
# Config / constants
# --------------------------------------------------------------------------

MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024  # 25 MB
ALLOWED_CONTENT_TYPES = {
    "application/pdf",
    "image/png",
    "image/jpeg",
    "image/webp",
    "text/plain",
    "text/csv",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/zip",
}


# --------------------------------------------------------------------------
# Auth / tenancy models & dependencies (stubs — replace with real JWT logic)
# --------------------------------------------------------------------------


class AuthenticatedUser(BaseModel):
    """Represents the identity resolved from a validated JWT session."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    company_id: uuid.UUID
    email: str


async def get_current_user() -> AuthenticatedUser:
    """
    Resolve the current user from the JWT session cookie/header.

    TODO: Replace with real JWT verification (e.g. decode bearer token,
    look up session, fetch user + company_id from PostgreSQL).
    """
    # Placeholder stub — raises if no real auth wired in yet.
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Not authenticated",
    )


CurrentUser = Annotated[AuthenticatedUser, Depends(get_current_user)]


# --------------------------------------------------------------------------
# Pydantic models
# --------------------------------------------------------------------------


class FileUploadResponse(BaseModel):
    """Response returned after a successful file upload."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    project_id: uuid.UUID
    company_id: uuid.UUID
    uploaded_by: uuid.UUID
    original_filename: str
    stored_filename: str
    content_type: str
    size_bytes: int = Field(..., ge=0)
    created_at: datetime


# --------------------------------------------------------------------------
# Data-access stubs (replace with real DB/storage calls)
# --------------------------------------------------------------------------


async def _get_project_company_id(project_id: uuid.UUID) -> uuid.UUID | None:
    """
    Look up the company that owns the given project.

    TODO: Replace with a real PostgreSQL query, e.g.:
        SELECT company_id FROM projects WHERE id = :project_id
    Return None if the project does not exist.
    """
    # Stub: pretend no project matches (forces explicit wiring later).
    return None


async def _persist_file(
    *,
    project_id: uuid.UUID,
    company_id: uuid.UUID,
    uploaded_by: uuid.UUID,
    file: UploadFile,
    contents: bytes,
) -> FileUploadResponse:
    """
    Persist file bytes to storage and write a metadata row to PostgreSQL.

    TODO:
      - Upload `contents` to object storage (S3/local disk/etc.) using a
        generated storage key/path.
      - Insert a row into the `files` table with project_id, company_id,
        uploaded_by, filename, content_type, size, storage_key, etc.
      - Return the persisted record mapped to FileUploadResponse.
    """
    file_id = uuid.uuid4()
    stored_filename = f"{file_id}_{os.path.basename(file.filename or 'upload')}"

    return FileUploadResponse(
        id=file_id,
        project_id=project_id,
        company_id=company_id,
        uploaded_by=uploaded_by,
        original_filename=file.filename or "upload",
        stored_filename=stored_filename,
        content_type=file.content_type or "application/octet-stream",
        size_bytes=len(contents),
        created_at=datetime.now(timezone.utc),
    )


# --------------------------------------------------------------------------
# Route
# --------------------------------------------------------------------------


@router.post(
    "/upload",
    response_model=FileUploadResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Upload a file to a project",
)
async def upload_file(
    current_user: CurrentUser,
    project_id: Annotated[uuid.UUID, Form(description="Target project ID")],
    file: Annotated[UploadFile, File(description="File to upload")],
) -> FileUploadResponse:
    """
    Upload a file and associate it with a project.

    Enforces multi-tenant isolation: the authenticated user's company
    must match the project's owning company, otherwise a 403/404 is
    returned depending on visibility rules.
    """
    # --- Validate content type ---
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=f"Unsupported file type: {file.content_type}",
        )

    # --- Read & validate size ---
    contents = await file.read()
    if len(contents) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty",
        )
    if len(contents) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds maximum size of {MAX_FILE_SIZE_BYTES} bytes",
        )

    # --- Tenant isolation: verify project belongs to caller's company ---
    project_company_id = await _get_project_company_id(project_id)
    if project_company_id is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )
    if project_company_id != current_user.company_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have access to this project",
        )

    # --- Persist file (storage + DB metadata) ---
    result = await _persist_file(
        project_id=project_id,
        company_id=current_user.company_id,
        uploaded_by=current_user.id,
        file=file,
        contents=contents,
    )

    return result