INSERT INTO site_modules (id, slug, label, enabled, updated_at)
VALUES (
  gen_random_uuid(),
  'help_wall',
  'Help Wall',
  false,
  now()
)
ON CONFLICT (slug) DO NOTHING;
