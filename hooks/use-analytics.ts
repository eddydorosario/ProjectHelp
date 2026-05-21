'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { track, type EventType, type TrackOptions } from '@/lib/analytics';
import { parseLocaleFromPath } from '@/lib/i18n/config';

/** Auto-tracks page_view whenever the pathname changes. */
export function usePageTracking() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    const { locale } = parseLocaleFromPath(pathname);
    track({ eventType: 'page_view', page: pathname, language: locale });
  }, [pathname]);
}

/** One-shot event tracker — call the returned function to fire an event. */
export function useTrack() {
  return (options: TrackOptions) => track(options);
}

/** Track a specific content view on mount (story, video, workshop). */
export function useContentView(
  type: Extract<EventType, 'story_view' | 'video_view' | 'workshop_view'>,
  slug: string | undefined,
  language = 'nl'
) {
  useEffect(() => {
    if (!slug) return;
    track({ eventType: type, slug, language, page: window.location.pathname });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);
}
