-- ============================================================
-- Sprint 2B.1 — Emergency Security Patch
-- Removes dangerous anonymous write/read policies.
-- No tables altered, no RLS toggled, no columns changed.
-- Public read behavior for published content is preserved.
-- ============================================================

-- ─── STORIES ─────────────────────────────────────────────────────────────────
-- Remove: anon INSERT (anyone can create stories)
DROP POLICY IF EXISTS "Anyone can insert stories" ON stories;

-- Remove: anon UPDATE (anyone can edit any story, including unpublished)
DROP POLICY IF EXISTS "Anon can update stories" ON stories;

-- Remove: anon DELETE (anyone can delete any story)
DROP POLICY IF EXISTS "Anon can delete stories" ON stories;

-- Remove: anon SELECT all stories (exposes unpublished drafts)
-- "Public can read published stories" (public role, published=true) is kept and
-- covers the public site. This open-all SELECT is a duplicate that bypasses it.
DROP POLICY IF EXISTS "Anyone can view stories" ON stories;

-- Add: authenticated INSERT (admin story management)
-- "Authenticated users can insert stories" already exists — no-op if present.
-- Add: authenticated UPDATE (already exists as "Authenticated users can update stories")
-- Add: authenticated DELETE (already exists as "Authenticated users can delete stories")
-- Nothing to add: the three authenticated policies are already correct.

-- ─── STORY_SECTIONS ───────────────────────────────────────────────────────────
-- Remove: anon INSERT
DROP POLICY IF EXISTS "Anyone can insert story sections" ON story_sections;

-- Remove: anon UPDATE (two duplicate names)
DROP POLICY IF EXISTS "Anon can update story sections" ON story_sections;
DROP POLICY IF EXISTS "Anyone can update story sections" ON story_sections;

-- Remove: anon DELETE (two duplicate names)
DROP POLICY IF EXISTS "Anon can delete story sections" ON story_sections;
DROP POLICY IF EXISTS "Anyone can delete story sections" ON story_sections;

-- Remove: anon SELECT all sections (exposes sections of unpublished stories)
-- "Anyone can read sections of published stories" (public role, EXISTS join) is kept.
DROP POLICY IF EXISTS "Anyone can read story sections" ON story_sections;

-- Add: authenticated can manage story sections (INSERT / UPDATE / DELETE)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'story_sections'
      AND policyname = 'Authenticated users can insert story sections'
  ) THEN
    CREATE POLICY "Authenticated users can insert story sections" ON story_sections
      FOR INSERT TO authenticated WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'story_sections'
      AND policyname = 'Authenticated users can update story sections'
  ) THEN
    CREATE POLICY "Authenticated users can update story sections" ON story_sections
      FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'story_sections'
      AND policyname = 'Authenticated users can delete story sections'
  ) THEN
    CREATE POLICY "Authenticated users can delete story sections" ON story_sections
      FOR DELETE TO authenticated USING (true);
  END IF;
END $$;

-- ─── WORKSHOPS ────────────────────────────────────────────────────────────────
-- Remove: anon INSERT
DROP POLICY IF EXISTS "Anon can insert workshops" ON workshops;

-- Remove: anon UPDATE
DROP POLICY IF EXISTS "Anon can update workshops" ON workshops;

-- Remove: anon DELETE
DROP POLICY IF EXISTS "Anon can delete workshops" ON workshops;

-- Remove duplicate SELECT (both have identical published=true filter; keep one)
DROP POLICY IF EXISTS "Anyone can read published workshops" ON workshops;
-- "Public can read published workshops" is kept.

-- Add: authenticated can manage workshops
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'workshops'
      AND policyname = 'Authenticated users can insert workshops'
  ) THEN
    CREATE POLICY "Authenticated users can insert workshops" ON workshops
      FOR INSERT TO authenticated WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'workshops'
      AND policyname = 'Authenticated users can update workshops'
  ) THEN
    CREATE POLICY "Authenticated users can update workshops" ON workshops
      FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'workshops'
      AND policyname = 'Authenticated users can delete workshops'
  ) THEN
    CREATE POLICY "Authenticated users can delete workshops" ON workshops
      FOR DELETE TO authenticated USING (true);
  END IF;
END $$;

