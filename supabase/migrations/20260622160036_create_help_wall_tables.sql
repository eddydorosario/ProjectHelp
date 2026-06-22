-- Help Wall posts table
CREATE TABLE help_wall_posts (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at   timestamptz NOT NULL DEFAULT now(),
  author_name  text NOT NULL,
  organization text,
  message      text NOT NULL,
  image_url    text,
  status       text NOT NULL DEFAULT 'pending',
  likes_count  integer NOT NULL DEFAULT 0,
  source_type  text NOT NULL DEFAULT 'external',
  is_featured  boolean NOT NULL DEFAULT false
);

ALTER TABLE help_wall_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_approved_help_wall_posts" ON help_wall_posts FOR SELECT
  TO anon, authenticated USING (status = 'approved');

CREATE POLICY "insert_help_wall_posts" ON help_wall_posts FOR INSERT
  TO anon, authenticated WITH CHECK (status = 'pending');

CREATE POLICY "update_help_wall_posts" ON help_wall_posts FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "delete_help_wall_posts" ON help_wall_posts FOR DELETE
  TO authenticated USING (true);

-- Help Wall likes table
CREATE TABLE help_wall_likes (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id    uuid NOT NULL REFERENCES help_wall_posts(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  visitor_id text NOT NULL
);

ALTER TABLE help_wall_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_help_wall_likes" ON help_wall_likes FOR SELECT
  TO anon, authenticated USING (true);

CREATE POLICY "insert_help_wall_likes" ON help_wall_likes FOR INSERT
  TO anon, authenticated WITH CHECK (true);

CREATE POLICY "delete_help_wall_likes" ON help_wall_likes FOR DELETE
  TO anon, authenticated USING (true);

-- Function to increment likes safely
CREATE OR REPLACE FUNCTION increment_help_wall_likes(post_id uuid)
RETURNS void LANGUAGE sql SECURITY DEFINER AS $$
  UPDATE help_wall_posts SET likes_count = likes_count + 1 WHERE id = post_id;
$$;

CREATE OR REPLACE FUNCTION decrement_help_wall_likes(post_id uuid)
RETURNS void LANGUAGE sql SECURITY DEFINER AS $$
  UPDATE help_wall_posts SET likes_count = GREATEST(0, likes_count - 1) WHERE id = post_id;
$$;
