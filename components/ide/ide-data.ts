export const CITIES = ['Amsterdam', 'Almere', 'Den Haag', 'Eindhoven', 'Rotterdam', 'Utrecht'];
export const TEAMS = ['JVO', 'Project HELP', 'Workshop Team'];

export const BACKGROUNDS = [
  '/ide/backgrounds/bg1.jpg',
  '/ide/backgrounds/bg2.jpg',
  '/ide/backgrounds/bg3.jpg',
  '/ide/backgrounds/bg4.jpg',
  '/ide/backgrounds/bg5.jpg',
];

export const EMOTIONS = [
  { key: 'blijdschap',      label: 'Blijdschap',      emoji: '😊', glow: '#FFD700' },
  { key: 'moe',             label: 'Moe',             emoji: '😔', glow: '#6B9FD4' },
  { key: 'stress',          label: 'Stress',          emoji: '😤', glow: '#F97316' },
  { key: 'hoop',            label: 'Hoop',            emoji: '❤️', glow: '#EC4899' },
  { key: 'motivatie',       label: 'Motivatie',       emoji: '🔥', glow: '#EF4444' },
  { key: 'zelfvertrouwen',  label: 'Zelfvertrouwen',  emoji: '😎', glow: '#22D3EE' },
  { key: 'alleen',          label: 'Alleen',          emoji: '😶', glow: '#A78BFA' },
] as const;

export type EmotionKey = typeof EMOTIONS[number]['key'];

export const MESSAGES: Record<EmotionKey, string[]> = {
  blijdschap: [
    'Jouw vreugde is aanstekelijk. Deel het.',
    'Dit gevoel is van jou. Koester het.',
    'Blijdschap begint van binnen. Jij hebt het.',
  ],
  moe: [
    'Rust nemen is ook kracht.',
    'Je hoeft niet altijd op te staan. Even ademen is genoeg.',
    'Moe zijn betekent dat je gegeven hebt. Dat telt.',
  ],
  stress: [
    'Adem. Één stap tegelijk.',
    'De druk voelt zwaar, maar jij bent zwaarder.',
    'Stress is tijdelijk. Jij bent blijvend.',
  ],
  hoop: [
    'Je verhaal is nog niet klaar.',
    'Er is nog meer voor jou.',
    'Hoop is een daad van moed. Jij doet het al.',
  ],
  motivatie: [
    'Die vonk vanbinnen? Voed hem.',
    'Jij bent precies waar je moet zijn om te beginnen.',
    'Energie is aanstekelijk. Gebruik de jouwe.',
  ],
  zelfvertrouwen: [
    'Jij bent genoeg. Precies zoals je bent.',
    'Geloof in jezelf is het begin van alles.',
    'Ze zagen je niet aankomen. Laat ze kijken.',
  ],
  alleen: [
    'Alleen voelen is niet alleen zijn.',
    'Er zijn mensen die op jou wachten.',
    'Jouw plek bestaat. We helpen je het vinden.',
  ],
};

// ── Wheel segments ──────────────────────────────────────────
export const WHEEL_SEGMENTS = [
  { label: 'Hoop',               emoji: '❤️', emotionKey: 'hoop'           as EmotionKey, color: '#EC4899', mood: 'Jij straalt hoop uit. Dat is zeldzaam.' },
  { label: 'Rust',               emoji: '😔', emotionKey: 'moe'            as EmotionKey, color: '#6B9FD4', mood: 'Adem. Rust is ook een keuze.' },
  { label: 'Groei',              emoji: '🔥', emotionKey: 'motivatie'      as EmotionKey, color: '#EF4444', mood: 'Jij groeit. Zelfs als je het niet ziet.' },
  { label: 'Nieuwe kans',        emoji: '😊', emotionKey: 'blijdschap'     as EmotionKey, color: '#FFD700', mood: 'Elke dag is een nieuwe start.' },
  { label: 'Jij bent waardevol', emoji: '😎', emotionKey: 'zelfvertrouwen' as EmotionKey, color: '#22D3EE', mood: 'Je verdient meer dan je denkt.' },
  { label: 'Blijf doorgaan',     emoji: '😶', emotionKey: 'alleen'         as EmotionKey, color: '#A78BFA', mood: 'Doorgaan is de moedigste keuze.' },
] as const;

