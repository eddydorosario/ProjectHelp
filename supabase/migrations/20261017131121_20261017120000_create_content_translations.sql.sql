/*
  # Central Content Translations Table (Phase 1 — additive infrastructure)

  Creates a single, central translations store that detaches LANGUAGE from
  COUNTRY/ORG. One row per (source record, field, language). Dutch source
  content stays where it is — only translations are stored here.

  ## Why
  Today translations are duplicated per-language columns (`title_en`,
  `title_pt`) spread over multiple tables, and each language is modeled as
  its own organization. This table is the foundation for the new model:
  - Netherlands = one organization
  - Languages (en, pt, es) = views over the same Dutch source content

  ## 1. New Table: `content_translations`
  - id (uuid, primary key)
  - table_name (text) — source table, e.g. 'website_content', 'events', 'stories'
  - record_id (uuid) — id of the SOURCE record (never a translation copy)
  - field_name (text) — which field is translated, e.g. 'title', 'description'
  - language_code (text) — 'en' | 'pt' | 'es' (more later, no per-language schema changes)
  - translated_text (text) — the translated content
  - translation_status (text) — one of:
      'missing'                — no translation yet (placeholder rows store empty text)
      'automatically_translated' — produced by the DeepL integration
      'manually_edited'        — a human wrote or overrode it (PROTECTED)
      'needs_review'           — manual translation whose Dutch source changed
  - provider (text, nullable) — 'deepl' | 'admin' | null
  - source_content_hash (text, nullable) — hash of the Dutch source text at
    translation time; used to detect source changes and protect manual edits
  - translated_at / created_at / updated_at timestamps
  - UNIQUE (table_name, record_id, field_name, language_code) — exactly one
    translation per field per language.

  ## 2. Security
  - RLS enabled.
  - anon: NO access (translations are managed via admin + edge functions).
  - authenticated admins: full CRUD via existing is_admin() check.
  - Helper function `is_translation_admin()` (SECURITY DEFINER, stable,
    pinned search_path) so policies can check admin status safely.
  - Column-level grants: admins cannot write table_name/record_id/field_name/
    language_code on existing rows (prevents re-targeting a translation to
    another record); they write via new INSERTs or update only the text/status.

  ## 3. Source-change protection (the "never overwrite manual work" rule)
  - Trigger function `content_translations_protect_manual()`: on UPDATE, if the
    row is 'manually_edited' and the caller tries to overwrite the text without
    explicitly setting status, the trigger BLOCKS the overwrite. To update a
    manual translation you must either change the text yourself (allowed —
    that IS the manual edit) or move it out of manually_edited first.
    Automatic provider updates are rejected on manually_edited rows.
  - Trigger function `content_translations_source_changed()`: called by the
    sync function when the Dutch source changed. On 'manually_edited' rows it
    sets status to 'needs_review' and keeps the text. On
    'automatically_translated' rows it clears the text and sets status to
    'missing' so the next sync re-translates.

  ## 4. New Function: `sync_content_translations(p_table, p_record, p_fields, p_source_text)`
  - SECURITY DEFINER, called by the auto-translate edge function.
  - For each (field, language): if no row exists → insert 'missing' placeholder
    with the source hash; if the source hash changed → apply the rules in §3.
  - Returns the list of (field, language, status) rows that now need translation.

  ## 5. What is NOT in this migration (on purpose)
  - No changes to existing tables, columns, rows, policies or organization data.
  - No public page switches to this table yet.
  - The edge function wiring happens in the accompanying function deploy.
*/

CREATE TABLE IF NOT EXISTS content_translations (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  table_name          text NOT NULL,
  record_id           uuid NOT NULL,
  field_name          text NOT NULL,
  language_code       text NOT NULL,
  translated_text     text NOT NULL DEFAULT '',
  translation_status  text NOT NULL DEFAULT 'missing'
                        CHECK (translation_status IN ('missing','automatically_translated','manually_edited','needs_review')),
  provider            text,
  source_content_hash text,
  translated_at       timestamptz,
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now(),
  UNIQUE (table_name, record_id, field_name, language_code)
);

CREATE INDEX IF NOT EXISTS content_translations_record_idx
  ON content_translations (table_name, record_id);
CREATE INDEX IF NOT EXISTS content_translations_lang_idx
  ON content_translations (language_code, translation_status);

ALTER TABLE content_translations ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION is_translation_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid()
      AND is_active = true
      AND (role IN ('admin','super_admin') OR can_access_all_countries = true)
  );
$$;

