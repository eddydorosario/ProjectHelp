/*
# Sprint 3.2 — Add first_login_at to user_profiles

## Purpose
Track the first time a user logs in so we can redirect them to /admin/start
on their first login, and to /admin on subsequent logins.

## Changes
- Adds `first_login_at` (timestamptz, nullable) to user_profiles
- When null → user has never logged in → redirect to /admin/start
- When set → user has logged in before → redirect to /admin
- Also calls mark_access_request_accepted to update any matching access request

## Security
- No RLS changes needed (existing policies cover the new column)
- Backward compatible: column is nullable, existing rows get null (treated as "never logged in")
*/

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'first_login_at') THEN
    ALTER TABLE user_profiles ADD COLUMN first_login_at timestamptz;
  END IF;
END $$;
