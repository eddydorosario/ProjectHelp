'use client';

import { useEffect } from 'react';
import { useLocale } from '@/lib/i18n/context';
import { LOCALE_LANG_TAG } from '@/lib/i18n/config';

/**
 * Updates <html lang=""> whenever the active locale changes.
 * Must be rendered inside LocaleProvider.
 */
export default function LocaleHtmlSetup() {
  const { locale } = useLocale();
  useEffect(() => {
    document.documentElement.lang = LOCALE_LANG_TAG[locale];
  }, [locale]);
  return null;
}
