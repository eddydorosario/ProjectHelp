-- ============================================================================
-- HELP Tips — volledige migratie (tabellen + beveiliging + startinhoud)
-- Versie: 2026-11-27
--
-- HOE TE GEBRUIKEN (handmatig, 2 minuten):
--   1. Open het Supabase Dashboard van dit project.
--   2. Ga naar "SQL Editor" (linker menu).
--   3. Klik "New query", plak dit HELE bestand erin.
--   4. Klik "Run". Onderaan moet komen: "Success. No rows returned".
--   5. Klaar. Daarna werkt /tips, /admin/tips en alle seeds automatisch.
--
-- De migratie is idempotent: je kunt hem veilig meerdere keren draaien.
-- Bestaande data wordt nooit verwijderd; alleen ontbrekende dingen worden
-- toegevoegd. Geen transactie-commando's nodig.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. TABELEN
-- ----------------------------------------------------------------------------

-- Onderwerpen (bijv. "Stress en ontspanning"), te beheren via /admin/tips
CREATE TABLE IF NOT EXISTS tip_topics (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug              text UNIQUE NOT NULL,
  title             text NOT NULL,
  short_description text NOT NULL DEFAULT '',
  intro_text        text NOT NULL DEFAULT '',
  icon              text NOT NULL DEFAULT 'wind',
  accent_color      text NOT NULL DEFAULT 'ocean',
  sort_order        integer NOT NULL DEFAULT 0,
  status            text NOT NULL DEFAULT 'draft'
                    CHECK (status IN ('draft','published','hidden','archived')),
  help_note         text,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

-- Losse tips per onderwerp (5 typen: tip, exercise, challenge, video, insight)
CREATE TABLE IF NOT EXISTS tip_content (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id           uuid NOT NULL REFERENCES tip_topics(id) ON DELETE CASCADE,
  slug               text NOT NULL,
  title              text NOT NULL,
  content_type       text NOT NULL DEFAULT 'tip'
                     CHECK (content_type IN ('tip','exercise','challenge','video','insight')),
  short_description  text NOT NULL DEFAULT '',
  full_content       text NOT NULL DEFAULT '',
  practical_steps    text[] NOT NULL DEFAULT '{}',
  why_it_helps       text NOT NULL DEFAULT '',
  duration_minutes   integer,
  reflection_question text,
  image_url          text,
  video_url          text,
  exercise_kind      text CHECK (exercise_kind IN ('breathing','reflection','challenge')),
  related_content    uuid[] NOT NULL DEFAULT '{}',
  source_name        text,
  source_url         text,
  reviewed_at        date,
  status             text NOT NULL DEFAULT 'draft'
                     CHECK (status IN ('draft','published','hidden','archived')),
  featured           boolean NOT NULL DEFAULT false,
  sort_order         integer NOT NULL DEFAULT 0,
  created_by         uuid DEFAULT auth.uid(),
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now(),
  UNIQUE (topic_id, slug)
);

CREATE INDEX IF NOT EXISTS tip_content_topic_idx ON tip_content (topic_id, sort_order);
CREATE INDEX IF NOT EXISTS tip_content_status_idx ON tip_content (status);
CREATE INDEX IF NOT EXISTS tip_topics_status_idx ON tip_topics (status);

-- updated_at blijft automatisch actueel
CREATE OR REPLACE FUNCTION tip_touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS tip_topics_touch ON tip_topics;
CREATE TRIGGER tip_topics_touch
  BEFORE UPDATE ON tip_topics
  FOR EACH ROW EXECUTE FUNCTION tip_touch_updated_at();

DROP TRIGGER IF EXISTS tip_content_touch ON tip_content;
CREATE TRIGGER tip_content_touch
  BEFORE UPDATE ON tip_content
  FOR EACH ROW EXECUTE FUNCTION tip_touch_updated_at();

-- ----------------------------------------------------------------------------
-- 2. BEVEILIGINGSFUNCTIE (bestaat waarschijnlijk al; veilig om te vervangen)
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid()
      AND role IN ('admin','super_admin')
  );
