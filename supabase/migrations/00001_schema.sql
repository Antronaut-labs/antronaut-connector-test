CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS public."companies" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL,
  "name" text,
  "slug" text,
  "address" text,
  "phone" text,
  "website" text,
  "logo_url" text,
  "status" text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public."users" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL,
  "email" text,
  "password_hash" text,
  "full_name" text,
  "role" text,
  "avatar_url" text,
  "status" text,
  "last_login_at" timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public."projects" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL,
  "name" text,
  "description" text,
  "status" text,
  "start_date" date,
  "due_date" date,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public."files" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL,
  "file_name" text,
  "file_url" text,
  "file_type" text,
  "file_size" bigint,
  "description" text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public."sessions" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL,
  "token" text,
  "expires_at" timestamptz,
  "ip_address" text,
  "user_agent" text,
  created_at timestamptz NOT NULL DEFAULT now()
);