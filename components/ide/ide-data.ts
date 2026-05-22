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
  { label: 'Hoop',              emoji: '❤️', emotionKey: 'hoop'            as EmotionKey, color: '#EC4899' },
  { label: 'Rust',              emoji: '😔', emotionKey: 'moe'             as EmotionKey, color: '#6B9FD4' },
  { label: 'Groei',             emoji: '🔥', emotionKey: 'motivatie'       as EmotionKey, color: '#EF4444' },
  { label: 'Nieuwe kans',       emoji: '😊', emotionKey: 'blijdschap'      as EmotionKey, color: '#FFD700' },
  { label: 'Jij bent waardevol',emoji: '😎', emotionKey: 'zelfvertrouwen'  as EmotionKey, color: '#22D3EE' },
  { label: 'Blijf doorgaan',    emoji: '😶', emotionKey: 'alleen'          as EmotionKey, color: '#A78BFA' },
] as const;

// ── Dice faces ───────────────────────────────────────────────
export const DICE_FACES = [
  { value: 1, message: 'Geef vandaag iemand een compliment.',       emotionKey: 'blijdschap'     as EmotionKey },
  { value: 2, message: 'Neem vandaag vijf minuten voor jezelf.',    emotionKey: 'moe'            as EmotionKey },
  { value: 3, message: 'Vertel iemand wat je dankbaar voor bent.',  emotionKey: 'hoop'           as EmotionKey },
  { value: 4, message: 'Zet één kleine stap richting je doel.',     emotionKey: 'motivatie'      as EmotionKey },
  { value: 5, message: 'Zeg één positieve zin hardop over jezelf.', emotionKey: 'zelfvertrouwen' as EmotionKey },
  { value: 6, message: 'Stuur iemand een berichtje die je mist.',   emotionKey: 'alleen'         as EmotionKey },
] as const;

// ── Flip card messages ───────────────────────────────────────
export const FLIP_CARDS = [
  { quote: 'Je bent sterker dan je denkt.',         emotionKey: 'zelfvertrouwen' as EmotionKey },
  { quote: 'Elke dag is een nieuwe kans.',           emotionKey: 'hoop'           as EmotionKey },
  { quote: 'Rust is geen zwakte. Het is wijsheid.', emotionKey: 'moe'            as EmotionKey },
  { quote: 'Jouw verhaal verdient gehoord te worden.', emotionKey: 'alleen'      as EmotionKey },
  { quote: 'Kleine stappen tellen ook mee.',         emotionKey: 'motivatie'     as EmotionKey },
  { quote: 'Vreugde begint bij kleine momenten.',    emotionKey: 'blijdschap'    as EmotionKey },
  { quote: 'De storm duurt nooit eeuwig.',           emotionKey: 'stress'        as EmotionKey },
  { quote: 'Je bent nooit zo alleen als je denkt.',  emotionKey: 'alleen'        as EmotionKey },
];

export function randomFrom<T>(arr: readonly T[] | T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
