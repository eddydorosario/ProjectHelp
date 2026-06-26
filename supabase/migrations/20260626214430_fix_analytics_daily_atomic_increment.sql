-- ============================================================
-- Fix: atomic analytics_daily increment to resolve 409 race condition
--
-- Root cause: lib/analytics.ts flush() does SELECT → INSERT/UPDATE.
-- Two concurrent browser tabs both see no row for today → both INSERT
-- → second INSERT fails with 409 PRIMARY KEY violation on `date`.
--
-- Fix: single SECURITY DEFINER function using INSERT ... ON CONFLICT DO UPDATE
-- with column-level addition (EXCLUDED.col). This is fully atomic — no TOCTOU.
-- The anon key can call it via rpc(); SECURITY DEFINER runs as the function owner
-- so it bypasses RLS on analytics_daily for the write, while the RLS policies on
-- the table still protect direct table access.
-- ============================================================

CREATE OR REPLACE FUNCTION increment_analytics_daily(
  p_date              date,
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
    p_page_views,
    p_video_views,
    p_story_views,
    p_workshop_views,
    p_contact_submits,
    p_workshop_requests,
    p_lang_en_interest,
    p_lang_pt_interest,
    0,       -- unique_sessions handled separately via analytics_events count
    now()
  )
  ON CONFLICT (date) DO UPDATE SET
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

-- Allow anon (browser visitors) and authenticated (admin) to call this function.
GRANT EXECUTE ON FUNCTION increment_analytics_daily(
  date, integer, integer, integer, integer, integer, integer, integer, integer
) TO anon, authenticated;

-- Separate function to update unique_sessions count for the day.
-- Called after the increment, reads from analytics_events directly.
-- Also SECURITY DEFINER so anon can trigger it.
CREATE OR REPLACE FUNCTION refresh_daily_unique_sessions(p_date date)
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
    ),
    updated_at = now()
  WHERE date = p_date;
$$;

GRANT EXECUTE ON FUNCTION refresh_daily_unique_sessions(date)
  TO anon, authenticated;
