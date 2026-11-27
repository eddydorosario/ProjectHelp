# HELP Tips — Testchecklist & Beheerdershandleiding

Vóór je start: voer eerst de migratie uit (zie `docs/help-tips-migratie.sql`).

---

## Deel A — Migratie uitvoeren (2 minuten)

1. Open het Supabase Dashboard van dit project.
2. Links in het menu: **SQL Editor**.
3. **New query** → plak de volledige inhoud van `docs/help-tips-migratie.sql`.
4. **Run**. Onderaan moet komen: `Success. No rows returned`.
5. Klaar. Daarna werken alle tips-pagina's en het beheer volledig.

Zie je een foutmelding? Draai het script opnieuw (het is veilig) en als de fout
blijft: stuur het rode foutblok door, dan los ik het op.

---

## Deel B — Publieke pagina's checken (5 minuten)

Open de site en bezoek:

| Wat | URL | Verwacht |
|---|---|---|
| Overzicht | `/tips` | Hero + zoekbalk + filterknoppen + onderwerpcard "Stress en ontspanning" (kleur ocean). De 7 conceptonderwerpen zijn NIET zichtbaar. |
| Onderwerp | `/tips/stress` | Introtekst + 6 items: ademhalingsoefening (met ademhalingstool), piekeren, beter slapen, beweging, praat-er-over, niet-meten challenge. Elk item opent inklapbaar. |
| Item met oefening | `/tips/stress/ademhalingsoefening` | Eigen URL met de ademhalingstool embedded, stappen, "waarom dit helpt", reflectievraag, bronvermelding. |
| Item challenge | `/tips/stress/niet-meten` | Eigen URL met stappen + reflectievraag. |
| Onderwerp geen items | zoek/filter-combi met 0 resultaten | Nettere "geen resultaten"-staat, geen crash. |
| Onbekend item | `/tips/stress/abcdef` | Netjes "niet gevonden", geen crash. |

Ook checken: de navigatiebalk heeft nu een "HELP Tips"-link, en de taalwissel
(NL/EN/ES/PT/FR/PL) toont vertaalde teksten op alle tips-pagina's.

---

## Deel C — Beheer-workflow via /admin/tips (15 minuten)

Log in als beheerder op `/admin` en ga naar **HELP Tips** in het menu links.

### 1. Nieuw onderwerp maken
1. Tab "Onderwerpen" → **Nieuw onderwerp**.
2. Vul in: Titel bijv. "Test onderwerp", slug leeg laten (komt automatisch),
   korte beschrijving, introtekst, icoon + kleur naar keuze, status **Concept**.
3. Opslaan → het onderwerp staat in de lijst met label "Concept".
4. Check: het is NIET zichtbaar op /tips (want concept).

### 2. Nieuwe tip toevoegen aan een bestaand onderwerp
1. Tab "Tips" → **Nieuwe tip**.
2. Kies onderwerp "Stress en ontspanning", vul titel in, type **Tip**,
   korte beschrijving, volledige content, praktische stappen (één per regel).
3. Opslaan → staat in de lijst als concept.
4. Check: /tips/stress toont hem nog NIET (want concept).

### 3. Afbeelding en video toevoegen
1. Nieuwe tip maken (of bestaande bewerken), type **Video**.
2. Vul bij "Video-URL" een privacy-vriendelijke embed-URL in
   (bijv. `https://www.youtube-nocookie.com/embed/XXXX`).
3. Vul bij "Afbeelding-URL" een directe afbeelding-URL in
   (bijv. `https://.../voorbeeld.jpg`).
4. Opslaan → in de opengeklapte itemweergave verschijnt de afbeelding bovenaan
   en de video als ingebedde speler (geen YouTube-tracking).

### 4. Oefening toevoegen
1. Nieuwe tip, type **Oefening**.
2. Er verschijnt een extra veld "Soort oefening" — kies bijv. **Ademhaling**.
3. Opslaan → op de pagina verschijnt nu de interactieve ademhalingstool
   ingebed in het item.

### 5. Concept opslaan en bekijken
1. Bij het maken van een tip: laat status op **Concept** staan en sla op.
2. In de admin-lijst staat hij met label "Concept".
3. Op de openbare pagina's is hij onzichtbaar; alleen beheerders zien hem
   (met een duidelijke "concept"-markering op de pagina zelf).

### 6. Publiceren
1. Open de tip (of het onderwerp) in de admin, zet status op **Gepubliceerd**,
   sla op.
2. Check: op /tips en op de onderwerppagina is hij nu zichtbaar, met eigen
   permanente URL die je kunt delen.

### 7. Bestaande tip aanpassen
1. Klik op het potlood-icoon bij een bestaande tip.
2. Pas de titel of inhoud aan, sla op.
3. Check: de pagina toont direct de nieuwe inhoud (hard refresh met
   Ctrl+F5 als de oude tekst blijft hangen).

### 8. Tip verbergen
1. Zet de status van een gepubliceerde tip op **Verborgen**, sla op.
2. Check: hij is verdwenen van de openbare pagina, maar staat nog wel in de
   admin-lijst (label "Verborgen").

### 9. Individuele URL openen
1. In de admin-lijst: klik op het externe-link-icoon bij een gepubliceerde tip.
2. De permanente URL (bijv. `/tips/stress/ademhalingsoefening`) opent direct
   het juiste item, met de complete content — geen tussenpagina nodig.

---

## Deel D — Onbevoegde toegang checken (5 minuten)

### 1. Concepten niet publiek zichtbaar
1. Log uit (of open een incognitovenster).
2. Bezoek `/tips` en `/tips/stress` — conceptonderwerpen en -tips ontbreken.
3. Probeer direct de URL van een concept (bijv. `/tips/piekeren`) —
   je krijgt een "niet gevonden"-pagina, geen inhoud.
4. Advanced: open de browser-console en voer uit:
   `fetch('/rest/v1/tip_content?select=*').then(r => r.json())`
   → je ziet ALLEEN gepubliceerde items uit gepubliceerde onderwerpen,
   nooit concepten. Dit is de server-side regel, niet alleen de weergave.

### 2. Beheerfuncties beschermd
1. Zonder inloggen: ga naar `/admin/tips` → je krijgt de inlogmuur te zien,
   geen beheerinterface.
2. Met alleen PIN-inlog (indien gebruikt): `/admin/tips` toont de melding
   "Supabase Auth sessie vereist" — PIN-only accounts kunnen hier niets.
3. Advanced: in de console, zonder inlog:
   `fetch('/rest/v1/tip_topics', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({slug:'hack',title:'hack'}) }).then(r => r.json())`
   → foutmelding "row-level security policy", de insert wordt geweigerd.
   Hetzelfde geldt voor update/delete — de database weigert zelf, ook al
   zou iemand de URL's raden.

---

## Deel E — Zelfstandig beheer (het doel)

Na de migratie beheer je alles zelf via `/admin/tips`:
- **Onderwerpen**: titel, slug (automatisch), beschrijving, introtekst,
  icoon, kleur, volgorde, status, hulpnotitie.
- **Tips**: alle 5 typen (tip / oefening / challenge / video / inzicht),
  met type-specifieke velden; de velden die niet bij het type horen, worden
  verborgen in het formulier.
- **Concept → publiceren**: Concept is nooit publiek zichtbaar, ook niet via
  directe URL. Pas als je zelf status op "Gepubliceerd" zet, gaat het live.
- **Verbergen zonder verwijderen**: status "Verborgen" haalt het item van de
  site maar bewaart alles voor later.
- **Uitgelicht**: vink "Uitgelicht" aan om een tip op de overzichtspagina
  prominent te tonen.

Geen programmeerwerk, geen deployments, geen Bolt-tokens nodig.
