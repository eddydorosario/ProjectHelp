/*
# Create Portugal website_content rows

For each existing NL section_key, create a matching PT row.
- Base text fields (title, subtitle, content, button_text, button_2_text):
  use the NL row's *_pt value if non-null, otherwise empty string.
- Links (button_link, button_2_link) and image_url: copied from NL (shared assets).
- visible: copied from NL row.
- *_pt and *_en columns on PT rows: set to NULL (base fields hold the content).
- country = 'PT', organization_id = 'project-help-pt'.

Uses ON CONFLICT to be idempotent.
*/
INSERT INTO website_content (
  section_key,
  title, subtitle, content, button_text, button_link,
  button_2_text, button_2_link, image_url, visible,
  title_en, subtitle_en, content_en, button_text_en, button_2_text_en,
  title_pt, subtitle_pt, content_pt, button_text_pt, button_2_text_pt,
  country, organization_id
)
SELECT
  nl.section_key,
  COALESCE(NULLIF(nl.title_pt, ''), ''),
  COALESCE(NULLIF(nl.subtitle_pt, ''), ''),
  COALESCE(NULLIF(nl.content_pt, ''), ''),
  COALESCE(NULLIF(nl.button_text_pt, ''), ''),
  nl.button_link,
  COALESCE(NULLIF(nl.button_2_text_pt, ''), ''),
  nl.button_2_link,
  nl.image_url,
  nl.visible,
  NULL, NULL, NULL, NULL, NULL,
  NULL, NULL, NULL, NULL, NULL,
  'PT', 'project-help-pt'
FROM website_content nl
WHERE nl.organization_id = 'project-help-nl'
ON CONFLICT (section_key, organization_id) DO NOTHING;