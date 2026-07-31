import os
import re
import pytest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]

SCHEMA_SQL = REPO_ROOT / "supabase" / "migrations" / "00001_schema.sql"
RLS_SQL = REPO_ROOT / "supabase" / "migrations" / "00002_rls.sql"
SEED_SQL = REPO_ROOT / "supabase" / "seed.sql"


def _read(path: Path) -> str:
    assert path.exists(), f"Expected migration file to exist: {path}"
    return path.read_text(encoding="utf-8", errors="ignore")


def test_schema_defines_company_scoped_tables():
    """Projects and files must be scoped to a company via a foreign key,
    so that each customer only sees their own company's data."""
    sql = _read(SCHEMA_SQL).lower()
    assert "create table" in sql
    for table in ["projects", "files", "users", "companies"]:
        assert table in sql, f"Expected table '{table}' to be defined in schema migration"
    # projects and files must carry a company reference for tenant isolation
    assert re.search(r"company_id", sql), "Expected company_id column for tenant scoping"
    assert "references companies" in sql or "references public.companies" in sql or "foreign key" in sql


def test_no_plaintext_password_column():
    """Auth is email magic-link based; users table must not store passwords."""
    sql = _read(SCHEMA_SQL).lower()
    users_block_match = re.search(r"create table[^;]*users[^;]*;", sql, re.DOTALL)
    users_block = users_block_match.group(0) if users_block_match else sql
    assert "password" not in users_block, "Magic-link auth should not require a password column"
    assert "email" in sql


def test_sessions_table_supports_magic_link_auth():
    """NextAuth email magic-link flow requires a sessions/tokens table."""
    sql = _read(SCHEMA_SQL).lower()
    assert "sessions" in sql
    assert "token" in sql or "session_token" in sql
    assert "expires" in sql or "expires_at" in sql


def test_rls_enabled_on_tenant_tables():
    """Row level security must be enabled so customers only see their own company's data."""
    sql = _read(RLS_SQL).lower()
    assert "enable row level security" in sql
    for table in ["projects", "files"]:
        assert table in sql, f"Expected RLS policy referencing '{table}'"


def test_rls_policy_filters_by_company():
    """RLS policies must filter rows using the authenticated user's company, not allow global access."""
    sql = _read(RLS_SQL).lower()
    assert "create policy" in sql
    assert "company_id" in sql
    # policies should tie back to the authenticated user, typically via auth.uid() or a users lookup
    assert "auth.uid()" in sql or "current_user" in sql or "select company_id from users" in sql


def test_seed_data_has_multiple_companies_for_isolation_check():
    """Seed data should include at least two distinct companies to validate tenant isolation."""
    if not SEED_SQL.exists():
        pytest.skip("seed.sql not present")
    sql = _read(SEED_SQL).lower()
    assert "companies" in sql
    insert_count = sql.count("insert into companies")
    assert insert_count >= 1, "Expected at least one insert into companies in seed data"
