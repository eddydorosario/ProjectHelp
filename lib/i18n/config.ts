// i18n configuration — locales are derived dynamically so new countries
// created by the onboarding flow never 404. The built-in list covers the
// known locales; any other 2-letter code is accepted as a valid locale and
// served via the ComingSoonOverlay until translations are added.

const BUILTIN_LOCALES = ['nl', 'fr', 'en', 'pt', 'es', 'pl', 'de', 'it', 'ro'] as const;
type BuiltinLocale = (typeof BUILTIN_LOCALES)[number];

export type Locale = BuiltinLocale | (string & {});

export const DEFAULT_LOCALE = 'nl';

/** Array of known locales, for components that iterate over a fixed list. */
export const LOCALES: readonly string[] = BUILTIN_LOCALES;

/** Fallback locale for admin UI when no user preference is set. */
export const ADMIN_FALLBACK_LOCALE: Locale = 'pt';

/** Fallback locale for public website. */
export const PUBLIC_FALLBACK_LOCALE: Locale = 'en';

export const LOCALE_LABELS: Record<string, string> = {
  nl: 'Nederlands',
  fr: 'Français',
  en: 'English',
  pt: 'Português',
  es: 'Español',
  pl: 'Polski',
  de: 'Deutsch',
  it: 'Italiano',
  ro: 'Română',
};

export const LOCALE_SHORT: Record<string, string> = {
  nl: 'NL',
  fr: 'FR',
  en: 'EN',
  pt: 'PT',
  es: 'ES',
  pl: 'PL',
  de: 'DE',
  it: 'IT',
  ro: 'RO',
};

export const LOCALE_FLAGS: Record<string, string> = {
  nl: '🇳🇱',
  fr: '🇫🇷',
  en: '🇬🇧',
  pt: '🇧🇷',
  es: '🇪🇸',
  pl: '🇵🇱',
  de: '🇩🇪',
  it: '🇮🇹',
  ro: '🇷🇴',
};

export const LOCALE_LANG_TAG: Record<string, string> = {
  nl: 'nl-NL',
  fr: 'fr-FR',
  en: 'en-GB',
  pt: 'pt-BR',
  es: 'es-ES',
  pl: 'pl-PL',
  de: 'de-DE',
  it: 'it-IT',
  ro: 'ro-RO',
};

export function getLocaleLabel(locale: string): string {
  return LOCALE_LABELS[locale] ?? locale.toUpperCase();
}

export function getLocaleShort(locale: string): string {
  return LOCALE_SHORT[locale] ?? locale.toUpperCase();
}

export function getLocaleFlag(locale: string): string {
  return LOCALE_FLAGS[locale] ?? '🌐';
}

export function getLocaleLangTag(locale: string): string {
  return LOCALE_LANG_TAG[locale] ?? locale;
}

/**
 * A locale is valid if it is a known built-in locale OR any 2-letter code.
 * This allows new countries created by the onboarding flow to resolve
 * without requiring a code deployment.
 */
export function isValidLocale(value: unknown): value is Locale {
  if (typeof value !== 'string') return false;
  if (BUILTIN_LOCALES.includes(value as BuiltinLocale)) return true;
  return /^[a-z]{2}$/.test(value);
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
 *
 * If the path matches a known route in the route registry, the slug is
 * translated to the target locale's slug before prefixing.
 */
export function localePath(path: string, locale: Locale): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) return clean;

  // Lazy import to avoid circular dependency at module load time
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { localizePath } = require('./routes') as typeof import('./routes');
  const localized = localizePath(clean, locale);
  return `/${locale}${localized === '/' ? '' : localized}`;
}
