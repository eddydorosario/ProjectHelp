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
  }));

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase.from('analytics_events') as any).insert(rows);

  // Also bump daily summary
  const today = new Date().toISOString().slice(0, 10);
  const counts: Record<string, number> = {};
  for (const e of batch) {
    const col = eventToColumn(e.eventType, e.language);
    if (col) counts[col] = (counts[col] ?? 0) + 1;
    if (e.eventType === 'page_view') counts['page_views'] = (counts['page_views'] ?? 0) + 1;
  }

  if (Object.keys(counts).length) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: existing } = await (supabase.from('analytics_daily') as any)
      .select('*')
      .eq('date', today)
      .maybeSingle();

    if (existing) {
      const update: Record<string, number> = {};
      for (const [col, n] of Object.entries(counts)) {
        update[col] = (existing[col] ?? 0) + n;
      }
      // Recalculate unique sessions
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { count } = await (supabase.from('analytics_events') as any)
        .select('session_id', { count: 'exact', head: true })
        .gte('created_at', today)
        .lt('created_at', new Date(Date.now() + 86400_000).toISOString().slice(0, 10));
      if (count != null) update['unique_sessions'] = count;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase.from('analytics_daily') as any).update(update).eq('date', today);
    } else {
      const insert: Record<string, unknown> = { date: today, unique_sessions: 1, ...counts };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase.from('analytics_daily') as any).insert(insert);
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
