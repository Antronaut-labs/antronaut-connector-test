ALTER TABLE public."companies" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "antronaut_owner_all_companies" ON public."companies";
CREATE POLICY "antronaut_owner_all_companies" ON public."companies" FOR ALL TO authenticated
  USING (auth.uid() = "user_id")
  WITH CHECK (auth.uid() = "user_id");

ALTER TABLE public."users" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "antronaut_owner_all_users" ON public."users";
DROP POLICY IF EXISTS "antronaut_select_own_user" ON public."users";
DROP POLICY IF EXISTS "antronaut_insert_own_user" ON public."users";
DROP POLICY IF EXISTS "antronaut_update_own_user" ON public."users";

CREATE POLICY "antronaut_select_own_user" ON public."users" FOR SELECT TO authenticated
  USING (auth.uid() = "user_id");

CREATE POLICY "antronaut_insert_own_user" ON public."users" FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = "user_id");

CREATE POLICY "antronaut_update_own_user" ON public."users" FOR UPDATE TO authenticated
  USING (auth.uid() = "user_id")
  WITH CHECK (auth.uid() = "user_id");

-- Prevent self-service privilege escalation: only service_role may change role/status.
CREATE OR REPLACE FUNCTION public.prevent_role_self_escalation()
RETURNS trigger AS $$
BEGIN
  IF (NEW.role IS DISTINCT FROM OLD.role OR NEW.status IS DISTINCT FROM OLD.status)
     AND auth.role() <> 'service_role' THEN
    RAISE EXCEPTION 'Not authorized to change role or status';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_prevent_role_escalation ON public."users";
CREATE TRIGGER trg_prevent_role_escalation
  BEFORE UPDATE ON public."users"
  FOR EACH ROW EXECUTE FUNCTION public.prevent_role_self_escalation();

REVOKE SELECT (password_hash) ON public."users" FROM authenticated;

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

-- Sessions must be created/read/updated by trusted server (service_role) context only.
-- Authenticated clients may only delete their own session rows (i.e. logout).
ALTER TABLE public."sessions" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "antronaut_owner_all_sessions" ON public."sessions";
DROP POLICY IF EXISTS "antronaut_delete_own_session" ON public."sessions";

CREATE POLICY "antronaut_delete_own_session" ON public."sessions" FOR DELETE TO authenticated
  USING (auth.uid() = "user_id");

REVOKE SELECT (token, ip_address, user_agent) ON public."sessions" FROM authenticated;
