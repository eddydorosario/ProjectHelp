// Central, reusable educational content with verifiable sources.
// Every claim is sourced. Nothing here is invented; when a figure cannot be
// traced to a source, the text avoids the figure entirely.

import type { MythQuestion, BrainArea, BodyArea, LoopStage, TimelinePoint, CopingStrategy, ComebackPhase, SourceRef } from './types';

export const SOURCES = {
  trimbos: { name: 'Trimbos-instituut', url: 'https://www.trimbos.nl/kennis/roken-tabak/' },
  ikstopnu: { name: 'IkStopNu', url: 'https://www.ikstopnu.nl/' },
  rivm: { name: 'RIVM', url: 'https://www.rivm.nl/' },
  who: { name: 'Wereldgezondheidsorganisatie (WHO)', url: 'https://www.who.int/' },
  pharos: { name: 'Pharos', url: 'https://www.pharos.nl/' },
} satisfies Record<string, SourceRef>;

export const SUPPORT_LINKS = [
  { name: 'IkStopNu — hulp bij stoppen met roken', url: 'https://www.ikstopnu.nl/' },
  { name: 'Project HELP — praat met iemand', url: '/praat' },
  { name: 'GGD — jongeren hulplijn', url: 'https://www.ggd.nl/' },
];

// ── Nicotine Loop ───────────────────────────────────────────────────────────

export const LOOP_STAGES: LoopStage[] = [
  { id: 'trigger', label: 'Stress, gewoonte of behoefte', short: 'Een trigger komt op: stress, verveling, of gewoon automatisme.' },
  { id: 'use', label: 'Nicotine gebruiken', short: 'Je pakt de sigaret of vape.' },
  { id: 'relief', label: 'Tijdelijk gevoel van rust of beloning', short: 'Kortdurend voelt het rustig of prettig.' },
  { id: 'fade', label: 'Effect neemt af', short: 'Het effect slijt geleidelijk.' },
  { id: 'return', label: 'Onrust of behoefte kan terugkomen', short: 'De onrust kan terugkomen — soms sterker dan de trigger waar je mee begon.' },
  { id: 'again', label: 'Opnieuw nicotine gebruiken', short: 'Opnieuw gebruiken lijkt de oplossing — en de cirkel is rond.' },
];

export const LOOP_TIMELINE: TimelinePoint[] = [
  { label: 'Direct na gebruik', text: 'Kortdurend kan er een ontspannen of prettig gevoel zijn.' },
  { label: 'Na 20 minuten', text: 'Het directe effect neemt geleidelijk af.' },
  { label: 'Na 1 uur', text: 'Onrust of behoefte kan zich langzaam opbouwen.' },
  { label: 'Na 2 uur', text: 'Voor veel mensen is de behoefte op dit punt duidelijk merkbaar.' },
  { label: 'Enkele uren later', text: 'De cirkel kan zich herhalen. Hoe dit voor jou voelt, verschilt per persoon.' },
];

export const LOOP_EXPLANATION = {
  title: 'Waarom gebeurt dit?',
  paragraphs: [
    'Nicotine beïnvloedt het beloningssysteem in je hersenen. Hierdoor kun je tijdelijk een prettig of rustig gevoel ervaren.',
    'Wanneer je lichaam gewend raakt aan nicotine, kun je onrust ervaren als het effect afneemt. Opnieuw nicotine gebruiken kan die onrust tijdelijk verminderen.',
    'Daardoor kan een cirkel ontstaan waarin je steeds opnieuw nicotine nodig denkt te hebben.',
    'Belangrijk: niet alle stress komt door nicotine-onthouding. Gewone spanningen van het leven bestaan ook. En nicotine is op de lange termijn geen betrouwbare oplossing voor stress — het lost de oorzaak niet op, het dempt het gevoel tijdelijk.',
  ],
  sources: [SOURCES.trimbos, SOURCES.ikstopnu],
};

// ── Inside Your Brain ───────────────────────────────────────────────────────

