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
  { key: 'blijdschap', label: 'Blijdschap', emoji: '😊', glow: '#FFD700' },
  { key: 'moe',        label: 'Moe',        emoji: '😔', glow: '#6B9FD4' },
  { key: 'stress',     label: 'Stress',     emoji: '😤', glow: '#F97316' },
  { key: 'hoop',       label: 'Hoop',       emoji: '❤️', glow: '#EC4899' },
  { key: 'motivatie',  label: 'Motivatie',  emoji: '🔥', glow: '#EF4444' },
  { key: 'zelfvertrouwen', label: 'Zelfvertrouwen', emoji: '😎', glow: '#22D3EE' },
  { key: 'alleen',     label: 'Alleen',     emoji: '😶', glow: '#A78BFA' },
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

export function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
