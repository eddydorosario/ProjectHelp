/**
 * Standalone (non-React) i18n helpers.
 *
 * Use these in server components, utilities, and anywhere React hooks
 * are not available. For React components use `useLanguage()` from
 * `hooks/useLanguage.ts`.
 */

import { nl } from '@/locales/nl';
import { fr } from '@/locales/fr';
import { en } from '@/locales/en';
import { pt } from '@/locales/pt';
import { es } from '@/locales/es';
import { pl } from '@/locales/pl';
import { DEFAULT_LOCALE, ADMIN_FALLBACK_LOCALE, isValidLocale, type Locale } from './i18n/config';
import type { TranslationDict } from '@/locales/nl';

const STORAGE_KEY = 'ph_locale';

const DICTIONARIES: Partial<Record<string, TranslationDict>> = {
  nl,
  fr,
  en,
  pt,
  es,
  pl,
};

/**
 * Translate a dot-separated key like "common.save" or "admin.title".
 * Falls back to Dutch when the key is missing in the requested locale.
 */
export function t(key: string, locale?: Locale): string {
  const resolved = locale ?? getLocale();
  const dict = DICTIONARIES[resolved];
  const value = resolvePath(dict, key);
  if (typeof value === 'string') return value;
  // Fallback to Dutch
  const fallback = resolvePath(nl, key);
  return typeof fallback === 'string' ? fallback : key;
}

function resolvePath(obj: unknown, key: string): unknown {
  const parts = key.split('.');
  let cur: unknown = obj;
  for (const part of parts) {
    if (cur == null || typeof cur !== 'object') return undefined;
    cur = (cur as Record<string, unknown>)[part];
  }
  return cur;
}

/**
 * Get the current locale from localStorage (browser only).
 * Returns ADMIN_FALLBACK_LOCALE in SSR / non-browser contexts.
 */
export function getLocale(): Locale {
  if (typeof window === 'undefined') return ADMIN_FALLBACK_LOCALE;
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
