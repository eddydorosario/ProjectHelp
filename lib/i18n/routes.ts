// Centralized localized route registry.
// Maps logical route IDs to per-locale URL slugs.
// The physical Next.js route folders remain Dutch; middleware rewrites
// localized external URLs to the Dutch internal paths.

import { DEFAULT_LOCALE, type Locale } from './config';

export type RouteId =
  | 'home'
  | 'about'
  | 'hiddenBattles'
  | 'videoStories'
  | 'galleries'
  | 'dailySupport'
  | 'helpWall'
  | 'events'
  | 'workshops'
  | 'live'
  | 'contact'
  | 'tips'
  | 'getreal'
  | 'getrealNicotine'
  | 'getrealWorkshop'
  | 'allyUp'
  | 'leerVandaag'
  | 'start'
  | 'praat';

interface RouteEntry {
  nl: string;
  pt: string;
  en: string;
  es: string;
  [key: string]: string;
}

const ROUTE_MAP: Record<RouteId, RouteEntry> = {
  home:           { nl: '/',                    pt: '/',              en: '/',                es: '/' },
  about:          { nl: '/over-project-help',   pt: '/sobre-project-help',  en: '/about-project-help',   es: '/sobre-project-help' },
  hiddenBattles:  { nl: '/verborgen-gevechten',  pt: '/lutas-invisiveis',     en: '/hidden-battles',      es: '/luchas-invisibles' },
  videoStories:   { nl: '/video-verhalen',      pt: '/historias-em-video',  en: '/video-stories',       es: '/historias-en-video' },
  galleries:      { nl: '/galerijen',           pt: '/galerias',            en: '/galleries',           es: '/galerias' },
  dailySupport:   { nl: '/dagelijks',           pt: '/apoio-diario',        en: '/daily-support',      es: '/apoyo-diario' },
  helpWall:       { nl: '/HelpWall',            pt: '/HelpWall',            en: '/HelpWall',           es: '/muro-de-ayuda' },
  events:         { nl: '/events',              pt: '/eventos',             en: '/events',             es: '/eventos' },
  workshops:      { nl: '/groei',               pt: '/crescimento',         en: '/growth',             es: '/talleres' },
  live:           { nl: '/live',                pt: '/live',                en: '/live',               es: '/directo' },
  contact:        { nl: '/contact',             pt: '/contacto',            en: '/contact',           es: '/contacto' },
  start:          { nl: '/start',               pt: '/start',               en: '/start',              es: '/inicio' },
  praat:          { nl: '/praat',               pt: '/conversar',           en: '/talk',              es: '/hablar' },
  tips:           { nl: '/tips',                pt: '/dicas',               en: '/tips',              es: '/consejos' },
  getreal:        { nl: '/getreal',             pt: '/getreal',             en: '/getreal',           es: '/getreal' },
  getrealNicotine: { nl: '/getreal/nicotine',   pt: '/getreal/nicotine',    en: '/getreal/nicotine',  es: '/getreal/nicotine' },
  getrealWorkshop: { nl: '/getreal/workshop',   pt: '/getreal/workshop',    en: '/getreal/workshop',  es: '/getreal/workshop' },
  allyUp:         { nl: '/ally-up',             pt: '/ally-up',             en: '/ally-up',           es: '/ally-up' },
  leerVandaag:    { nl: '/leervandaag',         pt: '/leervandaag',         en: '/leervandaag',       es: '/leervandaag' },
};

// Reverse map: external slug → { routeId, locale } for middleware lookups.
// Built at module load time.
interface ReverseEntry {
  routeId: RouteId;
  locale: Locale;
  barePath: string;
}

const REVERSE_MAP: Map<string, ReverseEntry> = new Map();

