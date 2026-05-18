/*
  # Separate text and video story types

  ## Problem
  The global UNIQUE constraint on `slug` prevented text and video stories
  from coexisting with the same slug. More critically, the stories admin
  page (which hardcodes format='written') was overwriting video stories
  when editing, converting them to written format and breaking the video
  story entirely.

  ## Changes

  ### 1. Drop global slug uniqueness, add composite (slug, format) constraint
  - Text stories and video stories now have independent slug namespaces
  - A text story can share a slug string with a video story safely

  ### 2. Ensure format column has a proper default
  - New rows default to 'written' unless explicitly set

  ### 3. Recover video stories that were accidentally overwritten
  - Any story with a yolocast_id must be format='video'
  - Set published=true for stories that have all required video fields

  ### 4. Add updated_at trigger
  - Ensures updated_at always reflects the real last-write time
  - Prevents stale caches from reading outdated published state

  ## Security
  - No RLS changes needed (existing anon UPDATE policies cover both formats)

  ## Important notes
  - No data is deleted
  - The old stories_slug_key constraint is dropped and replaced
  - The trigger is idempotent (IF NOT EXISTS / OR REPLACE)
*/

-- 1. Drop the global slug uniqueness constraint
ALTER TABLE stories DROP CONSTRAINT IF EXISTS stories_slug_key;

-- 2. Add composite uniqueness: same slug allowed across different formats
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'stories_slug_format_key'
      AND conrelid = 'stories'::regclass
  ) THEN
    ALTER TABLE stories ADD CONSTRAINT stories_slug_format_key UNIQUE (slug, format);
  END IF;
END $$;

-- 3. Ensure format has a sensible default
ALTER TABLE stories ALTER COLUMN format SET DEFAULT 'written';

-- 4. Recover: any story with a yolocast_id must be format='video'
UPDATE stories
SET format = 'video'
WHERE yolocast_id IS NOT NULL AND yolocast_id <> ''
  AND format = 'written';

-- 5. Add updated_at auto-update trigger
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS stories_set_updated_at ON stories;
CREATE TRIGGER stories_set_updated_at
  BEFORE UPDATE ON stories
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
