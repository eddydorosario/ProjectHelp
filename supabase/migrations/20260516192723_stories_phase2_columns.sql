/*
  # Stories Phase 2 — Extended Columns

  ## Changes
  - Adds `category` column to `stories` for filtering by theme
  - Adds `emotional_tag` column for short human-readable label
  - Adds `read_time_minutes` column for reader UX
  - Adds `metadata` JSONB column to `story_sections` for flexible section data
    (image URLs, before/after text, video URLs, attributions)

  ## Why
  Phase 2 storytelling engine requires richer story metadata and
  flexible section content blocks to support the cinematic story
  detail experience (BeforeAfterReveal, StoryImageSection, etc.)
*/

-- Add category column to stories
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'stories' AND column_name = 'category'
  ) THEN
    ALTER TABLE stories ADD COLUMN category text;
  END IF;
END $$;

-- Add emotional_tag column to stories
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'stories' AND column_name = 'emotional_tag'
  ) THEN
    ALTER TABLE stories ADD COLUMN emotional_tag text;
  END IF;
END $$;

-- Add read_time_minutes column to stories
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'stories' AND column_name = 'read_time_minutes'
  ) THEN
    ALTER TABLE stories ADD COLUMN read_time_minutes integer;
  END IF;
END $$;

-- Add metadata JSONB column to story_sections
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'story_sections' AND column_name = 'metadata'
  ) THEN
    ALTER TABLE story_sections ADD COLUMN metadata jsonb;
  END IF;
END $$;

-- Add index on stories.category for filtered queries
CREATE INDEX IF NOT EXISTS stories_category_idx ON stories(category);

-- Extend section_type check to include new block types
ALTER TABLE story_sections
  DROP CONSTRAINT IF EXISTS story_sections_section_type_check;

ALTER TABLE story_sections
  ADD CONSTRAINT story_sections_section_type_check
  CHECK (section_type IN ('text', 'quote', 'image', 'video', 'before_after', 'reflection'));
