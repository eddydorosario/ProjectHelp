-- Add category column to help_wall_posts
ALTER TABLE help_wall_posts ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'hoop';
