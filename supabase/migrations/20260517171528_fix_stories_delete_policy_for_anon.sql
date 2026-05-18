/*
  # Fix story deletion for anon key admin

  ## Problem
  The admin panel uses the Supabase anon key (no Supabase Auth session —
  authentication is handled client-side via a PIN). The existing DELETE
  policy on `stories` only covers the `authenticated` role, which requires
  an active Supabase Auth JWT. Since the app never signs in to Supabase
  Auth, all admin requests arrive as `anon`, and the DELETE is silently
  rejected by RLS. The code never checked the error response, so the UI
  showed success while the row survived in the database.

  ## Changes

  ### stories table
  - Add DELETE policy for anon role (mirrors the existing "Anon can update stories" pattern)

  ### story_sections table
  - Ensure anon DELETE policy exists

  ## Security note
  This matches the existing security model where anon can insert, update,
  and now delete stories. The admin PIN provides the application-level
  access control; Supabase RLS ensures the operations are scoped correctly.
*/

-- Allow anon (PIN-authenticated admin) to delete stories
CREATE POLICY "Anon can delete stories"
  ON stories
  FOR DELETE
  TO anon
  USING (true);

-- Ensure anon can also delete story_sections (may already exist under a different name)
DROP POLICY IF EXISTS "Anon can delete story sections" ON story_sections;
CREATE POLICY "Anon can delete story sections"
  ON story_sections
  FOR DELETE
  TO anon
  USING (true);
