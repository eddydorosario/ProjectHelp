/*
  # Media System Overhaul

  1. Stories table
     - Add `video_url` (text) — direct Supabase Storage URL for HTML5 <video> src
     - `yolocast_id` remains for backwards compat but is no longer the primary player source

  2. media_library table — full rebuild
     - Drop legacy columns (filename, url, alt_text, media_type, used_in)
     - Add new columns: type, title, file_url, thumbnail_url, size_bytes
     - RLS: anon can select/insert/update/delete (same pattern as rest of app)

  3. Storage buckets are created via Supabase dashboard / Storage API
     — this migration handles only DB schema
*/

-- ── stories: add video_url ────────────────────────────────────────────────────
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'stories' AND column_name = 'video_url'
  ) THEN
    ALTER TABLE stories ADD COLUMN video_url text;
  END IF;
END $$;

-- ── media_library: add new columns (keep old ones for non-breaking migration) ─
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'media_library' AND column_name = 'type'
  ) THEN
    ALTER TABLE media_library ADD COLUMN type text DEFAULT 'image';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'media_library' AND column_name = 'title'
  ) THEN
    ALTER TABLE media_library ADD COLUMN title text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'media_library' AND column_name = 'file_url'
  ) THEN
    ALTER TABLE media_library ADD COLUMN file_url text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'media_library' AND column_name = 'thumbnail_url'
  ) THEN
    ALTER TABLE media_library ADD COLUMN thumbnail_url text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'media_library' AND column_name = 'size_bytes'
  ) THEN
    ALTER TABLE media_library ADD COLUMN size_bytes bigint DEFAULT 0;
  END IF;
END $$;

-- Migrate legacy `url` → `file_url` for existing rows
UPDATE media_library
SET file_url = url, title = COALESCE(filename, '')
WHERE file_url = '' AND url IS NOT NULL AND url <> '';

-- ── RLS policies on media_library ────────────────────────────────────────────
ALTER TABLE media_library ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anon can select media" ON media_library;
DROP POLICY IF EXISTS "Anon can insert media" ON media_library;
DROP POLICY IF EXISTS "Anon can update media" ON media_library;
DROP POLICY IF EXISTS "Anon can delete media" ON media_library;

CREATE POLICY "Anon can select media"
  ON media_library FOR SELECT TO anon USING (true);

CREATE POLICY "Anon can insert media"
  ON media_library FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Anon can update media"
  ON media_library FOR UPDATE TO anon USING (true) WITH CHECK (true);

CREATE POLICY "Anon can delete media"
  ON media_library FOR DELETE TO anon USING (true);
