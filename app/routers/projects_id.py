"""
Router for single-project resource operations.

Route: /api/projects/:id
Provides retrieval, update, and deletion of a project scoped to the
authenticated user's company. Customers may only access projects that
belong to their own company (multi-tenant isolation).
"""

from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, ConfigDict, Field

router = APIRouter(prefix="/api/projects", tags=["projects"])


# ---------------------------------------------------------------------------
# Auth / tenancy models & dependencies
# ---------------------------------------------------------------------------

class CurrentUser(BaseModel):
    """Represents the authenticated user extracted from a JWT session."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: str
    company_id: UUID
    is_admin: bool = False


async def get_current_user() -> CurrentUser:
    """Resolve the current authenticated user from the JWT session cookie/header.

    TODO: Replace with real JWT verification (e.g. decode + validate signature,
    expiry, and look up the user/company in PostgreSQL).
    """
    # Stub implementation for scaffolding purposes only.
    return CurrentUser(
        id=UUID("00000000-0000-0000-0000-000000000001"),
        email="customer@example.com",
        company_id=UUID("00000000-0000-0000-0000-0000000000aa"),
        is_admin=False,
    )


CurrentUserDep = Annotated[CurrentUser, Depends(get_current_user)]


# ---------------------------------------------------------------------------
# Domain models
# ---------------------------------------------------------------------------

class ProjectStatus(str, Enum):
    ACTIVE = "active"
    ON_HOLD = "on_hold"
    COMPLETED = "completed"
    ARCHIVED = "archived"


class ProjectResponse(BaseModel):
    """Public representation of a project."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    company_id: UUID
    name: str
    description: str | None = None
    status: ProjectStatus
    created_at: datetime
    updated_at: datetime


class ProjectUpdateRequest(BaseModel):
    """Fields allowed to be updated on a project."""

    name: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=2000)
    status: ProjectStatus | None = None


# ---------------------------------------------------------------------------
# Data access (stubbed)
# ---------------------------------------------------------------------------

async def _fetch_project(project_id: UUID) -> ProjectResponse | None:
    """Fetch a project by id from the database.

    TODO: Replace with real PostgreSQL query, e.g. via asyncpg/SQLAlchemy:
        SELECT id, company_id, name, description, status, created_at, updated_at
        FROM projects WHERE id = $1
    """
    # Stub data for scaffolding purposes only.
    if project_id == UUID("00000000-0000-0000-0000-000000000123"):
        now = datetime.utcnow()
        return ProjectResponse(
            id=project_id,
            company_id=UUID("00000000-0000-0000-0000-0000000000aa"),
            name="Website Redesign",
            description="Full redesign of the customer-facing site.",
            status=ProjectStatus.ACTIVE,
            created_at=now,
            updated_at=now,
        )
    return None


async def _update_project(
    project_id: UUID, updates: ProjectUpdateRequest
) -> ProjectResponse | None:
    """Apply updates to a project and return the updated record.

    TODO: Replace with real UPDATE ... RETURNING query, updating only
    fields provided (use `updates.model_dump(exclude_unset=True)`).
    """
    existing = await _fetch_project(project_id)
    if existing is None:
        return None

    data = existing.model_dump()
    for field, value in updates.model_dump(exclude_unset=True).items():
        data[field] = value
    data["updated_at"] = datetime.utcnow()
    return ProjectResponse(**data)


async def _delete_project(project_id: UUID) -> bool:
    """Delete a project by id.

    TODO: Replace with real DELETE query. Return True if a row was removed.
    """
    existing = await _fetch_project(project_id)
    return existing is not None


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

def _authorize_company_access(project: ProjectResponse, user: CurrentUser) -> None:
    """Raise 404 if the project does not belong to the user's company.

    A 404 (rather than 403) is used to avoid leaking the existence of
    projects belonging to other companies.
    """
    if not user.is_admin and project.company_id != user.company_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Project not found"
        )


@router.get("/{id}", response_model=ProjectResponse, status_code=status.HTTP_200_OK)
async def get_project(id: UUID, current_user: CurrentUserDep) -> ProjectResponse:
    """Retrieve a single project by id, scoped to the caller's company."""
    project = await _fetch_project(id)
    if project is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Project not found"
        )

    _authorize_company_access(project, current_user)
    return project


@router.patch("/{id}", response_model=ProjectResponse, status_code=status.HTTP_200_OK)
async def update_project(
    id: UUID, payload: ProjectUpdateRequest, current_user: CurrentUserDep
) -> ProjectResponse:
    """Partially update a project's editable fields, scoped to the caller's company."""
    project = await _fetch_project(id)
    if project is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Project not found"
        )

    _authorize_company_access(project, current_user)

    updated = await _update_project(id, payload)
    if updated is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Project not found"
        )
    return updated


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_project(id: UUID, current_user: CurrentUserDep) -> None:
    """Delete a project, scoped to the caller's company."""
    project = await _fetch_project(id)
    if project is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Project not found"
        )

    _authorize_company_access(project, current_user)

    deleted = await _delete_project(id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Project not found"
        )
    return None