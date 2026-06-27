-- ============================================================
-- Sprint 2B.3 — Events & Gallery RLS Activation
--
-- Enables RLS on events, gallery_albums, gallery_media.
-- All required policies already exist (dormant). This migration:
--   1. Drops duplicate policies on gallery_albums (harmless but clean).
--   2. Adds temporary anon read/write policies for PIN admin compatibility.
--   3. Enables RLS on all three tables.
--   4. Fixes pre-existing anon SELECT gap on event_registrations
--      (public pages need to count registrations for spot availability).
--
-- ZERO behavioral change for public visitors (published=true filter preserved).
-- Temporary anon admin policies removed in Sprint 3 after full auth migration.
-- ============================================================

-- ── 1. Clean up duplicate policies on gallery_albums ────────────

DROP POLICY IF EXISTS "authenticated users can insert gallery albums" ON gallery_albums;
DROP POLICY IF EXISTS "auth insert gallery albums"                   ON gallery_albums;
DROP POLICY IF EXISTS "auth read gallery albums"                     ON gallery_albums;
DROP POLICY IF EXISTS "authenticated users can view gallery albums"  ON gallery_albums;
DROP POLICY IF EXISTS "authenticated users can update gallery albums" ON gallery_albums;

-- ── 2. Add missing anon SELECT on event_registrations ────────────
-- Public pages (EventsPreview, EventDetailClient) read confirmed
-- registration counts as anon to show remaining spots. The existing
-- INSERT policy already allows anon; SELECT was missing.

DROP POLICY IF EXISTS "Anon can count event registrations" ON event_registrations;
CREATE POLICY "Anon can count event registrations"
  ON event_registrations FOR SELECT
  TO anon
  USING (status = 'confirmed');

-- ── 3. Temporary anon policies — events ─────────────────────────
-- Required while /admin/events is still PIN-only (anon Supabase role).
-- Removed in Sprint 3 after admin migrates to Supabase Auth.

DROP POLICY IF EXISTS "Anon PIN admin can read all events" ON events;
CREATE POLICY "Anon PIN admin can read all events"
  ON events FOR SELECT
  TO anon
  USING (true);

DROP POLICY IF EXISTS "Anon PIN admin can insert events" ON events;
CREATE POLICY "Anon PIN admin can insert events"
  ON events FOR INSERT
  TO anon
  WITH CHECK (true);

DROP POLICY IF EXISTS "Anon PIN admin can update events" ON events;
CREATE POLICY "Anon PIN admin can update events"
  ON events FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Anon PIN admin can delete events" ON events;
CREATE POLICY "Anon PIN admin can delete events"
  ON events FOR DELETE
  TO anon
  USING (true);

-- ── 4. Temporary anon policies — gallery_albums ─────────────────
-- Required while /admin/galerijen is still PIN-only.

DROP POLICY IF EXISTS "Anon PIN admin can read all albums" ON gallery_albums;
CREATE POLICY "Anon PIN admin can read all albums"
  ON gallery_albums FOR SELECT
  TO anon
  USING (true);

DROP POLICY IF EXISTS "Anon PIN admin can insert albums" ON gallery_albums;
CREATE POLICY "Anon PIN admin can insert albums"
  ON gallery_albums FOR INSERT
  TO anon
  WITH CHECK (true);

DROP POLICY IF EXISTS "Anon PIN admin can update albums" ON gallery_albums;
CREATE POLICY "Anon PIN admin can update albums"
  ON gallery_albums FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Anon PIN admin can delete albums" ON gallery_albums;
CREATE POLICY "Anon PIN admin can delete albums"
  ON gallery_albums FOR DELETE
  TO anon
  USING (true);

-- ── 5. Temporary anon policies — gallery_media ──────────────────

DROP POLICY IF EXISTS "Anon PIN admin can read all media" ON gallery_media;
CREATE POLICY "Anon PIN admin can read all media"
  ON gallery_media FOR SELECT
  TO anon
  USING (true);

DROP POLICY IF EXISTS "Anon PIN admin can insert media" ON gallery_media;
CREATE POLICY "Anon PIN admin can insert media"
  ON gallery_media FOR INSERT
  TO anon
  WITH CHECK (true);

DROP POLICY IF EXISTS "Anon PIN admin can update media" ON gallery_media;
CREATE POLICY "Anon PIN admin can update media"
  ON gallery_media FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Anon PIN admin can delete media" ON gallery_media;
CREATE POLICY "Anon PIN admin can delete media"
  ON gallery_media FOR DELETE
  TO anon
  USING (true);

-- ── 6. Enable RLS ───────────────────────────────────────────────
-- Policies are in place before enabling. Safe to flip the switch.

ALTER TABLE events          ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_albums  ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_media   ENABLE ROW LEVEL SECURITY;
