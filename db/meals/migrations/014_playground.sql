-- Dev Playground: per-user challenge progress and coach threads.
-- Keyed by tools login email so any APP_USERS / SUPER_ADMIN_USERS account can use it.

CREATE TABLE IF NOT EXISTS public.playground_progress (
  user_email text NOT NULL,
  challenge_id text NOT NULL,
  status text NOT NULL DEFAULT 'started'
    CHECK (status IN ('started', 'attempted', 'solved')),
  code text NOT NULL DEFAULT '',
  last_result jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_email, challenge_id)
);

CREATE INDEX IF NOT EXISTS playground_progress_user_idx
  ON public.playground_progress (user_email, updated_at DESC);

COMMENT ON TABLE public.playground_progress IS
  'Per-user playground challenge drafts, status, and last test result.';

CREATE TABLE IF NOT EXISTS public.playground_coach_threads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email text NOT NULL,
  challenge_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS playground_coach_threads_user_challenge_uidx
  ON public.playground_coach_threads (user_email, (COALESCE(challenge_id, '')));

COMMENT ON TABLE public.playground_coach_threads IS
  'Coach conversations. challenge_id NULL is the general office-hours thread.';

CREATE TABLE IF NOT EXISTS public.playground_coach_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id uuid NOT NULL REFERENCES public.playground_coach_threads (id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS playground_coach_messages_thread_idx
  ON public.playground_coach_messages (thread_id, created_at);

COMMENT ON TABLE public.playground_coach_messages IS
  'Messages in a playground coach thread.';
