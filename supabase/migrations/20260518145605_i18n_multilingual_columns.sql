/*
  # Multilingual Support — Add locale columns to all key CMS tables

  Adds _en and _pt variants for translatable text fields.
  All columns are nullable — Dutch (bare/legacy columns) remains the fallback.

  ## Tables modified:
  1. `website_content` — title, subtitle, content, button_text, button_2_text
  2. `workshops` — title, short_description, description, full_description, cta_text
  3. `gallery_albums` — title, description
  4. `stories` — title, excerpt, video_intro, video_reflection
  5. `story_sections` — content (for translated quote/text blocks)
  6. `daily_tips` — content

  ## Strategy:
  - All new columns are nullable text
  - Frontend reads locale-specific column first, then falls back to Dutch bare column
  - No data is changed; existing Dutch content remains intact
  - Column naming convention: {field}_{locale} e.g. title_en, content_pt
*/

-- ── website_content ────────────────────────────────────────────
DO $$
BEGIN
  -- title
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='website_content' AND column_name='title_en') THEN
    ALTER TABLE website_content ADD COLUMN title_en text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='website_content' AND column_name='title_pt') THEN
    ALTER TABLE website_content ADD COLUMN title_pt text;
  END IF;
  -- subtitle
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='website_content' AND column_name='subtitle_en') THEN
    ALTER TABLE website_content ADD COLUMN subtitle_en text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='website_content' AND column_name='subtitle_pt') THEN
    ALTER TABLE website_content ADD COLUMN subtitle_pt text;
  END IF;
  -- content
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='website_content' AND column_name='content_en') THEN
    ALTER TABLE website_content ADD COLUMN content_en text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='website_content' AND column_name='content_pt') THEN
    ALTER TABLE website_content ADD COLUMN content_pt text;
  END IF;
  -- button_text
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='website_content' AND column_name='button_text_en') THEN
    ALTER TABLE website_content ADD COLUMN button_text_en text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='website_content' AND column_name='button_text_pt') THEN
    ALTER TABLE website_content ADD COLUMN button_text_pt text;
  END IF;
  -- button_2_text
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='website_content' AND column_name='button_2_text_en') THEN
    ALTER TABLE website_content ADD COLUMN button_2_text_en text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='website_content' AND column_name='button_2_text_pt') THEN
    ALTER TABLE website_content ADD COLUMN button_2_text_pt text;
  END IF;
END $$;

-- ── workshops ──────────────────────────────────────────────────
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='workshops' AND column_name='title_en') THEN
    ALTER TABLE workshops ADD COLUMN title_en text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='workshops' AND column_name='title_pt') THEN
    ALTER TABLE workshops ADD COLUMN title_pt text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='workshops' AND column_name='short_description_en') THEN
    ALTER TABLE workshops ADD COLUMN short_description_en text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='workshops' AND column_name='short_description_pt') THEN
    ALTER TABLE workshops ADD COLUMN short_description_pt text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='workshops' AND column_name='description_en') THEN
    ALTER TABLE workshops ADD COLUMN description_en text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='workshops' AND column_name='description_pt') THEN
    ALTER TABLE workshops ADD COLUMN description_pt text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='workshops' AND column_name='full_description_en') THEN
    ALTER TABLE workshops ADD COLUMN full_description_en text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='workshops' AND column_name='full_description_pt') THEN
    ALTER TABLE workshops ADD COLUMN full_description_pt text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='workshops' AND column_name='cta_text_en') THEN
    ALTER TABLE workshops ADD COLUMN cta_text_en text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='workshops' AND column_name='cta_text_pt') THEN
    ALTER TABLE workshops ADD COLUMN cta_text_pt text;
  END IF;
END $$;

-- ── gallery_albums ─────────────────────────────────────────────
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='gallery_albums' AND column_name='title_en') THEN
    ALTER TABLE gallery_albums ADD COLUMN title_en text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='gallery_albums' AND column_name='title_pt') THEN
    ALTER TABLE gallery_albums ADD COLUMN title_pt text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='gallery_albums' AND column_name='description_en') THEN
    ALTER TABLE gallery_albums ADD COLUMN description_en text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='gallery_albums' AND column_name='description_pt') THEN
    ALTER TABLE gallery_albums ADD COLUMN description_pt text;
  END IF;
END $$;

-- ── stories ────────────────────────────────────────────────────
DO $$
BEGIN
  -- original_language tracks what language the story was written in
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='stories' AND column_name='original_language') THEN
    ALTER TABLE stories ADD COLUMN original_language text DEFAULT 'nl';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='stories' AND column_name='title_en') THEN
    ALTER TABLE stories ADD COLUMN title_en text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='stories' AND column_name='title_pt') THEN
    ALTER TABLE stories ADD COLUMN title_pt text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='stories' AND column_name='excerpt_en') THEN
    ALTER TABLE stories ADD COLUMN excerpt_en text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='stories' AND column_name='excerpt_pt') THEN
    ALTER TABLE stories ADD COLUMN excerpt_pt text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='stories' AND column_name='video_intro_en') THEN
    ALTER TABLE stories ADD COLUMN video_intro_en text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='stories' AND column_name='video_intro_pt') THEN
    ALTER TABLE stories ADD COLUMN video_intro_pt text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='stories' AND column_name='video_reflection_en') THEN
    ALTER TABLE stories ADD COLUMN video_reflection_en text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='stories' AND column_name='video_reflection_pt') THEN
    ALTER TABLE stories ADD COLUMN video_reflection_pt text;
  END IF;
END $$;

-- ── story_sections ─────────────────────────────────────────────
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='story_sections' AND column_name='content_en') THEN
    ALTER TABLE story_sections ADD COLUMN content_en text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='story_sections' AND column_name='content_pt') THEN
    ALTER TABLE story_sections ADD COLUMN content_pt text;
  END IF;
END $$;

-- ── daily_tips ─────────────────────────────────────────────────
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='daily_tips' AND column_name='content_en') THEN
    ALTER TABLE daily_tips ADD COLUMN content_en text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='daily_tips' AND column_name='content_pt') THEN
    ALTER TABLE daily_tips ADD COLUMN content_pt text;
  END IF;
END $$;
