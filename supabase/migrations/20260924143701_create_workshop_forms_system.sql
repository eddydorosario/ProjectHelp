/*
# Workshop Forms System

## Purpose
A reusable form-builder system for Project HELP workshops. Admins create forms with custom questions,
parents fill them publicly, admins review responses. One starter form ("pesten-vervolg") is seeded.

## New Tables

1. `workshop_forms` — the form definition
   - `id` (uuid PK)
   - `title` (text) — form title
   - `description` (text) — intro text for parents
   - `slug` (text unique) — public URL slug, e.g. "pesten-vervolg"
   - `status` (text) — 'draft' | 'active' | 'closed'
   - `closing_date` (timestamptz, nullable) — auto-close after this date
   - `thank_you_text` (text) — shown after submission
   - `closed_text` (text) — shown when form is closed
   - `allow_anonymous` (boolean, default true)
   - `created_at`, `updated_at` (timestamptz)

2. `workshop_form_questions` — questions within a form
   - `id` (uuid PK)
   - `form_id` (uuid FK → workshop_forms, cascade delete)
   - `question_text` (text)
   - `help_text` (text, nullable) — short explanation
   - `question_type` (text) — 'short_text' | 'long_text' | 'single_choice' | 'multiple_choice' | 'yes_no' | 'dropdown' | 'info_text'
   - `required` (boolean, default false)
   - `sort_order` (int, default 0)
   - `has_other` (boolean, default false) — show "Iets anders" free-text field
   - `created_at` (timestamptz)

3. `workshop_form_options` — answer choices for choice-type questions
   - `id` (uuid PK)
   - `question_id` (uuid FK → workshop_form_questions, cascade delete)
   - `option_text` (text)
   - `sort_order` (int, default 0)

4. `workshop_form_submissions` — one per respondent
   - `id` (uuid PK)
   - `form_id` (uuid FK → workshop_forms, cascade delete)
   - `created_at` (timestamptz)

5. `workshop_form_answers` — individual answers
   - `id` (uuid PK)
   - `submission_id` (uuid FK → workshop_form_submissions, cascade delete)
   - `question_id` (uuid FK → workshop_form_questions, cascade delete)
   - `answer_text` (text, nullable) — for text answers
   - `selected_options` (text[], nullable) — for choice answers (array of option texts)
   - `other_text` (text, nullable) — free text when "Iets anders" selected

## Security (RLS)

- `workshop_forms`: admins full CRUD; anon/authenticated can SELECT only active forms
- `workshop_form_questions`: admins full CRUD; anon/authenticated can SELECT
- `workshop_form_options`: admins full CRUD; anon/authenticated can SELECT
- `workshop_form_submissions`: admins full CRUD; anon/authenticated can INSERT only
- `workshop_form_answers`: admins full CRUD; anon/authenticated can INSERT only

Admin detection uses `auth.uid()` against the `user_profiles` table `role` column
(includes 'admin' and 'super_admin' roles).

## Seed Data

One active form "Vragen voor de praktische ouderworkshop over pesten" with slug "pesten-vervolg",
7 questions, and all answer options as specified.
*/

-- =====================================================================
-- TABLES
-- =====================================================================

CREATE TABLE IF NOT EXISTS workshop_forms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  slug text UNIQUE NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','active','closed')),
  closing_date timestamptz,
  thank_you_text text NOT NULL DEFAULT 'Bedankt voor het invullen.',
  closed_text text NOT NULL DEFAULT 'Dit formulier is gesloten.',
  allow_anonymous boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS workshop_form_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  form_id uuid NOT NULL REFERENCES workshop_forms(id) ON DELETE CASCADE,
  question_text text NOT NULL,
  help_text text,
  question_type text NOT NULL DEFAULT 'short_text' CHECK (question_type IN ('short_text','long_text','single_choice','multiple_choice','yes_no','dropdown','info_text')),
  required boolean NOT NULL DEFAULT false,
  sort_order int NOT NULL DEFAULT 0,
  has_other boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS workshop_form_options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id uuid NOT NULL REFERENCES workshop_form_questions(id) ON DELETE CASCADE,
  option_text text NOT NULL,
  sort_order int NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS workshop_form_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  form_id uuid NOT NULL REFERENCES workshop_forms(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS workshop_form_answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid NOT NULL REFERENCES workshop_form_submissions(id) ON DELETE CASCADE,
  question_id uuid NOT NULL REFERENCES workshop_form_questions(id) ON DELETE CASCADE,
  answer_text text,
  selected_options text[],
  other_text text
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_wfq_form_id ON workshop_form_questions(form_id);
CREATE INDEX IF NOT EXISTS idx_wfo_question_id ON workshop_form_options(question_id);
CREATE INDEX IF NOT EXISTS idx_wfs_form_id ON workshop_form_submissions(form_id);
CREATE INDEX IF NOT EXISTS idx_wfa_submission_id ON workshop_form_answers(submission_id);
CREATE INDEX IF NOT EXISTS idx_wfa_question_id ON workshop_form_answers(question_id);

-- =====================================================================
-- HELPER: is current user an admin?
-- =====================================================================
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid()
      AND role IN ('admin', 'super_admin')
  );
