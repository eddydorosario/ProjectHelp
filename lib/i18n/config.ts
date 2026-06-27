// i18n configuration — add new locales here to extend support

export const LOCALES = ['nl', 'fr', 'en', 'pt'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'nl';

export const LOCALE_LABELS: Record<Locale, string> = {
  nl: 'Nederlands',
  fr: 'Français',
  en: 'English',
  pt: 'Português',
};

export const LOCALE_SHORT: Record<Locale, string> = {
  nl: 'NL',
  fr: 'FR',
  en: 'EN',
  pt: 'PT',
};

export const LOCALE_FLAGS: Record<Locale, string> = {
  nl: '🇳🇱',
  fr: '🇫🇷',
  en: '🇬🇧',
  pt: '🇧🇷',
};

/** Language tag used in <html lang=""> and hreflang attributes */
export const LOCALE_LANG_TAG: Record<Locale, string> = {
  nl: 'nl-NL',
  fr: 'fr-FR',
  en: 'en-GB',
  pt: 'pt-BR',
};

export function isValidLocale(value: unknown): value is Locale {
  return LOCALES.includes(value as Locale);
}

/**
 * Given a pathname like /fr/workshops or /workshops,
 * extract the locale and the path without locale prefix.
 */
export function parseLocaleFromPath(pathname: string): { locale: Locale; path: string } {
  const segments = pathname.split('/').filter(Boolean);
  const first = segments[0];
  if (isValidLocale(first) && first !== DEFAULT_LOCALE) {
    const path = '/' + segments.slice(1).join('/') || '/';
    return { locale: first, path };
  }
  return { locale: DEFAULT_LOCALE, path: pathname };
}

/**
 * Build a localised href.
 * Dutch (default) → no prefix: /workshops
 * French → /fr/workshops
 */
export function localePath(path: string, locale: Locale): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) return clean;
  return `/${locale}${clean === '/' ? '' : clean}`;
}
