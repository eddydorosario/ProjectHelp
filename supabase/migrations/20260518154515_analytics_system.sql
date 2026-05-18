/*
  # Analytics System

  Lightweight privacy-respecting analytics for Project HELP.

  ## Tables

  ### analytics_events
  Raw event stream — one row per tracked interaction.
  - id, created_at
  - event_type: 'page_view' | 'video_view' | 'story_view' | 'workshop_view' |
                'contact_submit' | 'workshop_request' | 'language_interest' | 'cta_click'
  - session_id: anonymous browser session UUID (localStorage)
  - page: pathname e.g. '/verborgen-gevechten/mijn-verhaal'
  - slug: optional content slug (story/video/workshop identifier)
  - language: 'nl' | 'en' | 'pt'
  - device_type: 'mobile' | 'tablet' | 'desktop'
  - referrer: optional referrer URL
  - metadata: JSONB for extra fields (e.g. video duration, cta label)

  ### analytics_daily
  Pre-aggregated daily summaries for fast dashboard queries.
  - date (date, unique per date)
  - page_views, unique_sessions, video_views, story_views
  - workshop_views, contact_submits, workshop_requests
  - lang_en_interest, lang_pt_interest

  ## Security
  - RLS enabled on both tables
  - anon can INSERT events (tracking)
  - authenticated can SELECT + DELETE (admin)
  - No anon SELECT (privacy)
*/

-- ── analytics_events ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS analytics_events (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at   timestamptz DEFAULT now(),
  event_type   text NOT NULL,
  session_id   text NOT NULL,
  page         text NOT NULL DEFAULT '/',
  slug         text,
  language     text NOT NULL DEFAULT 'nl',
  device_type  text NOT NULL DEFAULT 'desktop',
  referrer     text,
  metadata     jsonb
);

ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert analytics events"
  ON analytics_events FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can read analytics"
  ON analytics_events FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can delete analytics"
  ON analytics_events FOR DELETE
  TO authenticated
  USING (true);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_analytics_events_created_at ON analytics_events (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_events_event_type ON analytics_events (event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_events_session_id ON analytics_events (session_id);
CREATE INDEX IF NOT EXISTS idx_analytics_events_page ON analytics_events (page);
CREATE INDEX IF NOT EXISTS idx_analytics_events_slug ON analytics_events (slug) WHERE slug IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_analytics_events_language ON analytics_events (language);

-- ── analytics_daily ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS analytics_daily (
  date               date PRIMARY KEY,
  page_views         integer NOT NULL DEFAULT 0,
  unique_sessions    integer NOT NULL DEFAULT 0,
  video_views        integer NOT NULL DEFAULT 0,
  story_views        integer NOT NULL DEFAULT 0,
  workshop_views     integer NOT NULL DEFAULT 0,
  contact_submits    integer NOT NULL DEFAULT 0,
  workshop_requests  integer NOT NULL DEFAULT 0,
  lang_en_interest   integer NOT NULL DEFAULT 0,
  lang_pt_interest   integer NOT NULL DEFAULT 0,
  updated_at         timestamptz DEFAULT now()
);

ALTER TABLE analytics_daily ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read daily analytics"
  ON analytics_daily FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Anyone can upsert daily analytics"
  ON analytics_daily FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can update daily analytics"
  ON analytics_daily FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);