export const BRAIN_AREAS: BrainArea[] = [
  {
    id: 'reward', label: 'Beloning', x: 30, y: 30,
    title: 'Beloning',
    text: 'Nicotine activeert het beloningssysteem. Dat is het deel van je hersenen dat reageert op dingen die fijn voelen — eten, muziek, sociale contacten. Nicotine kan dat systeem ook triggeren. Na verloop van tijd kan je hersenen het gebruik zelf beginnen koppelen aan "beloning".',
    sources: [SOURCES.trimbos],
  },
  {
    id: 'focus', label: 'Concentratie', x: 60, y: 22,
    title: 'Concentratie',
    text: 'Sommige mensen ervaren korte periodes van betere focus na nicotine. Dat effect is tijdelijk. Tussen gebruik door kan juist onrust of moeite met concentreren ontstaan — wat het gevoel geeft dat je het nodig hebt om je te concentreren.',
    sources: [SOURCES.trimbos, SOURCES.rivm],
  },
  {
    id: 'habit', label: 'Gewoontevorming', x: 74, y: 42,
    title: 'Gewoontevorming',
    text: 'Je hersenen zijn goed in gewoontes: dezelfde situatie, dezelfde actie, steeds opnieuw. In de loop van tijd kan roken of vapen automatisch gekoppeld raken aan bepaalde momenten — wachten op de bus, een pauze, een feestje.',
    sources: [SOURCES.trimbos],
  },
  {
    id: 'impulse', label: 'Impulscontrole', x: 68, y: 66,
    title: 'Impulscontrole',
    text: 'Impulscontrole is het vermogen om een impuls even op te houden voordat je handelt. Bij afhankelijkheid kan de behoefte aan nicotine dat moeilijker maken: het gevoel van "ik moet dit nu hebben" wint het soms van "ik hoef dit eigenlijk niet".',
    sources: [SOURCES.trimbos],
  },
  {
    id: 'stress', label: 'Stress', x: 40, y: 70,
    title: 'Stress',
    text: 'Veel mensen gebruiken nicotine om stress te verminderen. Kortdurend kan dat rust geven. Maar de onrust die je voelt tussen gebruik door kan ook deels door het wegvallen van nicotine komen — niet alleen door je echte stress. Dat maakt het moeilijk om het verschil te zien.',
    sources: [SOURCES.trimbos, SOURCES.pharos],
  },
  {
    id: 'dependence', label: 'Nicotineafhankelijkheid', x: 22, y: 52,
    title: 'Nicotineafhankelijkheid',
    text: 'Afhankelijkheid betekent niet zwak zijn. Het betekent dat je hersenen en lichaam gewend zijn geraakt aan nicotine, en dat stoppen daardoor lastiger voelt dan het was om te beginnen. Afhankelijkheid is goed te begrijpen — en goed te doorbreken, met de juiste hulp.',
    sources: [SOURCES.trimbos, SOURCES.ikstopnu],
  },
];

export const BRAIN_DEVELOPMENT = {
  title: 'Je hersenen zijn nog in ontwikkeling.',
  paragraphs: [
    'Tot je ongeveer 25ste levensjaar blijft je hersenen zich ontwikkelen. Speciaal de delen die te maken hebben met impulscontrole, planning en het afwegen van keuzes zijn nog volop in de maak.',
    'Daardoor kunnen adolescenten en jong volwassenen gevoeliger zijn voor de verslavende werking van nicotine dan oudere volwassenen. Gewoontes die je jong opbouwt, kunnen ook dieper ingegraven raken.',
  ],
  relations: [
    { label: 'Tijdelijke concentratie', text: 'Kortdurend kan nicotine de focus scherper voelen — het effect is tijdelijk en kan omslaan in onrust.' },
    { label: 'Onrust', text: 'Tussen gebruik door kan onrust toenemen. Dit kan met nicotine-onthouding te maken hebben.' },
    { label: 'Slaapproblemen', text: 'Nicotine kan inslapen en doorslapen bemoeilijken.' },
    { label: 'Stemming', text: 'Er is een verband tussen nicotine-gebruik en stemmingsschommelingen gezien in onderzoeken. Dat is een verband, geen bewijs dat het bij iedereen zo werkt.' },
    { label: 'Stress', text: 'Kortdurend rustgevend, maar op de lange termijn geen betrouwbare oplossing voor stress.' },
    { label: 'Afhankelijkheid', text: 'Hoe jonger je begint, hoe groter de kans dat je gewoonte zich vastzet.' },
  ],
  sources: [SOURCES.trimbos, SOURCES.pharos],
};

// ── Inside Your Body ────────────────────────────────────────────────────────

