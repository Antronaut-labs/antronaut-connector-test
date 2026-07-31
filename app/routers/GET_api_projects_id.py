"""
Router for retrieving a single project by ID.

Route: GET /api/projects/:id

Security model:
- Requires a valid JWT (see `get_current_user` dependency).
- Customers may only access projects belonging to their own company.
  If the project does not exist OR belongs to another company, a 404 is
  returned (avoids leaking existence of other companies' data).
"""

from datetime import datetime
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, ConfigDict, Field

router = APIRouter(prefix="/api/projects", tags=["projects"])


# ---------------------------------------------------------------------------
# Models
# ---------------------------------------------------------------------------


class CurrentUser(BaseModel):
    """Represents the authenticated customer/user derived from the JWT."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: str
    company_id: UUID
    is_admin: bool = False


class ProjectFile(BaseModel):
    """A file attached to a project."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    filename: str
    url: str
    size_bytes: int = Field(ge=0)
    uploaded_at: datetime


class ProjectResponse(BaseModel):
    """Response payload for a single project."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    company_id: UUID
    name: str
    description: str | None = None
    status: str
    created_at: datetime
    updated_at: datetime
    files: list[ProjectFile] = Field(default_factory=list)


# ---------------------------------------------------------------------------
# Dependencies (stubbed - wire up to real auth/db services)
# ---------------------------------------------------------------------------


async def get_current_user() -> CurrentUser:
    """
    Decode and validate the JWT from the request, returning the current user.

    TODO: Replace with real JWT verification (e.g. via `Authorization: Bearer`
    header, decoding with the app's secret/public key) and a lookup of the
    associated user/company in PostgreSQL.
    """
    # Placeholder stub user for illustration purposes only.
    return CurrentUser(
        id=UUID("00000000-0000-0000-0000-000000000001"),
        email="customer@example.com",
        company_id=UUID("00000000-0000-0000-0000-0000000000aa"),
        is_admin=False,
    )


async def get_project_by_id(project_id: UUID) -> ProjectResponse | None:
    """
    Fetch a project (with its files) by ID from the database.

    TODO: Replace with an actual query against the PostgreSQL `projects`
    table (joined with `project_files`), e.g. via SQLAlchemy/asyncpg.
    Returns None if no project with this ID exists.
    """
    # Stubbed lookup - always returns None until wired to the DB layer.
    return None


# ---------------------------------------------------------------------------
# Route
# ---------------------------------------------------------------------------


@router.get(
    "/{project_id}",
    response_model=ProjectResponse,
    status_code=status.HTTP_200_OK,
    summary="Get a single project by ID",
)
async def get_project(
    project_id: UUID,
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
) -> ProjectResponse:
    """
    Retrieve a single project by its ID.

    Only returns the project if it belongs to the authenticated user's
    company (unless the user is an admin). Returns 404 for both
    "not found" and "belongs to another company" to avoid leaking data.
    """
    project = await get_project_by_id(project_id)

    if project is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )

    if not current_user.is_admin and project.company_id != current_user.company_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )

    return project