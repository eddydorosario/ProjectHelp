/*
  # Create website_content table

  ## Purpose
  Stores all editable CMS content blocks for the Project HELP website,
  allowing admins to update key page text without code changes.

  ## New Tables
  - `website_content`
    - `id` (uuid, primary key)
    - `section_key` (text, unique) — machine identifier e.g. "homepage_hero", "over_ons_intro"
    - `title` (text) — main heading for this content block
    - `subtitle` (text) — secondary heading or subheading
    - `content` (text) — body/paragraph text (may be multi-line)
    - `button_text` (text) — primary CTA button label
    - `button_link` (text) — primary CTA button href
    - `button_2_text` (text) — secondary CTA button label
    - `button_2_link` (text) — secondary CTA button href
    - `image_url` (text) — optional image/background URL
    - `visible` (boolean) — whether this block is active/used
    - `updated_at` (timestamptz) — auto-updated timestamp

  ## Security
  - RLS enabled; anonymous users can SELECT visible rows (public content)
  - Authenticated users (admin) can do full CRUD
*/

CREATE TABLE IF NOT EXISTS website_content (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key   text UNIQUE NOT NULL,
  title         text NOT NULL DEFAULT '',
  subtitle      text NOT NULL DEFAULT '',
  content       text NOT NULL DEFAULT '',
  button_text   text NOT NULL DEFAULT '',
  button_link   text NOT NULL DEFAULT '',
  button_2_text text NOT NULL DEFAULT '',
  button_2_link text NOT NULL DEFAULT '',
  image_url     text NOT NULL DEFAULT '',
  visible       boolean NOT NULL DEFAULT true,
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- Auto-update updated_at on every row change
CREATE OR REPLACE FUNCTION update_website_content_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS website_content_updated_at ON website_content;
CREATE TRIGGER website_content_updated_at
  BEFORE UPDATE ON website_content
  FOR EACH ROW EXECUTE FUNCTION update_website_content_timestamp();

-- RLS
ALTER TABLE website_content ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read visible content"
  ON website_content FOR SELECT
  TO anon
  USING (visible = true);

CREATE POLICY "Authenticated can read all content"
  ON website_content FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated can insert content"
  ON website_content FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated can update content"
  ON website_content FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated can delete content"
  ON website_content FOR DELETE
  TO authenticated
  USING (true);

-- Seed default content rows
INSERT INTO website_content (section_key, title, subtitle, content, button_text, button_link, button_2_text, button_2_link, visible) VALUES
  (
    'homepage_hero',
    'Sommige gevechten zie je niet.',
    'Project HELP',
    'Wij oordelen niet maar helpen. Een veilige plek voor jouw verhaal, jouw gevoel, jouw groei.',
    'Praat met ons',
    '/contact',
    'Hidden Battles',
    '/verborgen-gevechten',
    true
  ),
  (
    'homepage_intro',
    'Je hoeft het niet alleen te dragen.',
    'Voor jou',
    'Project HELP is een veilige, oordeelvrije plek voor jongeren die worstelen met dingen die van buiten misschien onzichtbaar lijken — angst, eenzaamheid, identiteit, thuis, de toekomst.',
    '',
    '',
    '',
    '',
    true
  ),
  (
    'over_ons_hero',
    'Wij geloven dat achter gedrag vaak een verhaal zit.',
    'Over Project HELP',
    'Project HELP ondersteunt jongeren en gezinnen op het gebied van mentale welzijn, persoonlijke groei en maatschappelijke ontwikkeling.',
    'Bekijk verhalen',
    '/verborgen-gevechten',
    'Workshop aanvragen',
    '/groei',
    true
  ),
  (
    'over_ons_wat_is',
    'Wat is Project HELP?',
    'Wie wij zijn',
    'Project HELP is een initiatief van JvO (Jeugdgroep van Oranje) dat jongeren en gezinnen ondersteunt op het gebied van mentale welzijn, persoonlijke groei en maatschappelijke ontwikkeling.

Wij geloven dat achter gedrag vaak een verhaal zit. Daarom kijken wij niet alleen naar problemen, maar vooral naar de persoon, de talenten en de toekomst daarachter.

Project HELP helpt jongeren om sterker in het leven te staan — mentaal, sociaal en praktisch.',
    '',
    '',
    '',
    '',
    true
  ),
  (
    'over_ons_aanpak',
    'Onze aanpak',
    'Werkwijze',
    'Project HELP werkt op een toegankelijke en praktische manier. Geen moeilijke theorieën, maar echte gesprekken, echte situaties en echte ondersteuning.',
    '',
    '',
    '',
    '',
    true
  ),
  (
    'over_ons_jvo',
    'Project HELP is een initiatief van JvO',
    'JvO · Jeugdgroep van Oranje',
    'Project HELP is een initiatief van JvO (Jeugdgroep van Oranje), waarbij geloof, hoop, verbinding en zorg voor mensen centraal staan.

Wij geloven dat iedereen gezien, gehoord en ondersteund verdient te worden — ongeacht achtergrond of situatie.',
    '',
    '',
    '',
    '',
    true
  ),
  (
    'over_ons_waarom',
    'Waarom doen wij dit?',
    'Onze motivatie',
    'Veel jongeren ervaren stress, prestatiedruk, eenzaamheid, sociale druk en mentale vermoeidheid. Daarom willen wij jongeren helpen om rust te vinden, sterker te worden, ondersteuning te ervaren en opnieuw perspectief te zien.',
    '',
    '',
    '',
    '',
    true
  ),
  (
    'over_ons_samenwerkingen',
    'Samenwerkingen',
    'Impact',
    'Project HELP werkt samen met organisaties die ook geloven in de kracht van jongeren.',
    '',
    '',
    '',
    '',
    true
  ),
  (
    'workshop_cta',
    'Workshop aanvragen?',
    'Workshops',
    'Bent u een school, organisatie of gemeente? Neem contact op en ontdek wat Project HELP voor uw jongeren kan betekenen.',
    'Neem contact op',
    '/contact',
    'Bekijk workshops',
    '/groei',
    true
  ),
  (
    'contact_info',
    'Neem contact op',
    'Contact',
    'Heb je vragen of wil je een workshop aanvragen? Wij horen graag van je.',
    'Stuur een bericht',
    '/contact',
    '',
    '',
    true
  ),
  (
    'motto',
    'Wij oordelen niet maar helpen.',
    'Project HELP',
    'Een veilige plek voor iedereen.',
    '',
    '',
    '',
    '',
    true
  ),
  (
    'mission',
    'Onze missie',
    'Missie',
    'Project HELP gelooft dat ieder kind het recht heeft op een eerlijke kans — ongeacht achtergrond, situatie of omstandigheid. Wij zijn er voor de jongere, niet voor het probleem.',
    '',
    '',
    '',
    '',
    true
  ),
  (
    'footer_text',
    'Project HELP',
    '',
    'Een initiatief van JvO (Jeugdgroep van Oranje). Wij oordelen niet maar helpen.',
    '',
    '',
    '',
    '',
    true
  ),
  (
    'homepage_cta',
    'Klaar om te praten?',
    'Contact',
    'Je hoeft geen reden te hebben. Je hoeft het niet uit te kunnen leggen. Je mag gewoon beginnen.',
    'Start het gesprek',
    '/contact',
    'Hidden Battles',
    '/verborgen-gevechten',
    true
  ),
  (
    'partner_impact',
    'Samenwerkingen & impact',
    'Partners',
    'Project HELP werkt samen met scholen, de GGD, de Johan Cruyff Foundation, Bibliotheek Almere, jongerenwerk en gemeenten.',
    '',
    '',
    '',
    '',
    true
  )
ON CONFLICT (section_key) DO NOTHING;
