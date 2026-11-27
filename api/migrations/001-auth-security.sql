BEGIN;

CREATE TABLE IF NOT EXISTS public.auth_sessions (
  token_hash text PRIMARY KEY,
  user_id integer NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);

CREATE INDEX IF NOT EXISTS auth_sessions_expires_at_idx ON public.auth_sessions (expires_at);

CREATE TABLE IF NOT EXISTS public.auth_attempts (
  bucket text PRIMARY KEY,
  attempts integer NOT NULL,
  expires_at timestamptz NOT NULL
);

CREATE INDEX IF NOT EXISTS auth_attempts_expires_at_idx ON public.auth_attempts (expires_at);

COMMIT;
