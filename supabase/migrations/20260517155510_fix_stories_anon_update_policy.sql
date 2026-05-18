/*
  # Fix stories UPDATE policy for anon admin access

  ## Problem
  The existing UPDATE policy on `stories` only allows `authenticated` role.
  The admin panel uses the anon Supabase key (no auth), so all `.update()`
  calls silently affect 0 rows — published state never persists.

  ## Changes
  - Add UPDATE policy for `anon` role on `stories` table
  - Add UPDATE policy for `anon` role on `story_sections` table
    (the anon DELETE/INSERT already exist; UPDATE was missing)

  ## Security note
  This app uses a PIN-gated admin panel without Supabase Auth.
  The anon key policies mirror the existing anon INSERT/DELETE policies.
*/

-- Allow anon (admin panel) to update stories
CREATE POLICY "Anon can update stories"
  ON stories
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

-- Allow anon (admin panel) to update story_sections
-- (INSERT and DELETE already existed for anon)
CREATE POLICY "Anon can update story sections"
  ON story_sections
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);
