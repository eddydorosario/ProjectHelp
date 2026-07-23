/*
# Analytics Organization Scoping

## Purpose
Make the analytics system fully organization-scoped so every organization
only sees its own analytics, and Super Admin can see global, per-org, and
comparison views.

## Changes

### analytics_events — new columns
- organization_id (text, NOT NULL DEFAULT 'project-help-nl')
  Identifies which organization the event belongs to.
- country (text, NOT NULL DEFAULT 'NL')
  ISO country code derived from the organization.
- locale (text, NOT NULL DEFAULT 'nl')
  BCP-47 locale of the visitor.

### analytics_daily — new columns + composite PK
- organization_id (text, NOT NULL DEFAULT 'project-help-nl')
- country (text, NOT NULL DEFAULT 'NL')
- Primary key changed from (date) to (date, organization_id)
  so each org gets its own daily row.

### RPC: increment_analytics_daily
- Added p_organization_id and p_country parameters.
- INSERT ... ON CONFLICT now uses (date, organization_id) composite key.
- Each org accumulates into its own row — never merged.

### RPC: refresh_daily_unique_sessions
- Added p_organization_id parameter.
- Counts distinct sessions scoped to that organization only.

### Data backfill
- All existing rows get organization_id='project-help-nl', country='NL'.
- The DEFAULT clause handles this for existing rows during ALTER TABLE.

### Indexes
- Added idx on analytics_events(organization_id) for org-scoped queries.
- Added idx on analytics_daily(organization_id) for org-scoped queries.

### Security
- RLS already enabled on both tables. No policy changes needed —
  existing anon INSERT and authenticated SELECT/DELETE policies
  remain correct. The organization_id column is populated client-side
  and is not security-sensitive (analytics data is admin-only read).
*/

-- ── analytics_events: add org columns ──────────────────────────
ALTER TABLE analytics_events
  ADD COLUMN IF NOT EXISTS organization_id text NOT NULL DEFAULT 'project-help-nl';
ALTER TABLE analytics_events
  ADD COLUMN IF NOT EXISTS country text NOT NULL DEFAULT 'NL';
ALTER TABLE analytics_events
  ADD COLUMN IF NOT EXISTS locale text NOT NULL DEFAULT 'nl';

CREATE INDEX IF NOT EXISTS idx_analytics_events_org
  ON analytics_events (organization_id);

-- ── analytics_daily: add org columns + composite PK ────────────
ALTER TABLE analytics_daily
  ADD COLUMN IF NOT EXISTS organization_id text NOT NULL DEFAULT 'project-help-nl';
ALTER TABLE analytics_daily
  ADD COLUMN IF NOT EXISTS country text NOT NULL DEFAULT 'NL';

-- Drop old single-column PK, add composite PK
ALTER TABLE analytics_daily DROP CONSTRAINT IF EXISTS analytics_daily_pkey;
ALTER TABLE analytics_daily ADD PRIMARY KEY (date, organization_id);

CREATE INDEX IF NOT EXISTS idx_analytics_daily_org
  ON analytics_daily (organization_id);

-- ── RPC: increment_analytics_daily (org-scoped) ────────────────
CREATE OR REPLACE FUNCTION increment_analytics_daily(
  p_date              date,
  p_organization_id   text DEFAULT 'project-help-nl',
  p_country           text DEFAULT 'NL',
  p_page_views        integer DEFAULT 0,
  p_video_views       integer DEFAULT 0,
  p_story_views       integer DEFAULT 0,
  p_workshop_views    integer DEFAULT 0,
  p_contact_submits   integer DEFAULT 0,
  p_workshop_requests integer DEFAULT 0,
  p_lang_en_interest  integer DEFAULT 0,
  p_lang_pt_interest  integer DEFAULT 0
)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  INSERT INTO analytics_daily (
    date,
    organization_id,
    country,
    page_views,
    video_views,
    story_views,
    workshop_views,
    contact_submits,
    workshop_requests,
    lang_en_interest,
    lang_pt_interest,
    unique_sessions,
    updated_at
  )
  VALUES (
    p_date,
    p_organization_id,
    p_country,
    p_page_views,
    p_video_views,
    p_story_views,
    p_workshop_views,
    p_contact_submits,
    p_workshop_requests,
    p_lang_en_interest,
    p_lang_pt_interest,
    0,
    now()
  )
  ON CONFLICT (date, organization_id) DO UPDATE SET
    page_views        = analytics_daily.page_views        + EXCLUDED.page_views,
    video_views       = analytics_daily.video_views       + EXCLUDED.video_views,
    story_views       = analytics_daily.story_views       + EXCLUDED.story_views,
    workshop_views    = analytics_daily.workshop_views    + EXCLUDED.workshop_views,
    contact_submits   = analytics_daily.contact_submits   + EXCLUDED.contact_submits,
    workshop_requests = analytics_daily.workshop_requests + EXCLUDED.workshop_requests,
    lang_en_interest  = analytics_daily.lang_en_interest  + EXCLUDED.lang_en_interest,
    lang_pt_interest  = analytics_daily.lang_pt_interest  + EXCLUDED.lang_pt_interest,
    updated_at        = now();
$$;

GRANT EXECUTE ON FUNCTION increment_analytics_daily(
  date, text, text, integer, integer, integer, integer, integer, integer, integer, integer
) TO anon, authenticated;

-- ── RPC: refresh_daily_unique_sessions (org-scoped) ─────────────
CREATE OR REPLACE FUNCTION refresh_daily_unique_sessions(
  p_date date,
  p_organization_id text DEFAULT 'project-help-nl'
)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE analytics_daily
  SET
    unique_sessions = (
      SELECT COUNT(DISTINCT session_id)
      FROM analytics_events
      WHERE created_at >= p_date
        AND created_at < p_date + INTERVAL '1 day'
        AND organization_id = p_organization_id
    ),
    updated_at = now()
  WHERE date = p_date
    AND organization_id = p_organization_id;
$$;

GRANT EXECUTE ON FUNCTION refresh_daily_unique_sessions(
  date, text
) TO anon, authenticated;