/*
# Help Wall: Allow authenticated users to insert with any status

## Summary
The original INSERT policy on help_wall_posts required `status = 'pending'`
for all roles (anon + authenticated). This blocked admins from creating
posts with `status = 'approved'` directly via the admin creator page.

This migration adds a separate INSERT policy for authenticated users that
allows any status, while keeping the anon INSERT policy restricted to
`status = 'pending'` (so public visitors can only submit pending posts).

## Security
- anon role: can still only insert rows with status = 'pending' (unchanged)
- authenticated role: can insert rows with any status (new)
- No other policy changes
*/

DROP POLICY IF EXISTS "insert_help_wall_posts" ON help_wall_posts;
DROP POLICY IF EXISTS "insert_help_wall_posts_anon" ON help_wall_posts;
DROP POLICY IF EXISTS "insert_help_wall_posts_authenticated" ON help_wall_posts;

-- anon: only pending submissions
CREATE POLICY "insert_help_wall_posts_anon" ON help_wall_posts FOR INSERT
  TO anon WITH CHECK (status = 'pending');

-- authenticated: any status (for admin creator)
CREATE POLICY "insert_help_wall_posts_authenticated" ON help_wall_posts FOR INSERT
  TO authenticated WITH CHECK (true);
