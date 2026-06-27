-- ============================================================
-- Sprint 2D Phase 1 — Organization Isolation Foundation
--
-- Adds indexes on organization_id for all content tables.
-- No policy changes. No data changes. Pure performance foundation
-- for the org-filtered queries that Phase 2 will introduce.
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_stories_org_id
  ON stories(organization_id);

CREATE INDEX IF NOT EXISTS idx_workshops_org_id
  ON workshops(organization_id);

CREATE INDEX IF NOT EXISTS idx_events_org_id
  ON events(organization_id);

CREATE INDEX IF NOT EXISTS idx_gallery_albums_org_id
  ON gallery_albums(organization_id);

CREATE INDEX IF NOT EXISTS idx_ide_events_org_id
  ON ide_events(organization_id);

CREATE INDEX IF NOT EXISTS idx_user_profiles_org_id
  ON user_profiles(organization_id);
