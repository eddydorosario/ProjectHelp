'use client';

import { supabase } from '@/lib/supabase';

// ─── Session ID ───────────────────────────────────────────────
// Anonymous, persisted to sessionStorage for visit duration.
// Rotates on every new browser session (tab open).

const SESSION_KEY = 'ph_sid';

function getSessionId(): string {
  try {
    let sid = sessionStorage.getItem(SESSION_KEY);
    if (!sid) {
      sid = crypto.randomUUID();
      sessionStorage.setItem(SESSION_KEY, sid);
    }
    return sid;
  } catch {
    return 'anon';
  }
}

function getDeviceType(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 768) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

// ─── Dedup guard ──────────────────────────────────────────────
// Prevent double-firing page_view for the same page in the same session.
const _fired = new Set<string>();

// ─── Core track function ──────────────────────────────────────

export type EventType =
  | 'page_view'
  | 'video_view'
  | 'story_view'
  | 'workshop_view'
  | 'contact_submit'
  | 'workshop_request'
  | 'language_interest'
  | 'cta_click';

export interface TrackOptions {
  eventType: EventType;
  page?: string;
  slug?: string;
  language?: string;
  organizationId?: string;
  country?: string;
  locale?: string;
  metadata?: Record<string, unknown>;
}

let _flushTimer: ReturnType<typeof setTimeout> | null = null;
const _queue: TrackOptions[] = [];

function scheduleFlush() {
  if (_flushTimer) return;
  _flushTimer = setTimeout(() => {
    _flushTimer = null;
    flush();
  }, 300);
}

async function flush() {
  if (!_queue.length) return;
  const batch = _queue.splice(0, _queue.length);
  const sessionId = getSessionId();
  const device = getDeviceType();
  const referrer = typeof document !== 'undefined' ? document.referrer?.slice(0, 200) || null : null;

  const rows = batch.map(e => ({
    event_type: e.eventType,
    session_id: sessionId,
    page: e.page ?? (typeof window !== 'undefined' ? window.location.pathname : '/'),
    slug: e.slug ?? null,
    language: e.language ?? 'nl',
    device_type: device,
    referrer,
    metadata: e.metadata ?? null,
    organization_id: e.organizationId ?? 'project-help-nl',
    country: e.country ?? 'NL',
    locale: e.locale ?? e.language ?? 'nl',
  }));

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase.from('analytics_events') as any).insert(rows);

  // Also bump daily summary
  const today = new Date().toISOString().slice(0, 10);

  // Group counts by organization so each org gets its own daily row.
  const orgGroups: Record<string, { counts: Record<string, number>; country: string }> = {};
  for (const e of batch) {
    const orgId = e.organizationId ?? 'project-help-nl';
    const country = e.country ?? 'NL';
    if (!orgGroups[orgId]) orgGroups[orgId] = { counts: {}, country };
    const col = eventToColumn(e.eventType, e.language);
    if (col) orgGroups[orgId].counts[col] = (orgGroups[orgId].counts[col] ?? 0) + 1;
    if (e.eventType === 'page_view') orgGroups[orgId].counts['page_views'] = (orgGroups[orgId].counts['page_views'] ?? 0) + 1;
  }

  if (Object.keys(orgGroups).length) {
    for (const [orgId, { counts: c, country }] of Object.entries(orgGroups)) {
      await (supabase as any).rpc('increment_analytics_daily', {
        p_date:              today,
        p_organization_id:   orgId,
        p_country:           country,
        p_page_views:        c['page_views']        ?? 0,
        p_video_views:       c['video_views']       ?? 0,
        p_story_views:       c['story_views']       ?? 0,
        p_workshop_views:    c['workshop_views']    ?? 0,
        p_contact_submits:   c['contact_submits']   ?? 0,
        p_workshop_requests: c['workshop_requests'] ?? 0,
        p_lang_en_interest:  c['lang_en_interest']  ?? 0,
        p_lang_pt_interest:  c['lang_pt_interest']  ?? 0,
      });
      await (supabase as any).rpc('refresh_daily_unique_sessions', {
        p_date: today,
        p_organization_id: orgId,
      });
    }
  }
}

function eventToColumn(type: EventType, lang?: string): string | null {
  switch (type) {
    case 'video_view':       return 'video_views';
    case 'story_view':       return 'story_views';
    case 'workshop_view':    return 'workshop_views';
    case 'contact_submit':   return 'contact_submits';
    case 'workshop_request': return 'workshop_requests';
    case 'language_interest':
      if (lang === 'en') return 'lang_en_interest';
      if (lang === 'pt') return 'lang_pt_interest';
      return null;
    default: return null;
  }
}

/** Track an event. Batches writes with 300ms debounce. */
export function track(options: TrackOptions) {
  if (typeof window === 'undefined') return;

  // Dedup page views
  if (options.eventType === 'page_view') {
    const key = `${getSessionId()}:${options.page ?? window.location.pathname}`;
    if (_fired.has(key)) return;
    _fired.add(key);
    // Forget after 30 min to allow re-counting genuine return visits
    setTimeout(() => _fired.delete(key), 30 * 60 * 1000);
  }

  _queue.push(options);
  scheduleFlush();
}
