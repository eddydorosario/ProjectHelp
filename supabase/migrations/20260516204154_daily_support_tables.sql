/*
  # Daily Support System — Phase 3

  ## New Tables

  ### daily_tips
  Stores the curated support cards shown to users.
  - `id` — uuid primary key
  - `content` — the card text in Dutch
  - `category` — emotional category (encouragement | reflection | discipline | hope | focus | rest | strength)
  - `active` — whether the tip is currently shown
  - `created_at`

  ### mood_check_results
  Anonymously records which mood a user selected and when.
  No user identity is stored — only mood slug and timestamp.
  - `id` — uuid primary key
  - `mood` — the selected mood slug
  - `created_at`

  ## Security
  - RLS enabled on both tables
  - daily_tips: public SELECT (tips are not sensitive)
  - mood_check_results: public INSERT (anonymous logging), no SELECT for public
*/

-- ── daily_tips ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS daily_tips (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content     text NOT NULL,
  category    text NOT NULL DEFAULT 'encouragement'
              CHECK (category IN ('encouragement','reflection','discipline','hope','focus','rest','strength')),
  active      boolean NOT NULL DEFAULT true,
  created_at  timestamptz DEFAULT now()
);

ALTER TABLE daily_tips ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active tips"
  ON daily_tips FOR SELECT
  USING (active = true);

-- ── mood_check_results ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS mood_check_results (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mood        text NOT NULL,
  created_at  timestamptz DEFAULT now()
);

ALTER TABLE mood_check_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert a mood result"
  ON mood_check_results FOR INSERT
  WITH CHECK (true);

-- ── Seed daily_tips with initial content ─────────────────────────────────────
INSERT INTO daily_tips (content, category) VALUES
  ('Je hoeft niet alles tegelijk te dragen.', 'encouragement'),
  ('Kleine stappen zijn ook vooruitgang.', 'encouragement'),
  ('Rust nemen is geen zwakte — het is wijsheid.', 'rest'),
  ('Je bent meer dan je moeilijkste dag.', 'hope'),
  ('Eén ding tegelijk. Dat is genoeg.', 'focus'),
  ('Het is oké om even niet oké te zijn.', 'encouragement'),
  ('Wat jij voelt is echt. En het mag er zijn.', 'reflection'),
  ('Vandaag hoef je alleen maar aanwezig te zijn.', 'rest'),
  ('Je groei ziet er niet altijd spectaculair uit — maar het is nog steeds groei.', 'reflection'),
  ('Iemand om je heen denkt aan je, ook als je dat niet voelt.', 'hope'),
  ('Moed is niet de afwezigheid van angst — het is ondanks de angst doorgaan.', 'strength'),
  ('Jij verdient net zoveel zorg als jij aan anderen geeft.', 'reflection'),
  ('Soms is stoppen met proberen ook een keuze. En dat is oké.', 'rest'),
  ('Je bent niet je gedachten. Je bent degene die ze observeert.', 'reflection'),
  ('Elke dag dat je opstaat is al een overwinning.', 'discipline')
ON CONFLICT DO NOTHING;
