/*
  # Restrict the aggregated analytics table

  Visitors could read, insert into and rewrite the daily analytics totals directly.
  Public pages only ever increment counters through `increment_analytics_daily`,
  which runs with elevated rights, so no direct client access is needed.
  Reading is limited to admins.
*/

DROP POLICY IF EXISTS "Anyone can upsert daily analytics" ON public.analytics_daily;
DROP POLICY IF EXISTS "Anyone can update daily analytics" ON public.analytics_daily;
DROP POLICY IF EXISTS "Temp anon read analytics daily" ON public.analytics_daily;
DROP POLICY IF EXISTS "Authenticated users can read daily analytics" ON public.analytics_daily;

CREATE POLICY "Admins can read daily analytics"
  ON public.analytics_daily FOR SELECT
  TO authenticated
  USING (public.is_active_admin());

REVOKE SELECT, INSERT, UPDATE, DELETE ON public.analytics_daily FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.analytics_daily FROM authenticated;

-- Raw events stay insert-only for visitors; reading is limited to admins.
DROP POLICY IF EXISTS "Authenticated users can read analytics" ON public.analytics_events;
CREATE POLICY "Admins can read analytics events"
  ON public.analytics_events FOR SELECT
  TO authenticated
  USING (public.is_active_admin());

DROP POLICY IF EXISTS "Authenticated users can delete analytics" ON public.analytics_events;
CREATE POLICY "Admins can delete analytics events"
  ON public.analytics_events FOR DELETE
  TO authenticated
  USING (public.is_active_staff_admin());

REVOKE SELECT, UPDATE, DELETE ON public.analytics_events FROM anon;