-- ─── HELP WALL POSTS ─────────────────────────────────────────────────────────
-- Remove: TEMP debug bypass (ALL on anon+authenticated, using true)
DROP POLICY IF EXISTS "TEMP allow all help wall posts" ON help_wall_posts;
-- Production policies kept:
--   "Allow authenticated manage help wall posts"  (authenticated ALL)
--   "Allow public pending help wall insert"        (anon+auth INSERT, status='pending')
--   "Allow public read approved help wall posts"   (anon+auth SELECT, status='approved')
--   "delete_help_wall_posts"                       (authenticated DELETE)
--   "insert_help_wall_posts"                       (anon+auth INSERT, status='pending')
--   "select_approved_help_wall_posts"              (anon+auth SELECT, status='approved')
--   "update_help_wall_posts"                       (authenticated UPDATE)

-- ─── HELP WALL LIKES ─────────────────────────────────────────────────────────
-- Remove: TEMP debug bypass (ALL on anon+authenticated, using true)
DROP POLICY IF EXISTS "TEMP allow all help wall likes" ON help_wall_likes;
-- Production policies kept:
--   "Allow authenticated manage help wall likes"   (authenticated ALL)
--   "Allow public insert help wall likes"          (anon+auth INSERT)
--   "Allow public read help wall likes"            (anon+auth SELECT)
--   "delete_help_wall_likes"                       (anon+auth DELETE — intentional for unliking)
--   "insert_help_wall_likes"                       (anon+auth INSERT)
--   "select_help_wall_likes"                       (anon+auth SELECT)

-- ─── WORKSHOP REQUESTS ────────────────────────────────────────────────────────
-- Remove: anon SELECT (exposes names, emails, phone numbers of all schools)
DROP POLICY IF EXISTS "Anon can read workshop requests" ON workshop_requests;

-- Remove: anon UPDATE (lets anyone change request status)
DROP POLICY IF EXISTS "Anon can update workshop request status" ON workshop_requests;

-- Kept:
--   "Anyone can submit a workshop request"         (anon+auth INSERT)
--   "Anyone can submit workshop request"           (public INSERT, stricter check)
--   "Authenticated users can view workshop requests" (authenticated SELECT)
--   "Authenticated users can update workshop requests" (authenticated UPDATE)
--   "Authenticated users can delete workshop requests" (authenticated DELETE)

-- ─── SITE_MODULES ─────────────────────────────────────────────────────────────
-- Remove: anon UPDATE (lets any visitor toggle site features on/off)
DROP POLICY IF EXISTS "Anon can update site modules" ON site_modules;

-- Add: authenticated UPDATE so admin panel still works
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'site_modules'
      AND policyname = 'Authenticated users can update site modules'
  ) THEN
    CREATE POLICY "Authenticated users can update site modules" ON site_modules
      FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
  END IF;
END $$;

-- Kept:
--   "Anyone can read site modules"  (public SELECT — required by FloatingNavbar on public site)

-- ─── MEDIA_LIBRARY ────────────────────────────────────────────────────────────
-- Remove: anon SELECT (exposes all media including admin-only assets)
DROP POLICY IF EXISTS "Anon can select media" ON media_library;

-- Remove: anon INSERT (lets anyone upload to the media library)
DROP POLICY IF EXISTS "Anon can insert media" ON media_library;

-- Remove: anon UPDATE (lets anyone overwrite media records)
DROP POLICY IF EXISTS "Anon can update media" ON media_library;

-- Remove: anon DELETE (lets anyone delete media records)
DROP POLICY IF EXISTS "Anon can delete media" ON media_library;

-- Kept:
--   "Authenticated users can view media"    (authenticated SELECT)
--   "Authenticated users can insert media"  (authenticated INSERT)
-- Add: authenticated UPDATE and DELETE
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'media_library'
      AND policyname = 'Authenticated users can update media'
  ) THEN
    CREATE POLICY "Authenticated users can update media" ON media_library
      FOR UPDATE TO authenticated USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'media_library'
      AND policyname = 'Authenticated users can delete media'
  ) THEN
    CREATE POLICY "Authenticated users can delete media" ON media_library
      FOR DELETE TO authenticated USING (auth.uid() IS NOT NULL);
  END IF;
END $$;

-- ─── ANALYTICS_EVENTS ────────────────────────────────────────────────────────
-- Remove: anon SELECT (all session data, referrers, metadata publicly readable)
DROP POLICY IF EXISTS "Anyone can read analytics" ON analytics_events;

-- Kept:
--   "Anyone can insert analytics events"   (anon+auth INSERT — required for tracking)
--   "Authenticated users can delete analytics" (authenticated DELETE)
-- Add: authenticated SELECT so admin analytics page still works
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'analytics_events'
      AND policyname = 'Authenticated users can read analytics'
  ) THEN
    CREATE POLICY "Authenticated users can read analytics" ON analytics_events
      FOR SELECT TO authenticated USING (true);
  END IF;
END $$;
