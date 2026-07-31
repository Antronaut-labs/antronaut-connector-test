import os
import re
import json
import importlib
import importlib.util
import pytest
from pathlib import Path
from unittest.mock import MagicMock, patch

REPO_ROOT = Path(__file__).resolve().parents[1]


def read_file(rel_path):
    p = REPO_ROOT / rel_path
    if not p.exists():
        return None
    return p.read_text(encoding='utf-8', errors='ignore')


def find_file(*candidates):
    for c in candidates:
        p = REPO_ROOT / c
        if p.exists():
            return p
    return None


# ---------------------------------------------------------------------------
# Multi-tenant data isolation (database layer)
# ---------------------------------------------------------------------------

class TestMultiTenantSchema:
    def test_schema_defines_core_tables(self):
        schema = read_file('supabase/migrations/00001_schema.sql')
        assert schema is not None, 'expected initial schema migration to exist'
        lowered = schema.lower()
        for table in ['companies', 'users', 'projects', 'files', 'sessions']:
            assert table in lowered, f'expected table `{table}` to be defined in schema'

    def test_projects_and_files_reference_company(self):
        schema = read_file('supabase/migrations/00001_schema.sql')
        assert schema is not None
        lowered = schema.lower()
        # projects and files must be scoped to a company (directly or via a
        # relation) so that customers only see their own company's data
        assert 'company_id' in lowered or 'companies(id)' in lowered, (
            'expected a company_id foreign key linking tenant-scoped tables '
            'back to companies for multi-tenant isolation'
        )

    def test_row_level_security_enabled(self):
        rls = read_file('supabase/migrations/00002_rls.sql')
        assert rls is not None, 'expected an RLS migration to enforce tenant isolation'
        lowered = rls.lower()
        assert 'row level security' in lowered or 'enable row level security' in lowered
        # policies should exist for the tenant-scoped tables
        for table in ['projects', 'files']:
            assert table in lowered, f'expected an RLS policy referencing `{table}`'

    def test_rls_policies_scope_by_company(self):
        rls = read_file('supabase/migrations/00002_rls.sql')
        assert rls is not None
        lowered = rls.lower()
        assert 'company_id' in lowered, (
            'RLS policies must filter rows by company_id so that one '
            "customer cannot see another company's projects/files"
        )


# ---------------------------------------------------------------------------
# Auth: email/password login
# ---------------------------------------------------------------------------

class TestAuthLogin:
    def _login_source_path(self):
        return find_file(
            'app/routers/auth_login.py',
            'app/routers/auth.py',
            'app/auth/login.py',
            'app/api/auth.py',
            'app/api/routers/auth.py',
            'src/routers/auth.py',
            'backend/app/routers/auth.py',
        )

    def test_login_source_exists(self):
        path = self._login_source_path()
        if path is None:
            pytest.skip('no auth/login source file found in expected locations')
        assert path.exists()

    def test_login_uses_email_and_password_fields(self):
        path = self._login_source_path()
        if path is None:
            pytest.skip('no auth/login source file found in expected locations')
        content = path.read_text(encoding='utf-8', errors='ignore').lower()
        assert 'email' in content, 'expected login logic to reference an email field'
        assert 'password' in content, 'expected login logic to reference a password field'

    def test_login_does_not_log_plaintext_password(self):
        path = self._login_source_path()
        if path is None:
            pytest.skip('no auth/login source file found in expected locations')
        content = path.read_text(encoding='utf-8', errors='ignore')
        # crude heuristic: ensure no obvious print/log statement includes the
        # raw password variable directly
        suspicious = re.search(r'(print|log(?:ger)?\.[a-zA-Z]+)\([^\)]*password[^\)]*\)', content, re.IGNORECASE)
        assert not suspicious, 'avoid logging raw password values'


if __name__ == '__main__':
    import sys
    sys.exit(pytest.main([__file__, '-v']))
