'use client';

/**
 * usePublicLocale — public website locale + organization context.
 *
 * Priority chain (public):
 *   1. URL path prefix (/fr/..., /pt/..., etc.)
 *   2. organization default language
 *   3. English (public fallback)
 *
 * Returns the resolved locale, the matching organizationId, and a t()
 * function scoped to that locale.
 *
 * IMPORTANT: locale never changes organization access. The organizationId
 * is derived FROM the locale, not the other way around.
 */

import { useLocale } from '@/lib/i18n/context';
import { t as tFn } from '@/lib/i18n';
import { getPublicOrgId } from '@/lib/org-context';
import { useCallback } from 'react';
import type { Locale } from '@/lib/i18n/config';

export interface PublicLocaleState {
  /** Active locale derived from URL path */
  locale: Locale;
  /** Organization ID that matches the current locale */
  organizationId: string;
  /** Translation helper scoped to the current locale */
  t: (key: string) => string;
}

export function usePublicLocale(): PublicLocaleState {
  const { locale } = useLocale();
  const organizationId = getPublicOrgId(locale);
  const t = useCallback((key: string) => tFn(key, locale), [locale]);
  return { locale, organizationId, t };
}