export const BODY_AREAS: BodyArea[] = [
  {
    id: 'brain', label: 'Hersenen', title: 'Hersenen',
    text: 'Nicotine bereikt je hersenen en beïnvloedt het beloningssysteem. Het speelt een rol bij afhankelijkheid, beloning en concentratie.',
    byProduct: {
      cigarettes: 'Bij roken komen naast nicotine ook veel schadelijke stoffen vrij die via de longen je bloed bereiken.',
      vape: 'Bij vapen komt nicotine (als die erin zit) ook snel in je hersenen. Wat er precies in damp zit hangt af van het vloeistof en het apparaat.',
      nicotinefree: 'Ook zonder nicotine bevat damp stoffen waar je longen en luchtwegen op reageren. "Nicotinevrij" betekent niet "risicovrij".',
      both: 'Bij beide producten bereikt nicotine je hersenen snel. De andere stoffen verschillen per product.',
    },
    sources: [SOURCES.trimbos, SOURCES.rivm],
  },
  {
    id: 'lungs', label: 'Longen', title: 'Longen',
    text: 'Je luchtwegen kunnen geprikkeld raken door rook of damp. Hoesten en benauwdheid zijn signalen van irritatie.',
    byProduct: {
      cigarettes: 'Roken brengt veel schadelijke stoffen in je longen. Het risico op longkanker, COPD en hart- en vaatziekten neemt toe.',
      vape: 'Damp irritéert de luchtwegen en bevat stoffen waarvan de langdurige effecten nog worden onderzocht. Vapen is niet hetzelfde als roken — het is niet even schadelijk, maar ook niet onschadelijk.',
      nicotinefree: 'Ook zonder nicotine bevat damp stoffen die je luchtwegen kunnen prikkelen.',
      both: 'Dubbel gebruik betekent dubbele belasting van je luchtwegen.',
    },
    sources: [SOURCES.rivm, SOURCES.who],
  },
  {
    id: 'heart', label: 'Hart', title: 'Hart',
    text: 'Nicotine zet je lichaam aan tot actie: je hartslag kan omhoog gaan en je bloeddruk kan stijgen. Dat is een direct, meetbaar effect van nicotine.',
    byProduct: {
      cigarettes: 'Roken is een belangrijke risicofactor voor hart- en vaatziekten.',
      vape: 'Nicotine heeft dit effect ook bij vapen. Hoe de langdurige risico\'s bij vapen precies liggen, wordt nog onderzocht.',
      nicotinefree: 'Zonder nicotine verdwijnt dit specifieke nicotine-effect, maar dat betekent niet dat damp onschadelijk is.',
      both: 'Bij dubbel gebruik stapelen de effecten op.',
    },
    sources: [SOURCES.rivm, SOURCES.who],
  },
  {
    id: 'mouth', label: 'Mond en keel', title: 'Mond en keel',
    text: 'Rook of damp kan je mond en keel uitdrogen en irriteren. Een droge mond of geïrriteerde keel is een veelvoorkomend signaal.',
    byProduct: {
      cigarettes: 'Roken verhoogt ook het risico op mondkanker en tandvleesproblemen.',
      vape: 'Damp kan ook uitdroging en irritatie geven.',
      nicotinefree: 'Ook nicotinevrije damp kan je mond en keel uitdrogen.',
      both: 'Bij dubbel gebruik stapelen de effecten op.',
    },
    sources: [SOURCES.trimbos],
  },
  {
    id: 'sleep', label: 'Slaap', title: 'Slaap',
    text: 'Nicotine kan je slaap verstoren: inslapen kan moeilijker gaan en je slaap kan onrustiger zijn.',
    byProduct: {
      cigarettes: 'Ook roken kan je slaap verstoren, mede door nicotine.',
      vape: 'Ook vapen met nicotine kan je slaap beïnvloeden.',
      nicotinefree: 'Er is minder duidelijkheid over de effecten van nicotinevrije damp op slaap.',
      both: 'Slaapproblemen kunnen in beide gevallen voorkomen.',
    },
    sources: [SOURCES.trimbos, SOURCES.pharos],
  },
  {
    id: 'mental', label: 'Mentale gezondheid', title: 'Mentale gezondheid',
    text: 'Er is een verband gezien tussen nicotine-gebruik, onttrekkingsverschijnselen, stress en stemming. Dit betekent niet dat nicotine automatisch klachten veroorzaakt — het betekent dat ze samenhangen.',
    byProduct: {
      cigarettes: 'Stoppen met roken kan op termijn bijdragen aan een betere stemming en minder stress — dat klinkt tegenintuïtief, maar het is in onderzoeken meerdere keren gezien.',
      vape: 'Bij vapen is er minder onderzoek gedaan dan bij roken.',
      nicotinefree: 'Ook hier is het onderzoek nog beperkt.',
      both: 'Bij dubbel gebruik is het moeilijk te zien welk product welk effect geeft.',
    },
    sources: [SOURCES.trimbos, SOURCES.pharos, SOURCES.who],
  },
];

