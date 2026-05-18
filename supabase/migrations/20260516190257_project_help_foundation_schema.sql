/*
  # Project HELP — Foundation Schema

  ## Overview
  Initial database schema for the Project HELP platform.
  All tables are secured with Row Level Security (RLS).

  ## Tables Created

  1. **stories** — Personal stories submitted by or for young people
     - id, title, slug, excerpt, cover_image, published, timestamps

  2. **story_sections** — Content blocks within each story
     - id, story_id (FK), content, section_type, order_index

  3. **workshops** — Workshops and events organized by Project HELP
     - id, title, description, date, location, capacity, image, published

  4. **daily_tips** — Short daily mental health tips
     - id, content, category, active

  5. **live_events** — Scheduled live streaming/chat sessions
     - id, title, description, scheduled_at, stream_url, is_live

  6. **mood_check_results** — Anonymous mood check-in data
     - id, session_id (anonymous), mood_score, mood_label, notes

  7. **contact_requests** — Messages sent via the contact form
     - id, name (optional), message, contact_method, status

  ## Security
  - RLS enabled on all tables
  - Public read-only access to published content (stories, workshops, daily_tips, live_events)
  - Public insert access for mood_check_results and contact_requests (anonymous submissions)
  - No authenticated-only restrictions needed for Phase 1 (no auth yet)
*/

-- ─── STORIES ─────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS stories (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title        text NOT NULL DEFAULT '',
  slug         text UNIQUE NOT NULL DEFAULT '',
  excerpt      text,
  cover_image  text,
  published    boolean NOT NULL DEFAULT false,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE stories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read published stories"
  ON stories FOR SELECT
  USING (published = true);

-- ─── STORY SECTIONS ──────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS story_sections (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  story_id     uuid NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  content      text NOT NULL DEFAULT '',
  section_type text NOT NULL DEFAULT 'text' CHECK (section_type IN ('text','quote','image','video')),
  order_index  integer NOT NULL DEFAULT 0,
  created_at   timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE story_sections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read sections of published stories"
  ON story_sections FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM stories
      WHERE stories.id = story_sections.story_id
      AND stories.published = true
    )
  );

-- ─── WORKSHOPS ───────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS workshops (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title       text NOT NULL DEFAULT '',
  description text,
  date        text,
  location    text,
  capacity    integer,
  image       text,
  published   boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE workshops ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read published workshops"
  ON workshops FOR SELECT
  USING (published = true);

-- ─── DAILY TIPS ──────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS daily_tips (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content    text NOT NULL DEFAULT '',
  category   text,
  active     boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE daily_tips ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active daily tips"
  ON daily_tips FOR SELECT
  USING (active = true);

-- ─── LIVE EVENTS ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS live_events (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title        text NOT NULL DEFAULT '',
  description  text,
  scheduled_at timestamptz NOT NULL DEFAULT now(),
  stream_url   text,
  is_live      boolean NOT NULL DEFAULT false,
  created_at   timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE live_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read live events"
  ON live_events FOR SELECT
  USING (true = true);

-- ─── MOOD CHECK RESULTS ──────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS mood_check_results (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL DEFAULT '',
  mood_score integer NOT NULL CHECK (mood_score BETWEEN 1 AND 5),
  mood_label text,
  notes      text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE mood_check_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit a mood check"
  ON mood_check_results FOR INSERT
  WITH CHECK (true = true);

-- ─── CONTACT REQUESTS ────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS contact_requests (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name           text,
  message        text NOT NULL DEFAULT '',
  contact_method text,
  status         text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','read','responded')),
  created_at     timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE contact_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit a contact request"
  ON contact_requests FOR INSERT
  WITH CHECK (message <> '');

-- ─── INDEXES ─────────────────────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS stories_slug_idx        ON stories(slug);
CREATE INDEX IF NOT EXISTS stories_published_idx   ON stories(published);
CREATE INDEX IF NOT EXISTS story_sections_order_idx ON story_sections(story_id, order_index);
CREATE INDEX IF NOT EXISTS workshops_published_idx ON workshops(published);
CREATE INDEX IF NOT EXISTS daily_tips_active_idx   ON daily_tips(active);
CREATE INDEX IF NOT EXISTS live_events_scheduled_idx ON live_events(scheduled_at);
CREATE INDEX IF NOT EXISTS contact_requests_status_idx ON contact_requests(status);