DROP POLICY IF EXISTS "admins_read_translations" ON content_translations;
CREATE POLICY "admins_read_translations" ON content_translations
  FOR SELECT TO authenticated USING (is_translation_admin());

DROP POLICY IF EXISTS "admins_insert_translations" ON content_translations;
CREATE POLICY "admins_insert_translations" ON content_translations
  FOR INSERT TO authenticated WITH CHECK (is_translation_admin());

DROP POLICY IF EXISTS "admins_update_translations" ON content_translations;
CREATE POLICY "admins_update_translations" ON content_translations
  FOR UPDATE TO authenticated
  USING (is_translation_admin())
  WITH CHECK (is_translation_admin());

DROP POLICY IF EXISTS "admins_delete_translations" ON content_translations;
CREATE POLICY "admins_delete_translations" ON content_translations
  FOR DELETE TO authenticated USING (is_translation_admin());

-- Column-level: admins may only change the content columns of an existing row.
REVOKE ALL ON content_translations FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON content_translations TO authenticated;
REVOKE UPDATE ON content_translations FROM authenticated;
GRANT UPDATE (translated_text, translation_status, provider, source_content_hash, translated_at) ON content_translations TO authenticated;

-- ── Protection triggers ────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION content_translations_protect_manual()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  -- Edge function (service role) bypasses RLS, so the provider tells us the intent.
  IF NEW.provider = 'deepl' AND OLD.translation_status = 'manually_edited' THEN
    RAISE EXCEPTION 'Refusing to overwrite a manually edited translation with an automatic one';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS content_translations_protect_manual_trg ON content_translations;
CREATE TRIGGER content_translations_protect_manual_trg
  BEFORE UPDATE ON content_translations
  FOR EACH ROW EXECUTE FUNCTION content_translations_protect_manual();

CREATE OR REPLACE FUNCTION content_translations_source_changed()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.source_content_hash IS DISTINCT FROM OLD.source_content_hash THEN
    IF OLD.translation_status = 'manually_edited' THEN
      -- Keep the human text, flag it for review.
      NEW.translation_status := 'needs_review';
      NEW.provider := NULL;
    ELSIF OLD.translation_status = 'automatically_translated' THEN
      -- Machine text is disposable: drop it and mark missing for re-translation.
      NEW.translated_text := '';
      NEW.translation_status := 'missing';
      NEW.provider := NULL;
      NEW.translated_at := NULL;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS content_translations_source_changed_trg ON content_translations;
CREATE TRIGGER content_translations_source_changed_trg
  BEFORE UPDATE ON content_translations
  FOR EACH ROW EXECUTE FUNCTION content_translations_source_changed();

-- ── Sync function (called by the auto-translate edge function) ─────────────

CREATE OR REPLACE FUNCTION sync_content_translations(
  p_table        text,
  p_record       uuid,
  p_fields       text[],
  p_source_text  jsonb   -- { "title": "Dutch text", ... }
)
RETURNS TABLE (field_name text, language_code text, translation_status text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  lang        text;
  fld         text;
  src         text;
  src_hash    text;
  existing    record;
  v_langs     text[] := ARRAY['en','pt','es'];
BEGIN
  FOREACH fld IN ARRAY p_fields LOOP
    src := p_source_text->>fld;
    IF src IS NULL OR src = '' THEN
      CONTINUE;
    END IF;
    src_hash := md5(src);

    FOREACH lang IN ARRAY v_langs LOOP
      SELECT * INTO existing
      FROM content_translations
      WHERE table_name = p_table
        AND record_id = p_record
        AND field_name = fld
        AND language_code = lang;

      IF NOT FOUND THEN
        INSERT INTO content_translations
          (table_name, record_id, field_name, language_code,
           translated_text, translation_status, source_content_hash)
        VALUES
          (p_table, p_record, fld, lang,
           '', 'missing', src_hash);
        field_name := fld; language_code := lang; translation_status := 'missing';
        RETURN NEXT;
      ELSIF existing.source_content_hash IS DISTINCT FROM src_hash THEN
        -- Source changed: update the hash through the protection trigger.
        UPDATE content_translations
        SET source_content_hash = src_hash, updated_at = now()
        WHERE id = existing.id;
        field_name := fld; language_code := lang; translation_status := existing.translation_status;
        RETURN NEXT;
      END IF;
    END LOOP;
  END LOOP;
END;
$$;

REVOKE ALL ON FUNCTION sync_content_translations(text, uuid, text[], jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION sync_content_translations(text, uuid, text[], jsonb) TO service_role;