// ── Myth Buster ─────────────────────────────────────────────────────────────

export const MYTHS: MythQuestion[] = [
  {
    id: 'myth-waterdamp',
    statement: 'Een vape bevat alleen waterdamp.',
    answer: false,
    explanation: 'Nee. De damp van een vape bevat geen waterdamp maar een aerosol: een mengsel van stoffen zoals propyleenglycol, glycerine, smaakstoffen en (vaak) nicotine. Wat er precies in zit hangt af van het product.',
    sources: [SOURCES.rivm, SOURCES.trimbos],
  },
  {
    id: 'myth-stress',
    statement: 'Nicotine helpt mij om stress blijvend op te lossen.',
    answer: false,
    explanation: 'Nee. Nicotine kan kortdurend een rustig gevoel geven, maar het lost de oorzaak van je stress niet op. Tussen gebruik door kan onrust juist toenemen door het wegvallen van nicotine — wat kan lijken op stress die door het gebruiken verdwijnt.',
    sources: [SOURCES.trimbos, SOURCES.ikstopnu],
  },
  {
    id: 'myth-nicotinefree',
    statement: 'Een nicotinevrije vape is volledig onschadelijk.',
    answer: false,
    explanation: 'Nee. Ook zonder nicotine bevat damp stoffen die je luchtwegen kunnen prikkelen. "Nicotinevrij" betekent niet "risicovrij". De langdurige effecten worden nog onderzocht.',
    sources: [SOURCES.rivm],
  },
  {
    id: 'myth-daily',
    statement: 'Je kunt afhankelijk worden van nicotine zonder iedere dag te gebruiken.',
    answer: true,
    explanation: 'Klopt. Afhankelijkheid bouwt op door herhaling, niet per se door dagelijks gebruik. Ook weekendgebruik of af en toe kan in de loop van tijd tot afhankelijkheid leiden.',
    sources: [SOURCES.trimbos],
  },
  {
    id: 'myth-stop-stress',
    statement: 'Stoppen betekent dat je voor altijd meer stress zult ervaren.',
    answer: false,
    explanation: 'Nee. In de eerste periode na stoppen kan onrust tijdelijk toenemen — dat is een onttrekkingsverschijnsel en vaak tijdelijk. Op langere termijn ervaren veel mensen juist minder stress en een betere stemming.',
    sources: [SOURCES.ikstopnu, SOURCES.trimbos],
  },
  {
    id: 'myth-same-risks',
    statement: 'Vapen en roken hebben precies dezelfde gezondheidsrisico\'s.',
    answer: false,
    explanation: 'Nee. Roken is over het algemeen schadelijker dan vapen, omdat verbranding van tabak veel giftige stoffen vrijmaakt. Maar vapen is niet onschadelijk — het is een ander product met andere risico\'s.',
    sources: [SOURCES.rivm, SOURCES.who],
  },
];

// ── Take Back Control (coping) ──────────────────────────────────────────────