// ── Dice challenge faces ─────────────────────────────────────
export const DICE_FACES = [
  { value: 1, challenge: 'Geef iemand naast je een compliment — nu, hardop.',      message: 'Complimenten zijn gratis. Geef ze weg.',      emotionKey: 'blijdschap'     as EmotionKey, icon: '💬' },
  { value: 2, challenge: 'Vertel één ding waar je trots op bent over jezelf.',      message: 'Trots zijn op jezelf is geen arrogantie.',    emotionKey: 'zelfvertrouwen' as EmotionKey, icon: '⭐' },
  { value: 3, challenge: 'Vertel iemand wat je aan hem of haar waardeert.',         message: 'Waardering uitspreken verandert relaties.',   emotionKey: 'hoop'           as EmotionKey, icon: '❤️' },
  { value: 4, challenge: 'Zet vandaag één kleine stap richting iets wat je wilt.', message: 'Actie is de taal van motivatie.',             emotionKey: 'motivatie'      as EmotionKey, icon: '🚀' },
  { value: 5, challenge: 'Neem nu drie diepe ademhalingen. Langzaam.',             message: 'Ademen is de reset die je verdient.',        emotionKey: 'stress'         as EmotionKey, icon: '🌬️' },
  { value: 6, challenge: 'Stuur iemand die je mist een berichtje. Nu.',            message: 'Verbinding begint met één bericht.',         emotionKey: 'alleen'         as EmotionKey, icon: '📱' },
] as const;

// ── Flip card deck ───────────────────────────────────────────
export const FLIP_CARDS = [
  { quote: 'Je bent sterker dan je denkt.',              emotionKey: 'zelfvertrouwen' as EmotionKey, glow: '#22D3EE', mood: 'deep' as const },
  { quote: 'Elke dag is een nieuwe kans.',               emotionKey: 'hoop'           as EmotionKey, glow: '#EC4899', mood: 'warm' as const },
  { quote: 'Rust is geen zwakte. Het is wijsheid.',      emotionKey: 'moe'            as EmotionKey, glow: '#6B9FD4', mood: 'calm' as const },
  { quote: 'Jouw verhaal verdient gehoord te worden.',   emotionKey: 'alleen'         as EmotionKey, glow: '#A78BFA', mood: 'deep' as const },
  { quote: 'Kleine stappen tellen ook mee.',             emotionKey: 'motivatie'      as EmotionKey, glow: '#EF4444', mood: 'fire' as const },
  { quote: 'Vreugde begint bij kleine momenten.',        emotionKey: 'blijdschap'     as EmotionKey, glow: '#FFD700', mood: 'warm' as const },
  { quote: 'De storm duurt nooit eeuwig.',               emotionKey: 'stress'         as EmotionKey, glow: '#F97316', mood: 'storm' as const },
  { quote: 'Je bent nooit zo alleen als je denkt.',      emotionKey: 'alleen'         as EmotionKey, glow: '#A78BFA', mood: 'calm' as const },
];

// ── This or That pairs ───────────────────────────────────────
export interface ThisOrThatItem {
  id: string;
  a: string;
  b: string;
  revealA: string;
  revealB: string;
  emotionKeyA: EmotionKey;
  emotionKeyB: EmotionKey;
  glowA: string;
  glowB: string;
}

export const THIS_OR_THAT: ThisOrThatItem[] = [
  {
    id: 'tot1',
    a: 'Roem', b: 'Rust',
    revealA: 'Je droomt groot. Dat is prachtig. Vergeet je kern niet.',
    revealB: 'Jij kiest bewust. Dat is een van de sterkste dingen.',
    emotionKeyA: 'motivatie', emotionKeyB: 'moe',
    glowA: '#FFD700', glowB: '#6B9FD4',
  },
  {
    id: 'tot2',
    a: 'Druk leven', b: 'Rustig leven',
    revealA: 'Jij houdt van beweging. Zorg wel voor jezelf onderweg.',
    revealB: 'Stilte is kracht. Jij weet wat je nodig hebt.',
    emotionKeyA: 'stress', emotionKeyB: 'moe',
    glowA: '#F97316', glowB: '#6B9FD4',
  },
  {
    id: 'tot3',
    a: 'Alleen zijn', b: 'Omringd zijn',
    revealA: 'Ruimte voor jezelf is heilig. Je eigen gezelschap telt.',
    revealB: 'Je bloeit bij mensen. Verbinding is jouw kracht.',
    emotionKeyA: 'alleen', emotionKeyB: 'blijdschap',
    glowA: '#A78BFA', glowB: '#FFD700',
  },
  {
    id: 'tot4',
    a: 'Zeggen wat je denkt', b: 'Luisteren',
    revealA: 'Je stem telt. Gebruik hem met zorg.',
    revealB: 'Luisteren is een gave. Mensen voelen dat bij jou.',
    emotionKeyA: 'zelfvertrouwen', emotionKeyB: 'hoop',
    glowA: '#22D3EE', glowB: '#EC4899',
  },
  {
    id: 'tot5',
    a: 'Droom groot', b: 'Leef nu',
    revealA: 'Jij bent een dromer. Dromen zijn de start van alles.',
    revealB: 'Aanwezig zijn is zeldzaam. Jij doet het al.',
    emotionKeyA: 'motivatie', emotionKeyB: 'blijdschap',
    glowA: '#EF4444', glowB: '#FFD700',
  },
  {
    id: 'tot6',
    a: 'Eerlijkheid', b: 'Vriendelijkheid',
    revealA: 'Eerlijkheid kost moed. Jij hebt die moed.',
    revealB: 'De wereld heeft meer vriendelijkheid nodig. Jij geeft het.',
    emotionKeyA: 'zelfvertrouwen', emotionKeyB: 'hoop',
    glowA: '#22D3EE', glowB: '#EC4899',
  },
];

