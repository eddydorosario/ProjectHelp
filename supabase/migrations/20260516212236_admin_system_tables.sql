/*
  # Admin system tables

  ## New Tables

  ### `media_library`
  Stores uploaded/linked media assets used across stories, workshops, and support content.
  - `id` (uuid, pk)
  - `filename` (text) — original filename
  - `url` (text) — public URL of the asset
  - `alt_text` (text) — accessibility description
  - `media_type` (text) — 'image' | 'video' | 'thumbnail'
  - `used_in` (text) — loose reference label e.g. 'story', 'workshop', 'daily'
  - `created_at` (timestamptz)

  ## Modified Tables

  ### `stories`
  - Add `subtitle` (text) — cinematic sub-header line
  - Add `portrait_image` (text) — separate portrait/thumbnail image URL

  ### `workshops`
  - Add `themes` (text[]) — array of theme tags
  - Add `video_url` (text) — optional workshop video

  ### `daily_tips`
  - Add `tip_type` (text) — 'tip' | 'night_thought' | 'motivation'
  - Add `icon` (text) — emoji or icon name for visual rendering

  ## Security
  - RLS enabled on media_library
  - No public access — admin-only operations handled via service role or anon with admin PIN check
    (PIN check is client-side only for this lightweight implementation)
  - INSERT/SELECT for authenticated users only
*/

-- ── media_library ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS media_library (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  filename     text NOT NULL DEFAULT '',
  url          text NOT NULL,
  alt_text     text DEFAULT '',
  media_type   text NOT NULL DEFAULT 'image',
  used_in      text DEFAULT '',
  created_at   timestamptz DEFAULT now()
);

ALTER TABLE media_library ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view media"
  ON media_library FOR SELECT
  TO authenticated
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can insert media"
  ON media_library FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

-- ── stories: add subtitle + portrait_image ────────────────────────────────────
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'stories' AND column_name = 'subtitle'
  ) THEN
    ALTER TABLE stories ADD COLUMN subtitle text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'stories' AND column_name = 'portrait_image'
  ) THEN
    ALTER TABLE stories ADD COLUMN portrait_image text DEFAULT '';
  END IF;
END $$;

-- ── workshops: add themes + video_url ────────────────────────────────────────
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'workshops' AND column_name = 'themes'
  ) THEN
    ALTER TABLE workshops ADD COLUMN themes text[] DEFAULT '{}';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'workshops' AND column_name = 'video_url'
  ) THEN
    ALTER TABLE workshops ADD COLUMN video_url text DEFAULT '';
  END IF;
END $$;

-- ── daily_tips: add tip_type + icon ──────────────────────────────────────────
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'daily_tips' AND column_name = 'tip_type'
  ) THEN
    ALTER TABLE daily_tips ADD COLUMN tip_type text NOT NULL DEFAULT 'tip';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'daily_tips' AND column_name = 'icon'
  ) THEN
    ALTER TABLE daily_tips ADD COLUMN icon text DEFAULT '';
  END IF;
END $$;
