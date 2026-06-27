/**
 * Standalone (non-React) i18n helpers.
 *
 * Use these in server components, utilities, and anywhere React hooks
 * are not available. For React components, prefer `useLocale()` from
 * `lib/i18n/context.tsx` paired with `t()` here.
 */

import { nl } from '@/locales/nl';
import { fr } from '@/locales/fr';
import { DEFAULT_LOCALE, isValidLocale, type Locale } from './i18n/config';
import type { TranslationDict } from '@/locales/nl';

const STORAGE_KEY = 'ph_locale';

const DICTIONARIES: Record<Locale, TranslationDict> = {
  nl,
  fr,
  // pt and en will be added here when their locale files exist
  en: nl,
  pt: nl,
};

/**
 * Translate a dot-separated key like "common.save" or "admin.title".
 * Falls back to Dutch when the key is missing in the requested locale.
 */
export function t(key: string, locale?: Locale): string {
  const dict = DICTIONARIES[locale ?? getLocale()];
  const parts = key.split('.');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let value: any = dict;
  for (const part of parts) {
    if (value == null || typeof value !== 'object') { value = undefined; break; }
    value = value[part];
  }
  if (typeof value === 'string') return value;

  // Fallback to Dutch
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let fallback: any = nl;
  for (const part of parts) {
    if (fallback == null || typeof fallback !== 'object') { fallback = undefined; break; }
    fallback = fallback[part];
  }
  return typeof fallback === 'string' ? fallback : key;
}

/**
 * Get the current locale from localStorage (browser only).
 * Returns DEFAULT_LOCALE ('nl') in SSR / non-browser contexts.
 */
export function getLocale(): Locale {
  if (typeof window === 'undefined') return DEFAULT_LOCALE;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && isValidLocale(stored)) return stored;
  } catch { /* noop */ }
  return DEFAULT_LOCALE;
}

/**
 * Persist a locale choice to localStorage (browser only).
 */
export function setLocale(locale: Locale): void {
  if (typeof window === 'undefined') return;
  try { localStorage.setItem(STORAGE_KEY, locale); } catch { /* noop */ }
}
