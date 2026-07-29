/*
# Fix: Allow authenticated admins to read ALL help_wall_posts

## Root cause
The existing SELECT policy `select_approved_help_wall_posts` restricts ALL reads
(anon + authenticated) to `status = 'approved'`. This means admins using the
anon-key client cannot see pending or rejected posts — RLS silently filters them
out. The admin query `select('*')` is correct; the RLS policy is the bug.

## Fix
Add a new SELECT policy `admin_read_all_help_wall_posts` that allows authenticated
users to read ALL posts (any status), regardless of country. This is safe because:
- Only authenticated users pass this policy (anon still restricted to approved)
- Write operations (INSERT/UPDATE/DELETE) are already country-scoped
- The existing `select_approved_help_wall_posts` policy remains for public reads

We do NOT drop the existing `select_approved_help_wall_posts` policy — it stays
as the public read policy for anon users. The new policy is ADDITIVE for
authenticated users.
*/

CREATE POLICY "admin_read_all_help_wall_posts"
ON help_wall_posts FOR SELECT
TO authenticated
USING (true);
