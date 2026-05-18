/*
  # Story Focal Point Columns

  Adds optional image focal-point fields to the stories table so that admins
  can control how portrait/landscape cover images are cropped on desktop and
  mobile independently.

  ## New Columns
  - `cover_focal_desktop` (text, nullable) — CSS object-position value for desktop
    e.g. "center 20%", "50% 15%", "right top"
  - `cover_focal_mobile`  (text, nullable) — CSS object-position value for mobile
    e.g. "center top", "50% 10%"

  Both default to NULL which keeps the existing fallback behaviour in StoryHero.
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'stories' AND column_name = 'cover_focal_desktop'
  ) THEN
    ALTER TABLE stories ADD COLUMN cover_focal_desktop text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'stories' AND column_name = 'cover_focal_mobile'
  ) THEN
    ALTER TABLE stories ADD COLUMN cover_focal_mobile text;
  END IF;
END $$;
