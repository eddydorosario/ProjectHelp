ALTER TABLE help_wall_posts
  ADD COLUMN IF NOT EXISTS template        text NOT NULL DEFAULT 'quote_only',
  ADD COLUMN IF NOT EXISTS highlight_word  text,
  ADD COLUMN IF NOT EXISTS background_theme text NOT NULL DEFAULT 'space',
  ADD COLUMN IF NOT EXISTS text_position   text NOT NULL DEFAULT 'bottom',
  ADD COLUMN IF NOT EXISTS text_color      text NOT NULL DEFAULT 'white',
  ADD COLUMN IF NOT EXISTS accent_color    text NOT NULL DEFAULT 'orange';
