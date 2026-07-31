"""
GET /api/projects

Returns a paginated list of projects belonging to the authenticated
customer's company. Access is scoped strictly by `company_id` so that
each customer only ever sees their own company's projects.

This module is self-contained and exposes `router` for inclusion in the
main FastAPI application via `app.include_router(router)`.
"""

from datetime import datetime
from enum import Enum
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, ConfigDict, Field

router = APIRouter(prefix="/api/projects", tags=["projects"])


class ProjectStatus(str, Enum):
    """Lifecycle status of a project."""

    ACTIVE = "active"
    ON_HOLD = "on_hold"
    COMPLETED = "completed"
    ARCHIVED = "archived"


class CurrentUser(BaseModel):
    """Represents the authenticated user derived from a validated JWT."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: str
    company_id: UUID
    is_active: bool = True


class ProjectOut(BaseModel):
    """Public representation of a project record."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    company_id: UUID
    name: str
    description: str | None = None
    status: ProjectStatus
    file_count: int = Field(default=0, ge=0)
    created_at: datetime
    updated_at: datetime


class ProjectListResponse(BaseModel):
    """Paginated response wrapper for project listings."""

    items: list[ProjectOut]
    total: int = Field(ge=0)
    page: int = Field(ge=1)
    page_size: int = Field(ge=1)
    total_pages: int = Field(ge=0)


async def get_current_user() -> CurrentUser:
    """
    Dependency that validates the JWT session and returns the current user.

    TODO: Replace this stub with real JWT decoding/validation logic
    (e.g. via `python-jose`) and a lookup against the `users` table in
    PostgreSQL to fetch the user's `company_id`.
    """
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Not authenticated",
        headers={"WWW-Authenticate": "Bearer"},
    )


async def list_projects_for_company(
    company_id: UUID,
    status_filter: ProjectStatus | None,
    page: int,
    page_size: int,
) -> tuple[list[ProjectOut], int]:
    """
    Fetch projects scoped to a company from the database.

    TODO: Replace with a real PostgreSQL query, e.g. via SQLAlchemy or
    asyncpg, filtering `WHERE company_id = :company_id` and optionally
    `AND status = :status_filter`, with `LIMIT`/`OFFSET` for pagination.
    """
    # Stubbed empty result set until DB integration is wired up.
    return [], 0


@router.get(
    "",
    response_model=ProjectListResponse,
    status_code=status.HTTP_200_OK,
    summary="List projects for the authenticated customer's company",
)
async def get_projects(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    status_filter: Annotated[
        ProjectStatus | None, Query(alias="status", description="Filter by project status")
    ] = None,
    page: Annotated[int, Query(ge=1, description="Page number, starting at 1")] = 1,
    page_size: Annotated[
        int, Query(ge=1, le=100, description="Number of items per page (max 100)")
    ] = 20,
) -> ProjectListResponse:
    """
    Return a paginated list of projects belonging to the current user's
    company. Enforces tenant isolation: customers only see data scoped
    to their own `company_id`.
    """
    if not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive",
        )

    items, total = await list_projects_for_company(
        company_id=current_user.company_id,
        status_filter=status_filter,
        page=page,
        page_size=page_size,
    )

    total_pages = (total + page_size - 1) // page_size if total else 0

    return ProjectListResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )