/*
  # Harden the Help Wall posts, likes and moderation rules

  1. Posts
    - Removed the blanket `ALL ... USING (true)` policy that let any signed-in
      account read, edit and delete every post in every country.
    - Signed-in inserts must be `pending` unless the caller moderates that country.
    - Reading unmoderated posts now requires being a moderator for that country.
  2. Likes
    - Like counters are recomputed from the like rows instead of being blindly
      incremented, so the counter cannot be inflated by calling the function.
    - Direct client writes to the like table are replaced by two functions that
      only touch the caller's own (post, visitor) pair; the table is no longer
      readable by anonymous visitors, so visitor ids cannot be harvested.
*/

-- 1. Posts ---------------------------------------------------------------------

DROP POLICY IF EXISTS "Allow authenticated manage help wall posts" ON public.help_wall_posts;
DROP POLICY IF EXISTS "admin_read_all_help_wall_posts" ON public.help_wall_posts;
DROP POLICY IF EXISTS "Allow public read approved help wall posts" ON public.help_wall_posts;
DROP POLICY IF EXISTS "insert_help_wall_posts_authenticated" ON public.help_wall_posts;

CREATE POLICY "moderator_read_all_help_wall_posts"
  ON public.help_wall_posts FOR SELECT
  TO authenticated
  USING (public.is_helpwall_admin(country_code));

CREATE POLICY "insert_help_wall_posts_authenticated"
  ON public.help_wall_posts FOR INSERT
  TO authenticated
  WITH CHECK (status = 'pending' OR public.is_helpwall_admin(country_code));

-- 2. Likes ---------------------------------------------------------------------

DROP POLICY IF EXISTS "Allow authenticated manage help wall likes" ON public.help_wall_likes;
DROP POLICY IF EXISTS "delete_help_wall_likes" ON public.help_wall_likes;
DROP POLICY IF EXISTS "Allow public insert help wall likes" ON public.help_wall_likes;
DROP POLICY IF EXISTS "insert_help_wall_likes" ON public.help_wall_likes;
DROP POLICY IF EXISTS "Allow public read help wall likes" ON public.help_wall_likes;
DROP POLICY IF EXISTS "select_help_wall_likes" ON public.help_wall_likes;

CREATE POLICY "moderator_read_help_wall_likes"
  ON public.help_wall_likes FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.help_wall_posts hwp
    WHERE hwp.id = help_wall_likes.post_id
      AND public.is_helpwall_admin(hwp.country_code)
  ));

REVOKE SELECT, INSERT, UPDATE, DELETE ON public.help_wall_likes FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.help_wall_likes FROM authenticated;

CREATE UNIQUE INDEX IF NOT EXISTS help_wall_likes_post_visitor_key
  ON public.help_wall_likes (post_id, visitor_id);

-- Counter is derived, never accumulated.
CREATE OR REPLACE FUNCTION public.increment_help_wall_likes(post_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  UPDATE help_wall_posts p
  SET likes_count = (SELECT count(*) FROM help_wall_likes l WHERE l.post_id = p.id)
  WHERE p.id = increment_help_wall_likes.post_id;
$$;

CREATE OR REPLACE FUNCTION public.decrement_help_wall_likes(post_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  UPDATE help_wall_posts p
  SET likes_count = (SELECT count(*) FROM help_wall_likes l WHERE l.post_id = p.id)
  WHERE p.id = decrement_help_wall_likes.post_id;
$$;

CREATE OR REPLACE FUNCTION public.like_help_wall_post(p_post_id uuid, p_visitor_id text)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_count integer;
BEGIN
  IF p_visitor_id IS NULL OR length(trim(p_visitor_id)) < 8 OR length(p_visitor_id) > 64 THEN
    RAISE EXCEPTION 'invalid visitor';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM help_wall_posts WHERE id = p_post_id AND status = 'approved'
  ) THEN
    RAISE EXCEPTION 'post not available';
  END IF;

  INSERT INTO help_wall_likes (post_id, visitor_id)
  VALUES (p_post_id, p_visitor_id)
  ON CONFLICT (post_id, visitor_id) DO NOTHING;

  SELECT count(*) INTO v_count FROM help_wall_likes WHERE post_id = p_post_id;
  UPDATE help_wall_posts SET likes_count = v_count WHERE id = p_post_id;
  RETURN v_count;
END;
$$;

CREATE OR REPLACE FUNCTION public.unlike_help_wall_post(p_post_id uuid, p_visitor_id text)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_count integer;
BEGIN
  IF p_visitor_id IS NULL OR length(trim(p_visitor_id)) < 8 OR length(p_visitor_id) > 64 THEN
    RAISE EXCEPTION 'invalid visitor';
  END IF;

  DELETE FROM help_wall_likes
  WHERE post_id = p_post_id AND visitor_id = p_visitor_id;

  SELECT count(*) INTO v_count FROM help_wall_likes WHERE post_id = p_post_id;
  UPDATE help_wall_posts SET likes_count = v_count WHERE id = p_post_id;
  RETURN v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.increment_help_wall_likes(uuid) FROM public, anon, authenticated;
REVOKE ALL ON FUNCTION public.decrement_help_wall_likes(uuid) FROM public, anon, authenticated;
REVOKE ALL ON FUNCTION public.like_help_wall_post(uuid, text) FROM public;
REVOKE ALL ON FUNCTION public.unlike_help_wall_post(uuid, text) FROM public;
GRANT EXECUTE ON FUNCTION public.like_help_wall_post(uuid, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.unlike_help_wall_post(uuid, text) TO anon, authenticated;

-- Repair any counters that drifted from the like rows.
UPDATE public.help_wall_posts p
SET likes_count = (SELECT count(*) FROM public.help_wall_likes l WHERE l.post_id = p.id)
WHERE likes_count <> (SELECT count(*) FROM public.help_wall_likes l WHERE l.post_id = p.id);
