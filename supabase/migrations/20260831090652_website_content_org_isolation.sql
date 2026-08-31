/*
# Website Content Organization Isolation

## Purpose
Isolates website_content rows per country/organization so that Portugal and
Netherlands (and future countries) each have their own editable content rows.
Previously all countries shared the same rows, allowing cross-country edits.

## Changes

### 1. New Columns on `website_content`
- `country` (text, NOT NULL, default 'NL') — ISO country code
- `organization_id` (text, NOT NULL, default 'project-help-nl') — org scope

### 2. Backfill Existing Rows
All 16 existing rows are the current Netherlands content. They are backfilled
with country='NL', organization_id='project-help-nl'. No content fields are
changed.

### 3. Unique Constraint
A unique constraint on (section_key, organization_id) ensures each org has
at most one row per section_key.

### 4. Portugal Content Rows
For each existing NL section_key, a Portugal row is created with:
- country = 'PT'
- organization_id = 'project-help-pt'
- Base fields (title, subtitle, content, button_text, button_2_text) copied
  from the NL row's *_pt columns if non-null, otherwise left empty (the
  frontend's cms() helper falls back to locale files / hardcoded fallbacks).
- Links and image_url copied from NL (shared assets, not language-specific).
- visible flag copied from NL row.
- The *_pt and *_en translation columns on PT rows are set to NULL since the
  base fields now hold the Portuguese content directly.

### 5. RLS Policies (org-scoped)
Replaces the existing policies with organization-aware policies:
- SELECT (public): anon can read visible rows; authenticated admins can read
  their own org's rows (or all rows if super_admin / can_access_all_countries).
- INSERT: staff admins can insert rows for their own org (or any if global).
- UPDATE: staff admins can update rows for their own org (or any if global).
- DELETE: staff admins can delete rows for their own org (or any if global).

### 6. Index
Added an index on (organization_id, section_key) for query performance.

## Important Notes
- No existing content is deleted or modified.
- The *_pt and *_en columns are NOT removed (kept for compatibility).
- Netherlands content remains byte-for-byte identical.
- Portugal content starts empty for text fields (all *_pt were NULL), so the
  public site will use locale file fallbacks until a Portugal editor fills them.
*/