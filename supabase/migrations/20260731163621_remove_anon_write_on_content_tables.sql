/*
  # Remove anonymous write access to editorial content

  1. Problem
     - `events`, `gallery_albums`, `gallery_media`, `partners` and `ide_events`
       carried policies granted to the `anon` role with `USING (true)` /
       `WITH CHECK (true)`, created to support a browser-side PIN admin.
       Because Postgres only sees the `anon` role, anyone holding the public
       anon key (published in the page source) could insert, edit or delete
       published site content through the Data API.

  2. Change
     - Drop the anon write/read-all policies on those tables.
     - Recreate the `partners` write policies scoped to `authenticated` only.
     - Recreate the `ide_events` policies scoped to `authenticated` only.
     - Public read of published content is unchanged.
     - Revoke the table-level write grants from `anon` so no future policy can
       re-open them by accident.
*/

-- events
DROP POLICY IF EXISTS "Anon PIN admin can insert events"   ON public.events;
DROP POLICY IF EXISTS "Anon PIN admin can update events"   ON public.events;
DROP POLICY IF EXISTS "Anon PIN admin can delete events"   ON public.events;
DROP POLICY IF EXISTS "Anon PIN admin can read all events" ON public.events;

-- gallery_albums
DROP POLICY IF EXISTS "Anon PIN admin can insert albums"   ON public.gallery_albums;
DROP POLICY IF EXISTS "Anon PIN admin can update albums"   ON public.gallery_albums;
DROP POLICY IF EXISTS "Anon PIN admin can delete albums"   ON public.gallery_albums;
DROP POLICY IF EXISTS "Anon PIN admin can read all albums" ON public.gallery_albums;

-- gallery_media
DROP POLICY IF EXISTS "Anon PIN admin can insert media"   ON public.gallery_media;
DROP POLICY IF EXISTS "Anon PIN admin can update media"   ON public.gallery_media;
DROP POLICY IF EXISTS "Anon PIN admin can delete media"   ON public.gallery_media;
DROP POLICY IF EXISTS "Anon PIN admin can read all media" ON public.gallery_media;

-- partners: same policy names, but restricted to authenticated
DROP POLICY IF EXISTS "Authenticated can insert partners" ON public.partners;
DROP POLICY IF EXISTS "Authenticated can update partners" ON public.partners;
DROP POLICY IF EXISTS "Authenticated can delete partners" ON public.partners;

CREATE POLICY "Authenticated can insert partners" ON public.partners
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated can update partners" ON public.partners
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated can delete partners" ON public.partners
  FOR DELETE TO authenticated USING (true);

-- ide_events: kiosk admin must sign in
DROP POLICY IF EXISTS "IDE admin can insert events" ON public.ide_events;
DROP POLICY IF EXISTS "IDE admin can update events" ON public.ide_events;
DROP POLICY IF EXISTS "IDE admin can delete events" ON public.ide_events;
DROP POLICY IF EXISTS "IDE admin can read events"   ON public.ide_events;

CREATE POLICY "IDE admin can read events" ON public.ide_events
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "IDE admin can insert events" ON public.ide_events
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "IDE admin can update events" ON public.ide_events
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "IDE admin can delete events" ON public.ide_events
  FOR DELETE TO authenticated USING (true);

REVOKE INSERT, UPDATE, DELETE ON public.events         FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.gallery_albums FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.gallery_media  FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.partners       FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.ide_events     FROM anon;
