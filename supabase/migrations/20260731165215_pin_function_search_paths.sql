/*
  # Pin the search_path on database helper functions

  A function without a fixed search_path resolves table names against whatever
  schema the caller puts first, which lets a caller who can create objects shadow
  the tables the function meant to use. Every remaining helper is pinned.
*/

ALTER FUNCTION public.is_helpwall_admin(text) SET search_path = public, pg_temp;
ALTER FUNCTION public.mark_access_request_accepted(text) SET search_path = public, pg_temp;
ALTER FUNCTION public.increment_analytics_daily(date, jsonb) SET search_path = public, pg_temp;
ALTER FUNCTION public.set_updated_at() SET search_path = public, pg_temp;
ALTER FUNCTION public.update_website_content_timestamp() SET search_path = public, pg_temp;
ALTER FUNCTION public.update_language_settings_updated_at() SET search_path = public, pg_temp;
ALTER FUNCTION public.update_global_access_requests_updated_at() SET search_path = public, pg_temp;
ALTER FUNCTION public.trigger_update_help_wall_translations_updated_at() SET search_path = public, pg_temp;