function buildReverseMap() {
  for (const [routeId, entry] of Object.entries(ROUTE_MAP) as [RouteId, RouteEntry][]) {
    for (const [locale, slug] of Object.entries(entry)) {
      if (!slug || slug === '/') continue;
      // Normalize: lowercase, no trailing slash
      const key = slug.toLowerCase();
      REVERSE_MAP.set(key, {
        routeId,
        locale: locale as Locale,
        barePath: entry[DEFAULT_LOCALE],
      });
    }
  }
}

buildReverseMap();

/**
 * Get the localized path for a route ID in a specific locale.
 * Returns the bare path (no locale prefix).
 */
export function localizedPath(routeId: RouteId, locale: Locale): string {
  const entry = ROUTE_MAP[routeId];
  if (!entry) return '/';
  return entry[locale] ?? entry[DEFAULT_LOCALE] ?? entry.en ?? '/';
}

/**
 * Given an external localized slug (e.g. "/lutas-invisiveis"), find the
 * matching route entry. Returns null if no match.
 */
export function resolveLocalizedSlug(slug: string): ReverseEntry | null {
  if (!slug || slug === '/') return null;
  const key = slug.toLowerCase();
  return REVERSE_MAP.get(key) ?? null;
}

/**
 * Given a bare Dutch internal path (e.g. "/verborgen-gevechten"), find the
 * route ID. Returns null if not a mapped route.
 */
export function resolveBarePath(path: string): { routeId: RouteId; entry: RouteEntry } | null {
  if (!path || path === '/') return null;
  const normalized = path.toLowerCase();
  for (const [routeId, entry] of Object.entries(ROUTE_MAP) as [RouteId, RouteEntry][]) {
    if (entry[DEFAULT_LOCALE].toLowerCase() === normalized) {
      return { routeId, entry };
    }
  }
  return null;
}

/**
 * Given a bare Dutch internal path and a target locale, return the localized
 * external path for the same route. If the path is not a mapped route, returns
 * the original path (for dynamic routes like /verborgen-gevechten/[slug]).
 *
 * For dynamic routes, the parent path is localized but the slug segment is
 * preserved as-is (translated content slugs are a future phase).
 */
export function localizePath(path: string, locale: Locale): string {
  if (!path || path === '/') return '/';
  if (locale === DEFAULT_LOCALE) return path;

  // Try exact match first
  const exact = resolveBarePath(path);
  if (exact) {
    return localizedPath(exact.routeId, locale);
  }

  // Try parent path match for dynamic routes (e.g. /verborgen-gevechten/some-slug)
  const segments = path.split('/').filter(Boolean);
  if (segments.length >= 2) {
    const parentPath = '/' + segments[0];
    const parent = resolveBarePath(parentPath);
    if (parent) {
      const localizedParent = localizedPath(parent.routeId, locale);
      const rest = segments.slice(1).join('/');
      return `${localizedParent}/${rest}`;
    }
  }

  return path;
}

/**
 * Given a localized external path (e.g. "/lutas-invisiveis") and a target
 * locale, return the equivalent path in the target locale.
 * Used by the LanguageSwitcher to switch between locales while staying
 * on the same logical page.
 */
export function switchLocalePath(path: string, fromLocale: Locale, toLocale: Locale): string {
  if (!path || path === '/') return '/';

  // If fromLocale is default (Dutch), the path is already bare Dutch
  if (fromLocale === DEFAULT_LOCALE) {
    return localizePath(path, toLocale);
  }

  // Try exact match on the localized slug
  const resolved = resolveLocalizedSlug(path);
  if (resolved) {
    return localizedPath(resolved.routeId, toLocale);
  }

  // Try parent path match for dynamic routes
  const segments = path.split('/').filter(Boolean);
  if (segments.length >= 2) {
    const parentSlug = '/' + segments[0];
    const parentResolved = resolveLocalizedSlug(parentSlug);
    if (parentResolved) {
      const targetParent = localizedPath(parentResolved.routeId, toLocale);
      const rest = segments.slice(1).join('/');
      return `${targetParent}/${rest}`;
    }
  }

  // Fallback: just return the path as-is
  return path;
}

export { ROUTE_MAP };
