/*
# Sprint 4.0 — Add wizard_language to global_access_requests

## Purpose
The new public onboarding wizard at /start lets the user choose a language
for the wizard interface itself. This is stored as `wizard_language` so
the Global Admin can see which language the applicant used, and for future
features (e.g. sending emails in the wizard language).

## Changes
- Adds `wizard_language` (text, nullable) to global_access_requests
- Nullable so existing rows are unaffected (backward compatible)
- No RLS changes needed (existing policies cover the new column)
*/

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'global_access_requests' AND column_name = 'wizard_language') THEN
    ALTER TABLE global_access_requests ADD COLUMN wizard_language text;
  END IF;
END $$;