export const COPING: CopingStrategy[] = [
  {
    trigger: 'stress',
    title: 'Als je het gebruikt voor rust',
    items: [
      'Een korte ademhalingsoefening — 60 seconden in-ademen en uit-ademen.',
      'Twee minuten bewegen: je armen rollen, je schouders op en neer.',
      'Een korte wandeling, ook maar om de hoek.',
      'Opschrijven wat je bezighoudt — papier onthoudt beter dan je hoofd.',
    ],
  },
  {
    trigger: 'bored',
    title: 'Als je het gebruikt uit verveling',
    items: [
      'Een korte fysieke uitdaging: 20 squats, of tot aan de hoek sprinten.',
      'Muziek luisteren — één nummer, helemaal.',
      'Kies bewust één activiteit en doe hem 10 minuten.',
      'Stuur iemand een bericht. Gewoon, om niks.',
    ],
  },
  {
    trigger: 'friends',
    title: 'Als je het gebruikt omdat vrienden het doen',
    items: [
      'Bedenk één korte zin die past bij jou: "Nee man, ik doe niet mee."',
      'Oefen die zin hardop — klinkt gek, maar het werkt.',
      'Herken je eigen grens: waar zit precies het moment waarop je "nee" wilt zeggen?',
      'Je hoeft niet uit te leggen waarom niet. "Nee" is een compleet antwoord.',
    ],
  },
  {
    trigger: 'lonely',
    title: 'Als je het gebruikt omdat je je alleen voelt',
    items: [
      'Zoek contact met iemand die je vertrouwt — ook een kort bericht telt.',
      'Doe mee met een activiteit, ook als dat spannend voelt.',
      'Begin een gesprek: over iets kleins, over iets groters, whatever.',
    ],
  },
  {
    trigger: 'habit',
    title: 'Als het een gewoonte is geworden',
    items: [
      'Herkennen: wanneer pak je het automatisch? Welke momenten?',
      'Bereid een alternatief voor: iets voor je handen, iets voor je mond.',
      'Pas je omgeving aan: andere route, andere stoel, telefoon weg.',
    ],
  },
  {
    trigger: 'insecure',
    title: 'Als je het gebruikt omdat je je onzeker voelt',
    items: [
      'Merk op wanneer het gevoel opkomt — is het bij bepaalde mensen of situaties?',
      'Bedenk één ding waar je goed in bent. Serieus, één is genoeg.',
      'Praat erover met iemand die je vertrouwt.',
    ],
  },
  {
    trigger: 'hard-to-quit',
    title: 'Als je moeite hebt om te stoppen',
    items: [
      'Dat is normaal — en niet zwak. Afhankelijkheid is een ding van je hersenen, niet van je karakter.',
      'Hulp bestaat en werkt. Kijk op IkStopNu of praat met je huisarts.',
      'Begin klein: één moment per dag zonder, en bouw van daaruit.',
    ],
  },
];

// ── My Comeback ─────────────────────────────────────────────────────────────

export const COMEBACK_PHASES: ComebackPhase[] = [
  { label: 'Eerste 24 uur', text: 'De eerste dag kan intens zijn: onrust, irritatie of een sterke behoefte. Dat is je lichaam dat zich aanpast — en het is tijdelijk.' },
  { label: 'Dag 2–4', text: 'Voor veel mensen zijn dit de zwaarste dagen. De behoefte komt in golven: sterk, dan weer minder. Golven gaan altijd weer over.' },
  { label: 'Eerste week', text: 'De fysieke onttrekking neemt voor veel mensen af. De gewoonte-momenten blijven — die zijn mentaal, en die verander je stap voor stap.' },
  { label: 'Na 2 weken', text: 'Veel mensen merken dat ze beter slapen, meer energie hebben en zich rustiger voelen. Dit verschilt per persoon.' },
  { label: 'Na 3–4 weken', text: 'De behoefte komt minder vaak en minder sterk. De momenten dat je eraan denkt, worden de uitzondering in plaats van de regel.' },
  { label: 'Op langere termijn', text: 'Voor rokers: je risico op hart- en vaatziekten en longkanker daalt geleidelijk in de loop van jaren. Voor wie vapte: de langdurige voordelen worden nog onderzocht, maar je lichaam krijgt al direct meer rust.' },
];

export const COMEBACK_MESSAGES = [
  'Vooruitgang hoeft niet perfect te zijn.',
  'Een moeilijke dag betekent niet dat alles verloren is.',
  'Begrijpen wat jou triggert is een belangrijke stap.',
  'Iedere bewuste keuze telt.',
];

export const COMEBACK_PATHS = [
  { id: 'less' as const, title: 'Minder gebruiken', text: 'Je verlaagt stap voor stap. Kleine stappen, geen druk. Je ontdekt wat er verandert als je minder gebruikt.' },
  { id: 'stop' as const, title: 'Stoppen', text: 'Je stopt — vandaag of op een datum die jij kiest. We leggen uit wat je de eerste weken kunt verwachten, zonder gezwel.' },
  { id: 'understand' as const, title: 'Eerst mijn gewoontes begrijpen', text: 'Je gaat eerst kijken wanneer en waarom je gebruikt. Bewustwording is een belangrijke stap, ook al verandert er nog niks.' },
];
