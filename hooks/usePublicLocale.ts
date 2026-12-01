'use client';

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
  const { locale, international } = useLocale();
  // On the Dutch site, English is a translation of the same organization's public content.
  const organizationId = getPublicOrgId(locale === 'en' && !international ? 'nl' : locale);
  const t = useCallback((key: string) => tFn(key, locale), [locale]);
  return { locale, organizationId, t };
}
