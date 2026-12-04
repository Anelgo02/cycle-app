-- Migration for diary_entries table
-- Created: 2026-12-03

-- Ensure pgcrypto extension is available (already created in foundation)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Create diary_entries table with owner-only access
CREATE TABLE IF NOT EXISTS public.diary_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  entry_date date NOT NULL,
  mood text,
  symptoms text[] NOT NULL DEFAULT '{}',
  content text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Trigger to keep updated_at in sync
CREATE TRIGGER trg_diary_entries_updated_at
BEFORE UPDATE ON public.diary_entries
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Enable row level security and enforce strict owner-only policies
ALTER TABLE public.diary_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diary_entries FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "diary_entries_select_own" ON public.diary_entries;
CREATE POLICY "diary_entries_select_own"
  ON public.diary_entries
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "diary_entries_insert_own" ON public.diary_entries;
CREATE POLICY "diary_entries_insert_own"
  ON public.diary_entries
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "diary_entries_update_own" ON public.diary_entries;
CREATE POLICY "diary_entries_update_own"
  ON public.diary_entries
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "diary_entries_delete_own" ON public.diary_entries;
CREATE POLICY "diary_entries_delete_own"
  ON public.diary_entries
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Add new columns to cycle_logs
ALTER TABLE public.cycle_logs ADD COLUMN IF NOT EXISTS flow_intensity text, ADD COLUMN IF NOT EXISTS notes text not null default '';
