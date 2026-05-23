'use client';

// ─── Types ───────────────────────────────────────────────────
export interface IdeMessage {
  id: string;
  text: string;
  emotionKey: string;
  active: boolean;
  createdAt: string;
}

export interface IdeBackground {
  id: string;
  url: string;
  label: string;
  tags: string[];
  active: boolean;
}

export interface IdeFrame {
  id: string;
  name: string;
  category: 'story' | 'camera' | 'event';
  active: boolean;
  preview?: string; // CSS description for preview
}

export interface IdeEvent {
  id: string;
  name: string;
  city: string;
  glowColor: string;
  active: boolean;
  linkedBackgrounds: string[];
}

export interface IdeTeamMember {
  id: string;
  name: string;
  city: string;
  team: string;
  active: boolean;
}

export interface IdeSettings {
  autoResetTimer: number;     // seconds
  defaultGlowColor: string;
  attractModeEnabled: boolean;
  outreachModeDefault: boolean;
  showLogo: boolean;
  idleTimeout: number;        // seconds
}

// ─── Default seed data ────────────────────────────────────────
export const DEFAULT_MESSAGES: IdeMessage[] = [
  { id: '1', text: 'Jouw vreugde is aanstekelijk. Deel het.', emotionKey: 'blijdschap', active: true, createdAt: '2026-05-01' },
  { id: '2', text: 'Rust nemen is ook kracht.', emotionKey: 'moe', active: true, createdAt: '2026-05-01' },
  { id: '3', text: 'Adem. Één stap tegelijk.', emotionKey: 'stress', active: true, createdAt: '2026-05-01' },
  { id: '4', text: 'Je verhaal is nog niet klaar.', emotionKey: 'hoop', active: true, createdAt: '2026-05-01' },
  { id: '5', text: 'Die vonk vanbinnen? Voed hem.', emotionKey: 'motivatie', active: true, createdAt: '2026-05-01' },
  { id: '6', text: 'Jij bent genoeg. Precies zoals je bent.', emotionKey: 'zelfvertrouwen', active: true, createdAt: '2026-05-01' },
  { id: '7', text: 'Alleen voelen is niet alleen zijn.', emotionKey: 'alleen', active: false, createdAt: '2026-05-01' },
  { id: '8', text: 'Moe zijn betekent dat je gegeven hebt. Dat telt.', emotionKey: 'moe', active: true, createdAt: '2026-05-02' },
  { id: '9', text: 'De druk voelt zwaar, maar jij bent zwaarder.', emotionKey: 'stress', active: true, createdAt: '2026-05-03' },
  { id: '10', text: 'Er zijn mensen die op jou wachten.', emotionKey: 'alleen', active: true, createdAt: '2026-05-04' },
];

export const DEFAULT_BACKGROUNDS: IdeBackground[] = [
  { id: 'bg1', url: '/ide/backgrounds/bg1.jpg', label: 'Nacht Stad',   tags: ['nacht', 'stad', 'neon'],      active: true },
  { id: 'bg2', url: '/ide/backgrounds/bg2.jpg', label: 'Zonsopgang',   tags: ['ochtend', 'hoop', 'warm'],    active: true },
  { id: 'bg3', url: '/ide/backgrounds/bg3.jpg', label: 'Kalm Water',   tags: ['rust', 'kalm', 'natuur'],     active: true },
  { id: 'bg4', url: '/ide/backgrounds/bg4.jpg', label: 'Urban Energie', tags: ['stad', 'energie', 'neon'],   active: true },
  { id: 'bg5', url: '/ide/backgrounds/bg5.jpg', label: 'Motivatie',    tags: ['motivatie', 'kracht', 'licht'], active: true },
];

export const DEFAULT_FRAMES: IdeFrame[] = [
  { id: 'f1', name: 'Warm Glow',     category: 'camera', active: true,  preview: 'radial warm' },
  { id: 'f2', name: 'Urban Neon',    category: 'camera', active: true,  preview: 'neon lines' },
  { id: 'f3', name: 'Cinematic',     category: 'camera', active: true,  preview: 'letterbox' },
  { id: 'f4', name: 'Celebration',   category: 'camera', active: true,  preview: 'rainbow burst' },
  { id: 'f5', name: 'Calm Mood',     category: 'camera', active: true,  preview: 'vignette' },
  { id: 'f6', name: 'Story A',       category: 'story',  active: true,  preview: 'particles' },
  { id: 'f7', name: 'Story B',       category: 'story',  active: true,  preview: 'giant quote' },
  { id: 'f8', name: 'Story C',       category: 'story',  active: true,  preview: 'pill center' },
];

export const DEFAULT_EVENTS: IdeEvent[] = [
  { id: 'e1', name: 'MegaHelp 2026',         city: 'Amsterdam', glowColor: '#FFD700', active: true,  linkedBackgrounds: ['bg4', 'bg1'] },
  { id: 'e2', name: 'Amsterdam Outreach',     city: 'Amsterdam', glowColor: '#EF4444', active: true,  linkedBackgrounds: ['bg1', 'bg4'] },
  { id: 'e3', name: 'School Event Utrecht',   city: 'Utrecht',   glowColor: '#22D3EE', active: false, linkedBackgrounds: ['bg2', 'bg3'] },
  { id: 'e4', name: 'Workshop Eindhoven',     city: 'Eindhoven', glowColor: '#EC4899', active: true,  linkedBackgrounds: ['bg5'] },
];

export const DEFAULT_TEAM_MEMBERS: IdeTeamMember[] = [
  { id: 't1', name: 'Yusuf Al-Amin',    city: 'Amsterdam', team: 'JVO',           active: true },
  { id: 't2', name: 'Layla Osman',      city: 'Rotterdam', team: 'Project HELP',  active: true },
  { id: 't3', name: 'Daan Jansen',      city: 'Utrecht',   team: 'Workshop Team', active: true },
  { id: 't4', name: 'Nadia Berntsen',   city: 'Almere',    team: 'JVO',           active: false },
];

export const DEFAULT_SETTINGS: IdeSettings = {
  autoResetTimer:      45,
  defaultGlowColor:    '#62acff',
  attractModeEnabled:  true,
  outreachModeDefault: true,
  showLogo:            true,
  idleTimeout:         60,
};

// ─── Simple localStorage hook ─────────────────────────────────
export function loadOrDefault<T>(key: string, def: T): T {
  if (typeof window === 'undefined') return def;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : def;
  } catch { return def; }
}

export function persist<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

export const STORE_KEYS = {
  messages:   'ide_admin_messages',
  backgrounds:'ide_admin_backgrounds',
  frames:     'ide_admin_frames',
  events:     'ide_admin_events',
  team:       'ide_admin_team',
  settings:   'ide_admin_settings',
} as const;
