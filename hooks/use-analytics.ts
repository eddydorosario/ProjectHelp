'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { track, type EventType, type TrackOptions } from '@/lib/analytics';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { getOrgCountry } from '@/lib/org-context';

/** Auto-tracks page_view whenever the pathname changes. */
export function usePageTracking() {
  const pathname = usePathname();
  const { locale, organizationId } = usePublicLocale();

  useEffect(() => {
    if (!pathname) return;
    track({
      eventType: 'page_view',
      page: pathname,
      language: locale,
      organizationId,
      country: getOrgCountry(organizationId),
      locale,
    });
  }, [pathname, locale, organizationId]);
}

/** One-shot event tracker — call the returned function to fire an event. */
export function useTrack() {
  const { locale, organizationId } = usePublicLocale();
  return (options: TrackOptions) => track({
    ...options,
    language: options.language ?? locale,
    organizationId: options.organizationId ?? organizationId,
    country: options.country ?? getOrgCountry(organizationId),
    locale: options.locale ?? locale,
  });
}

/** Track a specific content view on mount (story, video, workshop). */
export function useContentView(
  type: Extract<EventType, 'story_view' | 'video_view' | 'workshop_view'>,
  slug: string | undefined,
  language = 'nl'
) {
  const { locale, organizationId } = usePublicLocale();
  useEffect(() => {
    if (!slug) return;
    track({
      eventType: type,
      slug,
      language,
      page: window.location.pathname,
      organizationId,
      country: getOrgCountry(organizationId),
      locale: language,
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);
}
