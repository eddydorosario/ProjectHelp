'use client';

import { loadOrDefault, persist } from '@/components/ide/admin/ide-admin-store';
import type { ActivityType } from '@/components/ide/ActivitySelect';

export type CampaignMood = 'energetic' | 'calm' | 'warm' | 'bold' | 'default';
export type CampaignEventType = 'outreach' | 'school' | 'workshop' | 'festival' | 'custom';

export interface IdeCampaign {
  id: string;
  name: string;
  slug: string;
  city: string;
  eventType: CampaignEventType;
  mood: CampaignMood;
  glowColor: string;
  introTitle: string;
  introSubtitle: string;
  introEnabled: boolean;
  backgrounds: string[];           // URLs or empty = use defaults
  activityPriority: ActivityType[]; // ordered list — empty = default order
  active: boolean;
  scans: number;
  interactions: number;
  createdAt: string;
}

export const DEFAULT_CAMPAIGNS: IdeCampaign[] = [
  {
    id: 'c1',
    name: 'MegaHelp Mode',
    slug: 'megahelp',
    city: 'Amsterdam',
    eventType: 'festival',
    mood: 'energetic',
    glowColor: '#FFD700',
    introTitle: 'MegaHelp 2026',
    introSubtitle: 'Jouw moment. Jouw kracht.',
    introEnabled: true,
    backgrounds: [],
    activityPriority: ['wheel', 'dice', 'thisorthat', 'emotion', 'flip', 'doors', 'mood'],
    active: true,
    scans: 312,
    interactions: 287,
    createdAt: '2026-05-01',
  },
  {
    id: 'c2',
    name: 'School Stress Week',
    slug: 'schoolstress',
    city: '',
    eventType: 'school',
    mood: 'calm',
    glowColor: '#6B9FD4',
    introTitle: 'School Stress Week',
    introSubtitle: 'Adem. Voel. Ga door.',
    introEnabled: true,
    backgrounds: [],
    activityPriority: ['mood', 'emotion', 'flip', 'doors', 'thisorthat', 'wheel', 'dice'],
    active: true,
    scans: 148,
    interactions: 134,
    createdAt: '2026-05-10',
  },
  {
    id: 'c3',
    name: 'Amsterdam Outreach',
    slug: 'amsterdam',
    city: 'Amsterdam',
    eventType: 'outreach',
    mood: 'bold',
    glowColor: '#EF4444',
    introTitle: 'Amsterdam',
    introSubtitle: 'Van de straat, voor de straat.',
    introEnabled: true,
    backgrounds: [],
    activityPriority: ['emotion', 'wheel', 'thisorthat', 'dice', 'flip', 'doors', 'mood'],
    active: true,
    scans: 203,
    interactions: 189,
    createdAt: '2026-05-15',
  },
];

export const CAMPAIGN_STORE_KEY = 'ide_admin_campaigns';

export function loadCampaigns(): IdeCampaign[] {
  return loadOrDefault<IdeCampaign[]>(CAMPAIGN_STORE_KEY, DEFAULT_CAMPAIGNS);
}

export function saveCampaigns(campaigns: IdeCampaign[]): void {
  persist(CAMPAIGN_STORE_KEY, campaigns);
}

export function findCampaign(params: {
  campaign?: string;
  city?: string;
  event?: string;
}): IdeCampaign | null {
  const all = loadCampaigns();
  const active = all.filter(c => c.active);

  if (params.campaign) {
    const found = active.find(c => c.slug.toLowerCase() === params.campaign!.toLowerCase());
    if (found) return found;
  }
  if (params.event) {
    const found = active.find(c =>
      c.name.toLowerCase().includes(params.event!.toLowerCase()) ||
      c.slug.toLowerCase().includes(params.event!.toLowerCase())
    );
    if (found) return found;
  }
  if (params.city) {
    const found = active.find(c => c.city.toLowerCase() === params.city!.toLowerCase());
    if (found) return found;
  }
  return null;
}

export function incrementCampaignScan(slug: string): void {
  const all = loadCampaigns();
  const idx = all.findIndex(c => c.slug === slug);
  if (idx !== -1) {
    all[idx] = { ...all[idx], scans: all[idx].scans + 1 };
    saveCampaigns(all);
  }
}

export function incrementCampaignInteraction(slug: string): void {
  const all = loadCampaigns();
  const idx = all.findIndex(c => c.slug === slug);
  if (idx !== -1) {
    all[idx] = { ...all[idx], interactions: all[idx].interactions + 1 };
    saveCampaigns(all);
  }
}

export const MOOD_META: Record<CampaignMood, { label: string; description: string; glowSuggestion: string }> = {
  energetic: { label: 'Energiek',  description: 'Feestelijk, krachtig, hoge energie',  glowSuggestion: '#FFD700' },
  calm:      { label: 'Kalm',      description: 'Rustgevend, zacht, emotioneel veilig', glowSuggestion: '#6B9FD4' },
  warm:      { label: 'Warm',      description: 'Verbindend, hart, empathisch',         glowSuggestion: '#EC4899' },
  bold:      { label: 'Bold',      description: 'Sterk, urban, zelfverzekerd',          glowSuggestion: '#EF4444' },
  default:   { label: 'Standaard', description: 'Gebruik standaard IDE stijl',          glowSuggestion: '#62acff' },
};

export const EVENT_TYPE_META: Record<CampaignEventType, { label: string; emoji: string }> = {
  outreach: { label: 'Outreach',  emoji: '🌍' },
  school:   { label: 'School',    emoji: '📚' },
  workshop: { label: 'Workshop',  emoji: '🛠️' },
  festival: { label: 'Festival',  emoji: '🎉' },
  custom:   { label: 'Custom',    emoji: '✦' },
};
