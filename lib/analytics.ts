'use client';

import { supabase } from '@/lib/supabase';

// ─── Session ID ───────────────────────────────────────────────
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
// Prevents double-firing page_view for the same path in one session.
const _fired = new Set<string>();

// ─── Types ────────────────────────────────────────────────────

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

// ─── Batch queue ──────────────────────────────────────────────

let _flushTimer: ReturnType<typeof setTimeout> | null = null;
const _queue: TrackOptions[] = [];

function scheduleFlush() {
  if (_flushTimer) return;
  _flushTimer = setTimeout(() => {
    _flushTimer = null;
    flush().catch(() => {});
  }, 500);
}

// ─── eventToColumn ────────────────────────────────────────────

function eventToColumn(type: EventType, lang?: string): string | null {
  switch (type) {
    case 'video_view':        return 'video_views';
    case 'story_view':        return 'story_views';
    case 'workshop_view':     return 'workshop_views';
    case 'contact_submit':    return 'contact_submits';
    case 'workshop_request':  return 'workshop_requests';
    case 'language_interest':
      if (lang === 'en') return 'lang_en_interest';
      if (lang === 'pt') return 'lang_pt_interest';
      return null;
    default: return null;
  }
}

// ─── Flush ────────────────────────────────────────────────────
// Two fully-isolated try/catch blocks so a failure in one
// never affects the other, and neither ever crashes the UI.

async function flush() {
  if (!_queue.length) return;
  const batch = _queue.splice(0, _queue.length);

  // 1. Insert raw events — silent fail, never blocks
  try {
    const sessionId = getSessionId();
    const device = getDeviceType();
    const referrer =
      typeof document !== 'undefined'
        ? document.referrer?.slice(0, 200) || null
        : null;

    const rows = batch.map(e => ({
      event_type: e.eventType,
      session_id: sessionId,
      page:
        e.page ??
        (typeof window !== 'undefined' ? window.location.pathname : '/'),
      slug: e.slug ?? null,
      language: e.language ?? 'nl',
      device_type: device,
      referrer,
      metadata: e.metadata ?? null,
    }));

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('analytics_events') as any).insert(rows);
  } catch {
    // silent — never crash the UI
  }

  // 2. Bump daily summary via atomic RPC — resolves all 409 conflicts
  try {
    const today = new Date().toISOString().slice(0, 10);
    const counts: Record<string, number> = {};

    for (const e of batch) {
      if (e.eventType === 'page_view') {
        counts['page_views'] = (counts['page_views'] ?? 0) + 1;
      }
      const col = eventToColumn(e.eventType, e.language);
      if (col) counts[col] = (counts[col] ?? 0) + 1;
    }

    if (Object.keys(counts).length) {
      // Uses INSERT … ON CONFLICT (date) DO UPDATE SET col = col + delta
      // atomically — no race condition, no 409.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase as any).rpc('increment_analytics_daily', {
        p_date: today,
        p_counts: counts,
      });
    }
  } catch {
    // silent — never crash the UI
  }
}

// ─── Public track function ────────────────────────────────────

/** Track an event. Batches writes with 500 ms debounce. Never throws. */
export function track(options: TrackOptions) {
  if (typeof window === 'undefined') return;

  try {
    // Dedup page_view per path per session (forget after 30 min)
    if (options.eventType === 'page_view') {
      const key = `${getSessionId()}:${options.page ?? window.location.pathname}`;
      if (_fired.has(key)) return;
      _fired.add(key);
      setTimeout(() => _fired.delete(key), 30 * 60 * 1000);
    }

    _queue.push(options);
    scheduleFlush();
  } catch {
    // silent
  }
}
