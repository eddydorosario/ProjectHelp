/*
  # Require an admin role for content writes, and tighten function grants

  1. Content tables
    - Insert/update/delete on the site content tables was granted to EVERY
      signed-in account with an always-true check. Any account, including a
      low-privilege viewer or a self-registered user, could rewrite the site.
      Writes now require an active editor, country director or super admin.
  2. Functions
    - Trigger-only and operator-only functions are no longer executable by the
      anon and authenticated roles.
*/

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'events', 'gallery_albums', 'gallery_media', 'ide_events', 'partners',
    'stories', 'story_sections', 'workshops', 'website_content',
    'site_modules', 'language_settings'
  ]
  LOOP
    -- Replace every existing always-true write policy with a role-checked one.
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', 'staff_insert_' || t, t);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', 'staff_update_' || t, t);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', 'staff_delete_' || t, t);

    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR INSERT TO authenticated WITH CHECK (public.is_active_staff_admin())',
      'staff_insert_' || t, t);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR UPDATE TO authenticated USING (public.is_active_staff_admin()) WITH CHECK (public.is_active_staff_admin())',
      'staff_update_' || t, t);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR DELETE TO authenticated USING (public.is_active_staff_admin())',
      'staff_delete_' || t, t);
  END LOOP;
END $$;

-- Drop the old permissive siblings (a single always-true policy would defeat the above).
DROP POLICY IF EXISTS "Authenticated can insert events" ON public.events;
DROP POLICY IF EXISTS "Authenticated can update events" ON public.events;
DROP POLICY IF EXISTS "Authenticated can delete events" ON public.events;
DROP POLICY IF EXISTS "Authenticated can insert albums" ON public.gallery_albums;
DROP POLICY IF EXISTS "Authenticated can update albums" ON public.gallery_albums;
DROP POLICY IF EXISTS "Authenticated can delete albums" ON public.gallery_albums;
DROP POLICY IF EXISTS "Authenticated can insert media" ON public.gallery_media;
DROP POLICY IF EXISTS "Authenticated can update media" ON public.gallery_media;
DROP POLICY IF EXISTS "Authenticated can delete media" ON public.gallery_media;
DROP POLICY IF EXISTS "IDE admin can insert events" ON public.ide_events;
DROP POLICY IF EXISTS "IDE admin can update events" ON public.ide_events;
DROP POLICY IF EXISTS "IDE admin can delete events" ON public.ide_events;
DROP POLICY IF EXISTS "Authenticated can insert partners" ON public.partners;
DROP POLICY IF EXISTS "Authenticated can update partners" ON public.partners;
DROP POLICY IF EXISTS "Authenticated can delete partners" ON public.partners;
DROP POLICY IF EXISTS "Authenticated users can insert stories" ON public.stories;
DROP POLICY IF EXISTS "Authenticated users can update stories" ON public.stories;
DROP POLICY IF EXISTS "Authenticated users can delete stories" ON public.stories;
DROP POLICY IF EXISTS "Authenticated users can insert story sections" ON public.story_sections;
DROP POLICY IF EXISTS "Authenticated users can update story sections" ON public.story_sections;
DROP POLICY IF EXISTS "Authenticated users can delete story sections" ON public.story_sections;
DROP POLICY IF EXISTS "Authenticated users can insert workshops" ON public.workshops;
DROP POLICY IF EXISTS "Authenticated users can update workshops" ON public.workshops;
DROP POLICY IF EXISTS "Authenticated users can delete workshops" ON public.workshops;
DROP POLICY IF EXISTS "Authenticated can insert content" ON public.website_content;
DROP POLICY IF EXISTS "Authenticated can update content" ON public.website_content;
DROP POLICY IF EXISTS "Authenticated can delete content" ON public.website_content;
DROP POLICY IF EXISTS "Authenticated users can update site modules" ON public.site_modules;
DROP POLICY IF EXISTS "Authenticated users can insert language settings" ON public.language_settings;
DROP POLICY IF EXISTS "Authenticated users can update language settings" ON public.language_settings;

-- Function grants ---------------------------------------------------------------
REVOKE ALL ON FUNCTION public.handle_new_auth_user() FROM public, anon, authenticated;
REVOKE ALL ON FUNCTION public.enforce_event_capacity() FROM public, anon, authenticated;
REVOKE ALL ON FUNCTION public.mark_access_request_accepted(text) FROM public, anon, authenticated;
REVOKE ALL ON FUNCTION public.refresh_daily_unique_sessions(date) FROM public, anon;
REVOKE ALL ON FUNCTION public.refresh_daily_unique_sessions(date, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.refresh_daily_unique_sessions(date) TO authenticated;
GRANT EXECUTE ON FUNCTION public.refresh_daily_unique_sessions(date, text) TO authenticated;
