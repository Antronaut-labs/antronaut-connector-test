CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS public."users" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL,
  "name" text,
  "email" text,
  "role" text,
  "avatar_url" text,
  "email_verified_at" timestamptz,
  "last_login_at" timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public."companies" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL,
  "name" text,
  "slug" text,
  "logo_url" text,
  "address" text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public."company_members" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "company_id" uuid NOT NULL REFERENCES public."companies"(id) ON DELETE CASCADE,
  "user_id" uuid NOT NULL,
  "role" text NOT NULL DEFAULT 'member',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE("company_id", "user_id")
);

CREATE TABLE IF NOT EXISTS public."projects" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL,
  "company_id" uuid NOT NULL REFERENCES public."companies"(id) ON DELETE CASCADE,
  "name" text,
  "description" text,
  "status" text,
  "start_date" date,
  "end_date" date,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public."files" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL,
  "company_id" uuid NOT NULL REFERENCES public."companies"(id) ON DELETE CASCADE,
  "project_id" uuid REFERENCES public."projects"(id) ON DELETE CASCADE,
  "file_name" text,
  "file_url" text,
  "file_type" text,
  "file_size" integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public."sessions" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL,
  "session_token_hash" text NOT NULL,
  "expires_at" timestamptz,
  "user_agent" text,
  "ip_address" text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable Row Level Security on every table (OWASP A01 mitigation)
ALTER TABLE public."users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."companies" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."company_members" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."projects" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."files" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."sessions" ENABLE ROW LEVEL SECURITY;

-- users: a user can only see/update their own profile row
CREATE POLICY "users_select_own" ON public."users"
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "users_update_own" ON public."users"
  FOR UPDATE USING (auth.uid() = user_id);

-- companies: visible to members of that company
CREATE POLICY "companies_select_member" ON public."companies"
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public."company_members" cm
      WHERE cm.company_id = companies.id AND cm.user_id = auth.uid()
    )
  );

-- company_members: a user can see membership rows for companies they belong to
CREATE POLICY "company_members_select_own" ON public."company_members"
  FOR SELECT USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public."company_members" cm2
      WHERE cm2.company_id = company_members.company_id AND cm2.user_id = auth.uid()
    )
  );

-- projects: scoped to company membership
CREATE POLICY "projects_select_company" ON public."projects"
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public."company_members" cm
      WHERE cm.company_id = projects.company_id AND cm.user_id = auth.uid()
    )
  );
CREATE POLICY "projects_insert_company" ON public."projects"
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public."company_members" cm
      WHERE cm.company_id = projects.company_id AND cm.user_id = auth.uid()
    )
  );
CREATE POLICY "projects_update_company" ON public."projects"
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public."company_members" cm
      WHERE cm.company_id = projects.company_id AND cm.user_id = auth.uid()
    )
  );
CREATE POLICY "projects_delete_company" ON public."projects"
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public."company_members" cm
      WHERE cm.company_id = projects.company_id AND cm.user_id = auth.uid()
    )
  );

-- files: scoped to company membership
CREATE POLICY "files_select_company" ON public."files"
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public."company_members" cm
      WHERE cm.company_id = files.company_id AND cm.user_id = auth.uid()
    )
  );
CREATE POLICY "files_insert_company" ON public."files"
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public."company_members" cm
      WHERE cm.company_id = files.company_id AND cm.user_id = auth.uid()
    )
  );
CREATE POLICY "files_delete_company" ON public."files"
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public."company_members" cm
      WHERE cm.company_id = files.company_id AND cm.user_id = auth.uid()
    )
  );

-- sessions: only visible/manageable by the owning user; never exposed via client anon key in practice
CREATE POLICY "sessions_select_own" ON public."sessions"
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "sessions_delete_own" ON public."sessions"
  FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_projects_company_id ON public."projects"(company_id);
CREATE INDEX IF NOT EXISTS idx_files_company_id ON public."files"(company_id);
CREATE INDEX IF NOT EXISTS idx_company_members_user_id ON public."company_members"(user_id);
CREATE INDEX IF NOT EXISTS idx_company_members_company_id ON public."company_members"(company_id);
