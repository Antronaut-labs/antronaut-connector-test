"""
Router: GET /api/files

Lists files belonging to the authenticated customer's company, optionally
filtered by project. Access is strictly scoped to the caller's company_id,
which is derived from their JWT session (see `get_current_user`).
"""

from datetime import datetime
from enum import Enum
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, ConfigDict, Field

router = APIRouter(prefix="/api/files", tags=["files"])


# ---------------------------------------------------------------------------
# Auth / current-user dependency (stub)
# ---------------------------------------------------------------------------

class CurrentUser(BaseModel):
    """Represents the authenticated user extracted from a validated JWT."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: str
    company_id: UUID


async def get_current_user() -> CurrentUser:
    """
    Resolve the current user from the JWT bearer token.

    TODO: Replace with real JWT validation (decode token, verify signature,
    check expiry) and load the user/company from PostgreSQL.
    """
    # Stub user for scaffolding purposes only.
    return CurrentUser(
        id=UUID("00000000-0000-0000-0000-000000000001"),
        email="customer@example.com",
        company_id=UUID("00000000-0000-0000-0000-000000000010"),
    )


CurrentUserDep = Annotated[CurrentUser, Depends(get_current_user)]


# ---------------------------------------------------------------------------
# Models
# ---------------------------------------------------------------------------

class FileStatus(str, Enum):
    UPLOADED = "uploaded"
    PROCESSING = "processing"
    READY = "ready"
    ARCHIVED = "archived"


class FileItem(BaseModel):
    """A single file record scoped to a company/project."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    project_id: UUID
    company_id: UUID
    filename: str
    content_type: str
    size_bytes: int = Field(ge=0)
    status: FileStatus
    download_url: str
    created_at: datetime
    updated_at: datetime


class FileListResponse(BaseModel):
    """Paginated list of files."""

    items: list[FileItem]
    total: int
    limit: int
    offset: int


# ---------------------------------------------------------------------------
# Data access (stub)
# ---------------------------------------------------------------------------

async def fetch_files_for_company(
    company_id: UUID,
    project_id: UUID | None,
    status_filter: FileStatus | None,
    limit: int,
    offset: int,
) -> tuple[list[FileItem], int]:
    """
    Query PostgreSQL for files belonging to `company_id`, optionally
    filtered by `project_id` and `status_filter`.

    TODO: Replace with actual DB query, e.g. via SQLAlchemy/asyncpg:

        SELECT * FROM files
        WHERE company_id = :company_id
          AND (:project_id IS NULL OR project_id = :project_id)
          AND (:status IS NULL OR status = :status)
        ORDER BY created_at DESC
        LIMIT :limit OFFSET :offset;

    Also run a COUNT(*) query with the same filters for `total`.
    """
    # Stubbed empty result set for scaffolding.
    items: list[FileItem] = []
    total = 0
    return items, total


# ---------------------------------------------------------------------------
# Route
# ---------------------------------------------------------------------------

@router.get(
    "",
    response_model=FileListResponse,
    status_code=status.HTTP_200_OK,
    summary="List files for the current company",
)
async def list_files(
    current_user: CurrentUserDep,
    project_id: Annotated[
        UUID | None, Query(description="Filter files by project ID")
    ] = None,
    file_status: Annotated[
        FileStatus | None, Query(alias="status", description="Filter by file status")
    ] = None,
    limit: Annotated[int, Query(ge=1, le=100, description="Page size")] = 20,
    offset: Annotated[int, Query(ge=0, description="Pagination offset")] = 0,
) -> FileListResponse:
    """
    Return a paginated list of files belonging to the authenticated user's
    company. Optionally filter by project and/or file status.

    Data is always scoped to `current_user.company_id`, ensuring customers
    can only see their own company's files.
    """
    try:
        items, total = await fetch_files_for_company(
            company_id=current_user.company_id,
            project_id=project_id,
            status_filter=file_status,
            limit=limit,
            offset=offset,
        )
    except Exception as exc:  # pragma: no cover - placeholder error handling
        # TODO: Replace with more granular DB exception handling/logging.
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve files.",
        ) from exc

    return FileListResponse(items=items, total=total, limit=limit, offset=offset)