$$;

-- =====================================================================
-- RLS: workshop_forms
-- =====================================================================
ALTER TABLE workshop_forms ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admin_crud_forms" ON workshop_forms;
CREATE POLICY "admin_crud_forms" ON workshop_forms
  FOR ALL TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

DROP POLICY IF EXISTS "public_read_active_forms" ON workshop_forms;
CREATE POLICY "public_read_active_forms" ON workshop_forms
  FOR SELECT TO anon, authenticated
  USING (status = 'active' AND (closing_date IS NULL OR closing_date > now()));

-- =====================================================================
-- RLS: workshop_form_questions
-- =====================================================================
ALTER TABLE workshop_form_questions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admin_crud_questions" ON workshop_form_questions;
CREATE POLICY "admin_crud_questions" ON workshop_form_questions
  FOR ALL TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

DROP POLICY IF EXISTS "public_read_questions" ON workshop_form_questions;
CREATE POLICY "public_read_questions" ON workshop_form_questions
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM workshop_forms f
      WHERE f.id = workshop_form_questions.form_id
        AND f.status = 'active'
        AND (f.closing_date IS NULL OR f.closing_date > now())
    )
  );

-- =====================================================================
-- RLS: workshop_form_options
-- =====================================================================
ALTER TABLE workshop_form_options ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admin_crud_options" ON workshop_form_options;
CREATE POLICY "admin_crud_options" ON workshop_form_options
  FOR ALL TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

DROP POLICY IF EXISTS "public_read_options" ON workshop_form_options;
CREATE POLICY "public_read_options" ON workshop_form_options
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM workshop_form_questions q
      JOIN workshop_forms f ON f.id = q.form_id
      WHERE q.id = workshop_form_options.question_id
        AND f.status = 'active'
        AND (f.closing_date IS NULL OR f.closing_date > now())
    )
  );

-- =====================================================================
-- RLS: workshop_form_submissions
-- =====================================================================
ALTER TABLE workshop_form_submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admin_crud_submissions" ON workshop_form_submissions;
CREATE POLICY "admin_crud_submissions" ON workshop_form_submissions
  FOR ALL TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

DROP POLICY IF EXISTS "public_insert_submissions" ON workshop_form_submissions;
CREATE POLICY "public_insert_submissions" ON workshop_form_submissions
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM workshop_forms f
      WHERE f.id = workshop_form_submissions.form_id
        AND f.status = 'active'
        AND (f.closing_date IS NULL OR f.closing_date > now())
    )
  );

-- =====================================================================
-- RLS: workshop_form_answers
-- =====================================================================
ALTER TABLE workshop_form_answers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admin_crud_answers" ON workshop_form_answers;
CREATE POLICY "admin_crud_answers" ON workshop_form_answers
  FOR ALL TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

DROP POLICY IF EXISTS "public_insert_answers" ON workshop_form_answers;
CREATE POLICY "public_insert_answers" ON workshop_form_answers
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM workshop_form_submissions s
      JOIN workshop_forms f ON f.id = s.form_id
      WHERE s.id = workshop_form_answers.submission_id
        AND f.status = 'active'
        AND (f.closing_date IS NULL OR f.closing_date > now())
    )
  );

-- =====================================================================
-- SEED: pesten-vervolg form
-- =====================================================================
DO $$
DECLARE
  form_id uuid;
  q1_id uuid;
  q2_id uuid;
  q3_id uuid;
  q4_id uuid;
  q5_id uuid;
  q6_id uuid;
  q7_id uuid;