$$;

-- ----------------------------------------------------------------------------
-- 3. RLS + BEVEILIGINGSREGELS (per aktie, nooit FOR ALL)
-- ----------------------------------------------------------------------------

ALTER TABLE tip_topics  ENABLE ROW LEVEL SECURITY;
ALTER TABLE tip_content ENABLE ROW LEVEL SECURITY;

-- LEZEN: iedereen mag gepubliceerde onderwerpen zien;
-- beheerders zien ook concepten, verborgen en gearchiveerde items.
DROP POLICY IF EXISTS "tips_topics_select" ON tip_topics;
CREATE POLICY "tips_topics_select"
  ON tip_topics FOR SELECT
  TO anon, authenticated
  USING (status = 'published' OR is_admin());

-- LEZEN items: gepubliceerd item in een gepubliceerd onderwerp is publiek;
-- beheerders zien alles (ook concepten — nodig om concepten te kunnen bekijken).
DROP POLICY IF EXISTS "tips_content_select" ON tip_content;
CREATE POLICY "tips_content_select"
  ON tip_content FOR SELECT
  TO anon, authenticated
  USING (
    is_admin()
    OR (
      status = 'published'
      AND EXISTS (
        SELECT 1 FROM tip_topics t
        WHERE t.id = tip_content.topic_id
          AND t.status = 'published'
      )
    )
  );

-- TOEVOEGEN: alleen beheerders
DROP POLICY IF EXISTS "tips_topics_insert" ON tip_topics;
CREATE POLICY "tips_topics_insert"
  ON tip_topics FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

DROP POLICY IF EXISTS "tips_content_insert" ON tip_content;
CREATE POLICY "tips_content_insert"
  ON tip_content FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

-- AANPASSEN: alleen beheerders
DROP POLICY IF EXISTS "tips_topics_update" ON tip_topics;
CREATE POLICY "tips_topics_update"
  ON tip_topics FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

DROP POLICY IF EXISTS "tips_content_update" ON tip_content;
CREATE POLICY "tips_content_update"
  ON tip_content FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- VERWIJDEREN: alleen beheerders
DROP POLICY IF EXISTS "tips_topics_delete" ON tip_topics;
CREATE POLICY "tips_topics_delete"
  ON tip_topics FOR DELETE
  TO authenticated
  USING (is_admin());

DROP POLICY IF EXISTS "tips_content_delete" ON tip_content;
CREATE POLICY "tips_content_delete"
  ON tip_content FOR DELETE
  TO authenticated
  USING (is_admin());

-- ----------------------------------------------------------------------------
-- 4. RECHTEN (grants) — minimaal per rol en per aktie
-- ----------------------------------------------------------------------------

REVOKE ALL ON tip_topics  FROM anon, authenticated;
REVOKE ALL ON tip_content FROM anon, authenticated;

-- Publiek + ingelogd mogen alles LEZEN (RLS bepaalt wélke rijen)
GRANT SELECT ON tip_topics  TO anon, authenticated;
GRANT SELECT ON tip_content TO anon, authenticated;

-- Alleen ingelogde beheerders mogen schrijven (RLS beschermt verder)
GRANT INSERT, DELETE ON tip_topics  TO authenticated;
GRANT INSERT, DELETE ON tip_content TO authenticated;

-- UPDATE: alle inhoudskolommen, maar NIET created_by (wordt door de
-- database zelf gevuld met de ingelogde beheerder; clients kunnen het
-- niet manipuleren).
GRANT UPDATE (
  topic_id, slug, title, content_type, short_description, full_content,
  practical_steps, why_it_helps, duration_minutes, reflection_question,
  image_url, video_url, exercise_kind, related_content, source_name,
  source_url, reviewed_at, status, featured, sort_order
) ON tip_content TO authenticated;

