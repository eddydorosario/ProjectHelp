'use client';

// ─── Event types ──────────────────────────────────────────────
export type IdeActivityType = 'emotion' | 'wheel' | 'dice' | 'flip';

export type IdeTrackEvent =
  | 'activity_started'
  | 'activity_completed'
  | 'emotion_selected'
  | 'story_card_generated'
  | 'ide_moment_created'
  | 'export_completed'
  | 'share_triggered';

export interface IdeInteraction {
  id:           string;
  event:        IdeTrackEvent;
  timestamp:    string;   // ISO
  city:         string;
  team:         string;
  eventName:    string;
  activity:     IdeActivityType | '';
  emotionKey:   string;
  exported:     boolean;
  shared:       boolean;
}

// ─── Storage ──────────────────────────────────────────────────
const INTERACTIONS_KEY = 'ide_analytics_interactions';
const MAX_STORED       = 2000; // rolling window

export function loadInteractions(): IdeInteraction[] {
  if (typeof window === 'undefined') return SEED_INTERACTIONS;
  try {
    const raw = localStorage.getItem(INTERACTIONS_KEY);
    if (!raw) return SEED_INTERACTIONS;
    const parsed = JSON.parse(raw) as IdeInteraction[];
    return parsed.length ? parsed : SEED_INTERACTIONS;
  } catch { return SEED_INTERACTIONS; }
}

export function saveInteractions(list: IdeInteraction[]): void {
  if (typeof window === 'undefined') return;
  try {
    const trimmed = list.slice(-MAX_STORED);
    localStorage.setItem(INTERACTIONS_KEY, JSON.stringify(trimmed));
  } catch {}
}

export function trackInteraction(partial: Omit<IdeInteraction, 'id' | 'timestamp'>): void {
  const all = loadInteractions();
  const entry: IdeInteraction = {
    ...partial,
    id:        `i_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
  };
  saveInteractions([...all, entry]);
}

export function clearInteractions(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(INTERACTIONS_KEY);
}

// ─── Derived stats helpers ────────────────────────────────────
export function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export function isToday(ts: string): boolean {
  return ts.slice(0, 10) === todayStr();
}

export function isThisWeek(ts: string): boolean {
  const d    = new Date(ts);
  const now  = new Date();
  const diff = (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
  return diff <= 7;
}

export function countBy<T>(arr: T[], key: (item: T) => string): Record<string, number> {
  return arr.reduce<Record<string, number>>((acc, item) => {
    const k = key(item);
    acc[k] = (acc[k] || 0) + 1;
    return acc;
  }, {});
}

export function topN(counts: Record<string, number>, n: number): [string, number][] {
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n);
}

// ─── Seed data (realistic-looking mock interactions) ──────────
function makeDay(dayOffset: number, count: number): IdeInteraction[] {
  const date = new Date();
  date.setDate(date.getDate() - dayOffset);
  const dateStr = date.toISOString().slice(0, 10);

  const cities    = ['Amsterdam', 'Almere', 'Den Haag', 'Eindhoven', 'Rotterdam', 'Utrecht'];
  const teams     = ['JVO', 'Project HELP', 'Workshop Team'];
  const events    = ['MegaHelp 2026', 'Amsterdam Outreach', 'Workshop Eindhoven', ''];
  const activities: IdeActivityType[] = ['emotion', 'wheel', 'dice', 'flip'];
  const emotions  = ['blijdschap', 'moe', 'stress', 'hoop', 'motivatie', 'zelfvertrouwen', 'alleen'];
  // weighted toward popular emotions
  const weightedEmotions = [
    ...Array(5).fill('hoop'),
    ...Array(4).fill('motivatie'),
    ...Array(4).fill('zelfvertrouwen'),
    ...Array(3).fill('blijdschap'),
    ...Array(3).fill('stress'),
    ...Array(2).fill('moe'),
    ...Array(2).fill('alleen'),
  ];
  const weightedActivities: IdeActivityType[] = [
    ...Array(6).fill('emotion'),
    ...Array(4).fill('wheel'),
    ...Array(3).fill('flip'),
    ...Array(2).fill('dice'),
  ];

  const rand = <T>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

  return Array.from({ length: count }, (_, i) => {
    const hour   = 9 + Math.floor(Math.random() * 9);
    const minute = Math.floor(Math.random() * 60);
    const ts     = `${dateStr}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00.000Z`;
    const exported = Math.random() > 0.45;
    return {
      id:        `seed_${dayOffset}_${i}`,
      event:     'ide_moment_created' as IdeTrackEvent,
      timestamp: ts,
      city:      rand(cities),
      team:      rand(teams),
      eventName: rand(events),
      activity:  rand(weightedActivities),
      emotionKey: rand(weightedEmotions),
      exported,
      shared:    exported && Math.random() > 0.55,
    };
  });
}

export const SEED_INTERACTIONS: IdeInteraction[] = [
  ...makeDay(0, 23),
  ...makeDay(1, 38),
  ...makeDay(2, 31),
  ...makeDay(3, 45),
  ...makeDay(4, 19),
  ...makeDay(5, 27),
  ...makeDay(6, 33),
  ...makeDay(7, 41),
  ...makeDay(8, 28),
  ...makeDay(9, 36),
  ...makeDay(10, 22),
  ...makeDay(11, 44),
  ...makeDay(12, 18),
  ...makeDay(13, 29),
];