BEGIN
  -- Only seed if slug doesn't exist yet
  SELECT id INTO form_id FROM workshop_forms WHERE slug = 'pesten-vervolg';
  IF form_id IS NOT NULL THEN RETURN; END IF;

  INSERT INTO workshop_forms (title, description, slug, status, thank_you_text, closed_text, allow_anonymous)
  VALUES (
    'Vragen voor de praktische ouderworkshop over pesten',
    'Tijdens de tweede bijeenkomst gaan we vooral oefenen met situaties die ouders in de praktijk tegenkomen.

Met dit korte formulier kunt u vooraf uw vragen en behoeften doorgeven. Uw antwoorden worden vertrouwelijk behandeld. Tijdens de workshop bespreken we vragen zonder namen van kinderen, ouders of scholen te noemen.',
    'pesten-vervolg',
    'active',
    'Bedankt voor het invullen.

Uw vragen helpen ons om de volgende bijeenkomst praktisch en herkenbaar te maken. Tijdens de workshop bespreken we situaties zonder namen van kinderen, ouders of scholen te noemen.

U kunt deze pagina nu sluiten.',
    'Dit formulier is gesloten.',
    true
  )
  RETURNING id INTO form_id;

  -- Q1: multiple_choice with "Iets anders"
  INSERT INTO workshop_form_questions (form_id, question_text, help_text, question_type, required, sort_order, has_other)
  VALUES (form_id, 'Waarover wilt u tijdens de workshop meer leren?', 'U mag meerdere antwoorden kiezen.', 'multiple_choice', true, 1, true)
  RETURNING id INTO q1_id;

  INSERT INTO workshop_form_options (question_id, option_text, sort_order) VALUES
    (q1_id, 'Herkennen of mijn kind wordt gepest', 1),
    (q1_id, 'Een gesprek beginnen met mijn kind', 2),
    (q1_id, 'Wat ik kan doen als mijn kind niets wil vertellen', 3),
    (q1_id, 'Samenwerken met school', 4),
    (q1_id, 'Online pesten', 5),
    (q1_id, 'Wat ik kan doen als mijn kind zelf pest', 6),
    (q1_id, 'Wat ik kan doen als mijn kind meelacht of toekijkt', 7),
    (q1_id, 'Mijn kind leren grenzen aan te geven', 8),
    (q1_id, 'Omgaan met boosheid, angst of schaamte', 9),
    (q1_id, 'Uitsluiting vanwege afkomst, taal, geloof, uiterlijk of kleding', 10),
    (q1_id, 'Iets anders', 11);

  -- Q2: long_text
  INSERT INTO workshop_form_questions (form_id, question_text, help_text, question_type, required, sort_order)
  VALUES (form_id, 'Welke situatie vindt u moeilijk?', 'Beschrijf de situatie kort. Noem geen namen van kinderen, ouders, leerkrachten of scholen.', 'long_text', true, 2)
  RETURNING id INTO q2_id;

  -- Q3: long_text
  INSERT INTO workshop_form_questions (form_id, question_text, question_type, required, sort_order)
  VALUES (form_id, 'Welke vraag zou u tijdens de workshop beantwoord willen hebben?', 'long_text', true, 3)
  RETURNING id INTO q3_id;

  -- Q4: multiple_choice with "Iets anders"
  INSERT INTO workshop_form_questions (form_id, question_text, help_text, question_type, required, sort_order, has_other)
  VALUES (form_id, 'Wat heeft u tot nu toe geprobeerd?', 'U mag meerdere antwoorden kiezen.', 'multiple_choice', true, 4, true)
  RETURNING id INTO q4_id;

  INSERT INTO workshop_form_options (question_id, option_text, sort_order) VALUES
    (q4_id, 'Met mijn kind gesproken', 1),
    (q4_id, 'Met de leerkracht of school gesproken', 2),
    (q4_id, 'Met een andere ouder gesproken', 3),
    (q4_id, 'Online berichten bewaard, geblokkeerd of gemeld', 4),
    (q4_id, 'Thuis afspraken gemaakt', 5),
    (q4_id, 'Nog niets, omdat ik niet weet hoe ik moet beginnen', 6),
    (q4_id, 'Niet van toepassing', 7),
    (q4_id, 'Iets anders', 8);

  -- Q5: multiple_choice
  INSERT INTO workshop_form_questions (form_id, question_text, help_text, question_type, required, sort_order)
  VALUES (form_id, 'Wat wilt u vooral praktisch oefenen?', 'U mag meerdere antwoorden kiezen.', 'multiple_choice', true, 5)
  RETURNING id INTO q5_id;

  INSERT INTO workshop_form_options (question_id, option_text, sort_order) VALUES
    (q5_id, 'Goede vragen stellen aan mijn kind', 1),
    (q5_id, 'Luisteren zonder direct oplossingen te geven', 2),
    (q5_id, 'Een gesprek voeren met school', 3),
    (q5_id, 'Reageren als mijn kind zegt dat het wil terugslaan', 4),
    (q5_id, 'Mijn kind helpen een grens aan te geven', 5),
    (q5_id, 'Reageren als mijn kind zelf pest', 6),
    (q5_id, 'Handelen bij online pesten', 7),
    (q5_id, 'Een concrete situatie bespreken', 8);

  -- Q6: single_choice
  INSERT INTO workshop_form_questions (form_id, question_text, question_type, required, sort_order)
  VALUES (form_id, 'Mogen wij uw vraag anoniem gebruiken als praktijksituatie?', 'single_choice', true, 6)
  RETURNING id INTO q6_id;

  INSERT INTO workshop_form_options (question_id, option_text, sort_order) VALUES
    (q6_id, 'Ja', 1),
    (q6_id, 'Nee', 2),
    (q6_id, 'Alleen in algemene vorm', 3);

  -- Q7: long_text, optional
  INSERT INTO workshop_form_questions (form_id, question_text, question_type, required, sort_order)
  VALUES (form_id, 'Is er nog iets waarmee wij rekening kunnen houden?', 'long_text', false, 7)
  RETURNING id INTO q7_id;
END $$;

-- Grant execute on helper
GRANT EXECUTE ON FUNCTION is_admin() TO authenticated, anon;
