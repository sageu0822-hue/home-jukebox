-- Run once in Supabase SQL Editor. All data is accessed through the authenticated server API.
CREATE TABLE IF NOT EXISTS public.jukebox_state (id text PRIMARY KEY, body jsonb NOT NULL);
ALTER TABLE public.jukebox_state ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.jukebox_state FROM anon, authenticated;
-- No browser policy: even members cannot query this table directly.