// ── Mystery Doors ────────────────────────────────────────────
export interface MysteryDoor {
  id: string;
  label: string;
  energy: string;
  glow: string;
  gradient: string;
  reveal: string;
  emotionKey: EmotionKey;
}

export const MYSTERY_DOORS: MysteryDoor[] = [
  {
    id: 'door1',
    label: 'De Blauwe Deur',
    energy: 'Kalm · Helder · Sereen',
    glow: '#62acff',
    gradient: 'linear-gradient(160deg, #0d2647 0%, #062040 100%)',
    reveal: 'Achter deze deur ligt rust. Niet de rust van stilstand — de rust van iemand die weet wie hij is.',
    emotionKey: 'moe',
  },
  {
    id: 'door2',
    label: 'De Gouden Deur',
    energy: 'Kracht · Vuur · Licht',
    glow: '#FFD700',
    gradient: 'linear-gradient(160deg, #2a1a00 0%, #1a1000 100%)',
    reveal: 'Achter deze deur brandt jouw vuur. Het wacht al op jou. Ga er naartoe.',
    emotionKey: 'motivatie',
  },
  {
    id: 'door3',
    label: 'De Rode Deur',
    energy: 'Kracht · Energie · Passie',
    glow: '#EF4444',
    gradient: 'linear-gradient(160deg, #2d0606 0%, #1a0404 100%)',
    reveal: 'Achter deze deur brandt vuur. Jouw vuur. Gebruik het om iets te bouwen dat telt.',
    emotionKey: 'motivatie',
  },
];

// ── Mood Meter stops ─────────────────────────────────────────
export interface MoodStop {
  key: EmotionKey;
  label: string;
  emoji: string;
  glow: string;
  position: number; // 0–100
  reveal: string;
}

export const MOOD_STOPS: MoodStop[] = [
  { key: 'moe',           label: 'Uitgeput',    emoji: '😮‍💨', glow: '#6B9FD4', position: 0,   reveal: 'Uitgeput zijn is ook iets zeggen over hoe hard je hebt gegeven. Neem even adem.' },
  { key: 'stress',        label: 'Onder druk',  emoji: '😤',  glow: '#F97316', position: 20,  reveal: 'De druk is echt. Maar jij bent sterker dan je nu voelt. Eén stap.' },
  { key: 'alleen',        label: 'Verloren',    emoji: '😶',  glow: '#A78BFA', position: 38,  reveal: 'Verloren voelen is niet het einde. Het is soms het begin van iets nieuws.' },
  { key: 'hoop',          label: 'Hoopvol',     emoji: '❤️',  glow: '#EC4899', position: 57,  reveal: 'Hoop is zeldzaam en dapper. Jij draagt het al.' },
  { key: 'zelfvertrouwen',label: 'Sterk',       emoji: '💪',  glow: '#22D3EE', position: 78,  reveal: 'Jij weet wat je waard bent. Dat uitstralen is het mooiste wat je kunt doen.' },
  { key: 'motivatie',     label: 'On fire',     emoji: '🔥',  glow: '#EF4444', position: 100, reveal: 'Die energie — gebruik hem. Zet vandaag één grote stap.' },
];

export function randomFrom<T>(arr: readonly T[] | T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