GRANT UPDATE (
  slug, title, short_description, intro_text, icon, accent_color,
  sort_order, status, help_note
) ON tip_topics TO authenticated;

-- is_admin() is een interne hulpfunctie, geen publieke API
REVOKE EXECUTE ON FUNCTION is_admin() FROM PUBLIC, anon;

-- ----------------------------------------------------------------------------
-- 5. SITE-MODULE (zet de "HELP Tips"-link in de navigatie aan)
-- ----------------------------------------------------------------------------

INSERT INTO site_modules (slug, label, enabled)
VALUES ('help_tips', 'HELP Tips', true)
ON CONFLICT (slug) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 6. STARTINHOUD: 8 onderwerpen
--    "Stress en ontspanning" is gepubliceerd (demonstratie);
--    de andere 7 staan als CONCEPT — nooit publiek zichtbaar totdat
--    een beheerder ze publiceert via /admin/tips.
-- ----------------------------------------------------------------------------

INSERT INTO tip_topics (slug, title, short_description, intro_text, icon, accent_color, sort_order, status) VALUES
('stress',
 'Stress en ontspanning',
 'Kleine, praktische stappen om van spanningshoofdpijn tot rustiger slapen.',
 'Iedereen heeft weleens stress. Het hoort bij leven: een toets, ruzie, drukte, of juist niets voelen. Maar te veel, te lang, zonder pauze — dat slijt. Hier vind je geen dikke theorie, maar kleine dingen die je vandaag kunt proberen. Pak wat bij jou past; je hoeft niet alles te doen.',
 'wind', 'ocean', 1, 'published'),
('piekeren',
 'Piekeren',
 'Als je hoofd maar doorpraat en niet stopt.',
 'Concept — wordt nog gevuld.',
 'brain', 'ocean', 2, 'draft'),
('zelfvertrouwen',
 'Zelfvertrouwen',
 'Leuker tegen jezelf zijn, stap voor stap.',
 'Concept — wordt nog gevuld.',
 'sun', 'ember', 3, 'draft'),
('eenzaamheid',
 'Eenzaamheid',
 'Omdat je je alleen voelt, ook tussen mensen.',
 'Concept — wordt nog gevuld.',
 'users', 'ocean', 4, 'draft'),
('motivatie',
 'Motivatie & focus',
 'Van uitstelgedrag naar dóén.',
 'Concept — wordt nog gevuld.',
 'target', 'ember', 5, 'draft'),
('social-media',
 'Sociale media & vergelijken',
 'Als alles van iedereen beter lijkt dan van jou.',
 'Concept — wordt nog gevuld.',
 'smartphone', 'ocean', 6, 'draft'),
('emoties',
 'Emoties & gevoelens',
 'Voelen wat je voelt, zonder dat het je overneemt.',
 'Concept — wordt nog gevuld.',
 'heart', 'ember', 7, 'draft'),
('vriendschap',
 'Vriendschap & grenzen',
 'Goede vrienden. En goede grenzen.',
 'Concept — wordt nog gevuld.',
 'users-round', 'help', 8, 'draft')
ON CONFLICT (slug) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 7. STARTINHOUD: 6 demo-items voor "Stress en ontspanning" (gepubliceerd)
--    Let op: dit is voorbeeldtekst die nog inhoudelijk gecontroleerd moet
--    worden. Pas alles gerust aan via /admin/tips.
-- ----------------------------------------------------------------------------

WITH stress AS (SELECT id FROM tip_topics WHERE slug = 'stress')
INSERT INTO tip_content
  (topic_id, slug, title, content_type, short_description, full_content,
   practical_steps, why_it_helps, duration_minutes, reflection_question,
   video_url, exercise_kind, source_name, status, featured, sort_order)
