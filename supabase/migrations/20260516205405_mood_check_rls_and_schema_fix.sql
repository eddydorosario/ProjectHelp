/*
  # Fix mood_check_results: align schema + harden RLS

  ## Problem
  1. The table was created with columns (session_id, mood_score, mood_label, notes)
     but the application inserts a single `mood` slug column — mismatch causes silent failure.
  2. Both existing INSERT policies use WITH CHECK (true) — overly permissive.

  ## Changes
  ### Schema
  - Add `mood` column (text, not null) to match what the app inserts
  - Existing extra columns are left in place (non-destructive)

  ### RLS
  - Drop both overly-permissive INSERT policies
  - Add one validated INSERT policy:
    - Targets both anon and authenticated roles
    - WITH CHECK validates mood is a known slug (non-empty, bounded set)
  - SELECT / UPDATE / DELETE remain blocked by default-deny (no policies = no access)

  ## Security model
  Any visitor (anon) can submit a mood check-in if and only if the mood slug
  is one of the 8 recognised values. No identity is stored. No reads allowed.
*/

-- ── 1. Add the missing mood column ───────────────────────────────────────────
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'mood_check_results' AND column_name = 'mood'
  ) THEN
    ALTER TABLE mood_check_results ADD COLUMN mood text;
  END IF;
END $$;

-- ── 2. Drop the two existing permissive INSERT policies ───────────────────────
DROP POLICY IF EXISTS "Anyone can submit a mood check" ON mood_check_results;
DROP POLICY IF EXISTS "Anyone can insert a mood result" ON mood_check_results;

-- ── 3. Single validated INSERT-only policy ────────────────────────────────────
-- WITH CHECK validates the mood value before accepting the row.
-- No SELECT/UPDATE/DELETE policies exist — RLS default-deny blocks all reads/writes
-- that don't match an explicit ALLOW policy.
CREATE POLICY "Anonymous mood check-in insert"
  ON mood_check_results
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    mood IS NOT NULL
    AND mood IN (
      'overwhelmed',
      'tired',
      'alone',
      'lost',
      'stressed',
      'hopeful',
      'motivated',
      'calm'
    )
  );
