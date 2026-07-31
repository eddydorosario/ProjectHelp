/*
  # Restore the execute grants the app legitimately needs

  - `mark_access_request_accepted` is called by an admin right after their first
    sign-in, so the authenticated role needs it (anon stays revoked).
  - `refresh_daily_unique_sessions` is called by the public analytics flush on
    ordinary visits; it only recomputes aggregates and returns nothing.
*/

GRANT EXECUTE ON FUNCTION public.mark_access_request_accepted(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.refresh_daily_unique_sessions(date) TO anon;
GRANT EXECUTE ON FUNCTION public.refresh_daily_unique_sessions(date, text) TO anon;