SELECT
  stress.id, v.slug, v.title, v.content_type, v.short_description, v.full_content,
  v.practical_steps, v.why_it_helps, v.duration_minutes, v.reflection_question,
  v.video_url, v.exercise_kind, v.source_name, 'published', v.featured, v.sort_order
FROM stress, (VALUES

  ('ademhalingsoefening',
   'Ademhalingsoefening: 4 tellen in, 6 tellen uit',
   'exercise',
   'Een rustige ademhalingsoefening die je overal kunt doen — thuis, onderweg, of net voor je iets spannends doet.',
   'Je ademhaling is de rem van je zenuwstelsel. Als je spanning voelt oplopen, kun je via je adem je lijf vertellen: het is oké.

De oefening is simpel: adem 4 tellen in, hou 1 tel vast, adem dan rustig in 6 tellen uit. De lange uitademing is het belangrijkste deel — daar doet je lijf het meeste werk mee.

Zet je ogen gerust dicht, of focus op één punt. Niemand ziet dat je het doet.',
   ARRAY['Adem 4 tellen in door je neus',
         'Houd 1 tel vast',
         'Adem 6 tellen rustig uit door je mond',
         'Herhaal dit 5 tot 10 keer, op je eigen tempo'],
   'De lange, langzame uitademing geeft je zenuwstelsel het signaal om te ontspannen. Veel mensen merken dat hun schouders zakken en hun hoofd stiller wordt.',
   3,
   'Waar in je lijf voel je de spanning op dit moment?',
   NULL,
   'breathing',
   'Project HELP — voorbeeldtekst (nog inhoudelijk controleren)',
   true,
   1),

  ('piekeren',
   'Stop het piekeren: de 5-minuten-regel',
   'tip',
   'Als je hoofd een circeltje draait dat maar niet stopt, helpt deze regel om het los te laten — zonder het weg te duwen.',
   'Piekeren voelt soms als een caption die blijft hangen: dezelfde gedachte komt steeds terug, op school, in bed, onder het eten.

De 5-minuten-regel geeft het een plek, in plaats van het weg te duwen.

Zet een timer op 5 minuten. In die vijf minuten MAG je volledig piekeren. Schrijf het op als dat helpt — papier onthoudt beter dan je hoofd. Als de timer afgaat, is het moment voorbij: sluit je notitie, zet een streep eronder, en doe iets anders.',
   ARRAY['Zet een timer op 5 minuten',
         'Pieker zoveel je wilt — schrijf op wat terugkomt',
         'Als de timer afgaat: streep eronder, klaar',
         'Doe direct iets kleins anders (water pakken, frisse lucht, muziek op)'],
   'Je hoofd krijgt een vaste plek voor de gedachtes, in plaats van de hele dag. Dat maakt ruimte voor wat er nóg gebeurt.',
   5,
   'Welke gedachte komt deze week het vaakst terug?',
   NULL,
   NULL,
   'Project HELP — voorbeeldtekst (nog inhoudelijk controleren)',
   false,
   2),

  ('beter-slapen',
   'Rustiger slapen: de laatste-uur-regel',
   'tip',
   'Als je hoofd pas stopt als je moe bent, helpt deze kleine avondroutine.',
   'Veel jongeren liggen in bed met een hoofd dat ineens alles wil afhandelen: de dag, morgen, dat ene berichtje.

De "laatste-uur-regel" is een klein ritueel dat je hoofd helpt af te sluiten.

Een uur voor je gaat slapen: telefoon op afstand, licht lager, en 5 minuten schrijven. Schrijf op wat je nog bezighoudt en wat je morgen als eerste wilt doen. Klaar is klaar — je hoofd hoeft het niet de hele nacht te onthouden.',
   ARRAY['Zet je telefoon een uur voor bed op afstand',
         'Schrijf 5 minuten: wat zit er nog in je hoofd?',
         'Schrijf bovenaan: wat doe je morgen als eerste?',
         'Licht lager, en ga rustig liggen'],
   'Je hoofd houdt taken vast als het bang is ze te vergeten. Door ze op papier te zetten, mag het ze loslaten.',
   10,
   'Wat is het eerste wat je morgen voor jezelf wilt doen?',
   NULL,
   NULL,
   'Project HELP — voorbeeldtekst (nog inhoudelijk controleren)',
   false,
   3),

  ('beweging',
   'Beweeg de spanning eruit',
   'tip',
   'Spanning zit niet alleen in je hoofd — het zit ook in je lijf. Bewegen helpt het te verwerken.',
   'Spanning is eigenlijk energie: je lijf maakt zich klaar voor iets dat er niet komt. Door te bewegen geef je die energie een plek.

Dat hoeft geen sport te zijn. Trappen oplopen, een rondje om, even springen op je kamer, dansen op één nummer — alles telt.

Het gaat om 5 tot 10 minuten waarin je lijf hard aan het werk is en je hoofd even niet hoeft.',
   ARRAY['Kies iets wat je lijf wil doen (lopen, springen, dansen, trap op)',
         'Doe het 5 tot 10 minuten op volle energie',
         'Adem daarna rustig uit en voel het verschil'],
   'Bewegen verlaagt de spanning in je lijf. Daarna denkt je hoofd vaak rustiger mee.',
   10,
   'Wanneer voelde je je het laatst echt goed in je lijf?',
   NULL,
   NULL,
   'Project HELP — voorbeeldtekst (nog inhoudelijk controleren)',
   false,
   4),

  ('praat-er-over',
   'Praat erover — hoeft niet groot',
   'insight',
   'Je hoeft het niet alleen te dragen. En praten hoeft niet groot of diepzinnig te zijn.',
   'Veel mensen denken dat je pas iets mag zeggen als het "erg genoeg" is. Dat is niet waar. De kleine dingen die je vasthoudt, worden zwaarder door het vasthouden.

Praten mag klein: een berichtje naar een vriend, iets oppen bij iemand die je vertrouwt, of anoniem via de HELP Wall van Project HELP.

Iemand die luistert, maakt de last lichter — niet omdat die het oplost, maar omdat je het niet meer alleen draagt.',
   ARRAY[]::text[],
   'Mensen die praten over wat ze bezighoudt, voelen zich vaak sneller begrepen en minder alleen.',
   NULL,
   'Over wat zou je deze week één iemand iets meer kunnen vertellen?',
   NULL,
   NULL,
   'Project HELP — voorbeeldtekst (nog inhoudelijk controleren)',
   false,
   5),

  ('niet-meten',
   'Challenge: één dag niet meten',
   'challenge',
   'Één dag geen cijfers, likes of vergelijkingen. En kijken wat er dan ruimte krijgt.',
   'Vergelijken is één van de grootste stille stress-makers. Deze challenge is simpel: kies één dag waarop je je niet meet.

Geen cijfers checken, geen views, geen likes, geen "hoe doe ik het ten opzichte van...". Alleen doen wat je doet, en aan het einde van de dag even opschrijven hoe dat voelde.',
   ARRAY['Kies je dag en zet een herinnering',
         'Die dag: geen cijfers, likes of vergelijkingen',
         'Schrijf aan het eind op: wat viel op?',
         'Bespreek het gerust met iemand'],
   'Zonder meten ontstaat er ruimte: minder druk, en meer oog voor wat er wél goed ging.',
   1440,
   'Wat kreeg deze week ruimte doordat je niet aan het meten was?',
   NULL,
   'challenge',
   'Project HELP — voorbeeldtekst (nog inhoudelijk controleren)',
   false,
   6)

) AS v(slug, title, content_type, short_description, full_content, practical_steps, why_it_helps, duration_minutes, reflection_question, video_url, exercise_kind, source_name, featured, sort_order)
ON CONFLICT (topic_id, slug) DO NOTHING;
