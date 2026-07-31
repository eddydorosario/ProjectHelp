/*
  # Restrict which columns a user may change on their own profile

  1. Problem
     - `user_profiles` had UPDATE granted to `anon` and `authenticated` on every
       column, while the row policy allows a user to update their own row.
       Any signed-in user could therefore set `role = 'super_admin'`,
       `can_access_all_countries = true`, move themselves into another
       organisation, or re-enable a deactivated account.

  2. Change
     - Revoke all write privileges on `user_profiles` from `anon`.
     - Revoke table-wide UPDATE from `authenticated` and re-grant UPDATE only on
       the columns the application legitimately edits from the browser
       (`full_name`, `language`, `first_login_at`, `updated_at`).
     - SELECT is left untouched, so every existing `select('*')` keeps working.
     - Privileged columns (`role`, `auth_role`, `permissions`,
       `can_access_all_countries`, `organization_id`, `country`, `is_active`,
       `email`) can now only be changed by the service role or by a
       super admin acting through the existing super-admin policy, which
       depends on this grant being absent for everyone else.
*/

REVOKE INSERT, UPDATE, DELETE ON public.user_profiles FROM anon;
REVOKE UPDATE ON public.user_profiles FROM authenticated;
REVOKE DELETE ON public.user_profiles FROM authenticated;

GRANT UPDATE (full_name, language, first_login_at, updated_at)
  ON public.user_profiles TO authenticated;
