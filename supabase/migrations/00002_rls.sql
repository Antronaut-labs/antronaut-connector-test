ALTER TABLE public."companies" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "antronaut_owner_all_companies" ON public."companies";
CREATE POLICY "antronaut_owner_all_companies" ON public."companies" FOR ALL TO authenticated
  USING (auth.uid() = "user_id")
  WITH CHECK (auth.uid() = "user_id");

ALTER TABLE public."users" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "antronaut_owner_all_users" ON public."users";
CREATE POLICY "antronaut_owner_all_users" ON public."users" FOR ALL TO authenticated
  USING (auth.uid() = "user_id")
  WITH CHECK (auth.uid() = "user_id");

ALTER TABLE public."projects" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "antronaut_owner_all_projects" ON public."projects";
CREATE POLICY "antronaut_owner_all_projects" ON public."projects" FOR ALL TO authenticated
  USING (auth.uid() = "user_id")
  WITH CHECK (auth.uid() = "user_id");

ALTER TABLE public."files" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "antronaut_owner_all_files" ON public."files";
CREATE POLICY "antronaut_owner_all_files" ON public."files" FOR ALL TO authenticated
  USING (auth.uid() = "user_id")
  WITH CHECK (auth.uid() = "user_id");

ALTER TABLE public."sessions" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "antronaut_owner_all_sessions" ON public."sessions";
CREATE POLICY "antronaut_owner_all_sessions" ON public."sessions" FOR ALL TO authenticated
  USING (auth.uid() = "user_id")
  WITH CHECK (auth.uid() = "user_id");