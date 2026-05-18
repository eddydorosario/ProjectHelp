'use client';

import { usePageTracking } from '@/hooks/use-analytics';

/** Renders nothing — just activates page-view tracking for every route. */
export default function AnalyticsTracker() {
  usePageTracking();
  return null;
}
