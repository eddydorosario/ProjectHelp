/*
# HelpWall Motion Settings Seed

## Purpose
Stores admin-configurable motion settings for the public HelpWall living canvas
(speed, card density, spawn interval, star visibility) as a single row in the
existing `website_content` table, reusing the existing CMS infrastructure.

## Changes
- Inserts one row with `section_key = 'helpwall_settings'` into `website_content`.
- The `content` column holds a JSON string with the default settings.
- RLS already allows anon to SELECT visible rows and authenticated to UPDATE,
  so no new policies or tables are needed.

## Default values (stored as JSON in `content`)
- speed: "normal"        (slow | normal | fast | custom)
- speedCustom: 30       (seconds, used only when speed = "custom")
- density: "balanced"   (calm | balanced | full)
- spawnInterval: 4.5    (seconds between new card spawns per lane)
- stars: "subtle"        (off | subtle | visible)

## Security
- No new tables or policies. Existing `website_content` RLS covers this row:
  - anon can SELECT (visible = true)
  - authenticated can SELECT / INSERT / UPDATE / DELETE
*/

INSERT INTO website_content (section_key, title, subtitle, content, visible)
VALUES (
  'helpwall_settings',
  'Help Wall Instellingen',
  '',
  '{"speed":"normal","speedCustom":30,"density":"balanced","spawnInterval":4.5,"stars":"subtle"}',
  true
)
ON CONFLICT (section_key) DO NOTHING;
