/*
# Help Wall Like Integrity

## Summary
Adds a unique constraint on (post_id, visitor_id) to the help_wall_likes table
so a single visitor can only like a post once. Also deduplicates any existing
duplicate likes before applying the constraint, and recalculates likes_count
on all posts to match the actual like rows.

## Changes
1. Deduplication: removes duplicate (post_id, visitor_id) rows, keeping only
   the oldest one per pair.
2. Recalculates likes_count on every help_wall_posts row to match the actual
   number of likes in help_wall_likes.
3. Adds a unique index on (post_id, visitor_id) to enforce one like per visitor
   per post at the database level.

## Security
No RLS policy changes. Existing policies remain in effect.

## Notes
- The unique index is created with `IF NOT EXISTS` for idempotency.
- The deduplication CTE is safe to re-run: it only deletes rows that are
  exact duplicates (same post_id + visitor_id, keeping the min(created_at)).
*/

-- 1. Deduplicate existing likes: keep only the oldest row per (post_id, visitor_id)
DELETE FROM help_wall_likes
WHERE id IN (
  SELECT id FROM (
    SELECT
      id,
      ROW_NUMBER() OVER (
        PARTITION BY post_id, visitor_id
        ORDER BY created_at ASC
      ) AS rn
    FROM help_wall_likes
  ) ranked
  WHERE rn > 1
);

-- 2. Recalculate likes_count to match actual like rows
UPDATE help_wall_posts p
SET likes_count = (
  SELECT COUNT(*) FROM help_wall_likes l WHERE l.post_id = p.id
);

-- 3. Add unique constraint via unique index (IF NOT EXISTS for idempotency)
CREATE UNIQUE INDEX IF NOT EXISTS help_wall_likes_post_visitor_unique
  ON help_wall_likes (post_id, visitor_id);
