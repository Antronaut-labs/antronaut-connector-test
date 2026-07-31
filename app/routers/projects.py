"""
app/routers/projects.py

Projects router for the Antronaut private customer portal.

Each authenticated user belongs to a company (customer organization) and may
only access projects that belong to their own company. Auth is handled via
JWT bearer tokens; the actual verification/session lookup is stubbed out and
should be wired to the real auth service/database layer.
"""

from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import Annotated, Optional
from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, ConfigDict, Field

router = APIRouter(prefix="/api/projects", tags=["projects"])


# ---------------------------------------------------------------------------
# Auth / current-user stubs
# ---------------------------------------------------------------------------


class CurrentUser(BaseModel):
    """Minimal shape of the authenticated user derived from a JWT session."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    company_id: UUID
    email: str
    is_admin: bool = False


async def get_current_user() -> CurrentUser:
    """
    Resolve the current authenticated user from the JWT session cookie/header.

    TODO: Replace with real JWT verification (e.g. decode + validate token,
    then load the user + company_id from PostgreSQL).
    """
    # Stubbed user for scaffolding purposes only.
    return CurrentUser(
        id=uuid4(),
        company_id=uuid4(),
        email="demo@example.com",
        is_admin=False,
    )


CurrentUserDep = Annotated[CurrentUser, Depends(get_current_user)]


# ---------------------------------------------------------------------------
# Domain models
# ---------------------------------------------------------------------------


class ProjectStatus(str, Enum):
    active = "active"
    on_hold = "on_hold"
    completed = "completed"
    archived = "archived"


class ProjectCreate(BaseModel):
    """Payload for creating a new project, scoped to the caller's company."""

    name: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=2000)
    status: ProjectStatus = Field(default=ProjectStatus.active)


class ProjectUpdate(BaseModel):
    """Partial update payload for an existing project."""

    name: Optional[str] = Field(default=None, min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=2000)
    status: Optional[ProjectStatus] = None


class ProjectResponse(BaseModel):
    """Public representation of a project returned to clients."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    company_id: UUID
    name: str
    description: Optional[str] = None
    status: ProjectStatus
    file_count: int = Field(default=0, description="Number of files attached to the project.")
    created_at: datetime
    updated_at: datetime


class ProjectListResponse(BaseModel):
    """Paginated list of projects."""

    items: list[ProjectResponse]
    total: int
    page: int
    page_size: int


# ---------------------------------------------------------------------------
# Data access stub (replace with real PostgreSQL queries, e.g. via SQLAlchemy)
# ---------------------------------------------------------------------------


async def _fetch_projects_for_company(
    company_id: UUID,
    page: int,
    page_size: int,
    status_filter: Optional[ProjectStatus],
) -> tuple[list[ProjectResponse], int]:
    """
    TODO: Replace with a real query against PostgreSQL, e.g.:

        SELECT * FROM projects
        WHERE company_id = :company_id
          AND (:status IS NULL OR status = :status)
        ORDER BY created_at DESC
        LIMIT :limit OFFSET :offset
    """
    now = datetime.utcnow()
    demo_projects = [
        ProjectResponse(
            id=uuid4(),
            company_id=company_id,
            name="Website Redesign",
            description="Q3 marketing site refresh.",
            status=ProjectStatus.active,
            file_count=4,
            created_at=now,
            updated_at=now,
        ),
        ProjectResponse(
            id=uuid4(),
            company_id=company_id,
            name="Mobile App Onboarding",
            description="Improve first-run experience.",
            status=ProjectStatus.on_hold,
            file_count=1,
            created_at=now,
            updated_at=now,
        ),
    ]

    if status_filter is not None:
        demo_projects = [p for p in demo_projects if p.status == status_filter]

    total = len(demo_projects)
    start = (page - 1) * page_size
    end = start + page_size
    return demo_projects[start:end], total


async def _fetch_project_by_id(project_id: UUID, company_id: UUID) -> Optional[ProjectResponse]:
    """
    TODO: Replace with a real lookup scoped by both project_id and company_id
    so customers can never fetch another company's project by guessing IDs.
    """
    now = datetime.utcnow()
    return ProjectResponse(
        id=project_id,
        company_id=company_id,
        name="Website Redesign",
        description="Q3 marketing site refresh.",
        status=ProjectStatus.active,
        file_count=4,
        created_at=now,
        updated_at=now,
    )


async def _create_project(company_id: UUID, payload: ProjectCreate) -> ProjectResponse:
    """TODO: INSERT into projects table, returning the created row."""
    now = datetime.utcnow()
    return ProjectResponse(
        id=uuid4(),
        company_id=company_id,
        name=payload.name,
        description=payload.description,
        status=payload.status,
        file_count=0,
        created_at=now,
        updated_at=now,
    )


async def _update_project(
    project_id: UUID, company_id: UUID, payload: ProjectUpdate
) -> Optional[ProjectResponse]:
    """TODO: UPDATE the project row scoped to company_id; return None if not found."""
    existing = await _fetch_project_by_id(project_id, company_id)
    if existing is None:
        return None

    updated_data = existing.model_dump()
    for field, value in payload.model_dump(exclude_unset=True).items():
        updated_data[field] = value
    updated_data["updated_at"] = datetime.utcnow()
    return ProjectResponse(**updated_data)


async def _delete_project(project_id: UUID, company_id: UUID) -> bool:
    """TODO: DELETE (or soft-delete) the project row scoped to company_id."""
    existing = await _fetch_project_by_id(project_id, company_id)
    return existing is not None


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------


@router.get("", response_model=ProjectListResponse, status_code=status.HTTP_200_OK)
async def list_projects(
    current_user: CurrentUserDep,
    page: Annotated[int, Query(ge=1, description="1-indexed page number.")] = 1,
    page_size: Annotated[int, Query(ge=1, le=100, description="Items per page.")] = 20,
    project_status: Annotated[
        Optional[ProjectStatus], Query(alias="status", description="Optional status filter.")
    ] = None,
) -> ProjectListResponse:
    """List projects belonging to the current user's company, paginated."""
    items, total = await _fetch_projects_for_company(
        company_id=current_user.company_id,
        page=page,
        page_size=page_size,
        status_filter=project_status,
    )
    return ProjectListResponse(items=items, total=total, page=page, page_size=page_size)


@router.post("", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
async def create_project(
    payload: ProjectCreate,
    current_user: CurrentUserDep,
) -> ProjectResponse:
    """Create a new project scoped to the current user's company."""
    return await _create_project(company_id=current_user.company_id, payload=payload)


@router.get("/{project_id}", response_model=ProjectResponse, status_code=status.HTTP_200_OK)
async def get_project(
    project_id: UUID,
    current_user: CurrentUserDep,
) -> ProjectResponse:
    """Retrieve a single project, ensuring it belongs to the caller's company."""
    project = await _fetch_project_by_id(project_id, current_user.company_id)
    if project is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    return project


@router.patch("/{project_id}", response_model=ProjectResponse, status_code=status.HTTP_200_OK)
async def update_project(
    project_id: UUID,
    payload: ProjectUpdate,
    current_user: CurrentUserDep,
) -> ProjectResponse:
    """Partially update a project owned by the caller's company."""
    updated = await _update_project(project_id, current_user.company_id, payload)
    if updated is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    return updated


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_project(
    project_id: UUID,
    current_user: CurrentUserDep,
) -> None:
    """Delete a project owned by the caller's company."""
    deleted = await _delete_project(project_id, current_user.company_id)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")