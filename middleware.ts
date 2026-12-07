import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { DEFAULT_LOCALE, isValidLocale } from '@/lib/i18n/config';
import { resolveLocalizedSlug, type RouteId } from '@/lib/i18n/routes';

// Paths that should never be rewritten
const BYPASS_PREFIXES = ['/admin', '/super-admin', '/api', '/_next', '/static', '/fonts', '/images'];
const BYPASS_EXACT = ['/robots.txt', '/sitemap.xml', '/favicon.ico'];

// International domain — country routes are served here.
const INTL_DOMAIN = 'projecthelpeu.com';
// Default country to show when visiting the intl domain root with no locale.
const INTL_DEFAULT_LOCALE = 'en';

// Legacy PT/ES slugs that should redirect to the new localized slugs.
// Built from the route map: Dutch slug → new localized slug for each route.
const LEGACY_PT_REDIRECTS: Record<string, string> = {};
const LEGACY_ES_REDIRECTS: Record<string, string> = {};

function buildLegacyRedirects() {
  const { ROUTE_MAP } = require('@/lib/i18n/routes') as typeof import('@/lib/i18n/routes');
  for (const [, entry] of Object.entries(ROUTE_MAP) as [RouteId, typeof ROUTE_MAP[RouteId]][]) {
    const nlSlug = entry.nl;
    const ptSlug = entry.pt;
    const esSlug = entry.es;
    if (nlSlug !== ptSlug && nlSlug !== '/' && ptSlug !== '/') {
      LEGACY_PT_REDIRECTS[nlSlug.toLowerCase()] = ptSlug;
    }
    if (nlSlug !== esSlug && nlSlug !== '/' && esSlug !== '/') {
      LEGACY_ES_REDIRECTS[nlSlug.toLowerCase()] = esSlug;
    }
  }
}

buildLegacyRedirects();

function shouldBypass(pathname: string): boolean {
  if (BYPASS_EXACT.includes(pathname)) return true;
  return BYPASS_PREFIXES.some(p => pathname.startsWith(p));
}

function isIntlDomain(hostname: string): boolean {
  // Match projecthelpeu.com and any subdomain (www.projecthelpeu.com, etc.)
  return hostname === INTL_DOMAIN || hostname.endsWith('.' + INTL_DOMAIN);
}

function rewriteLocalized(request: NextRequest, pathname: string, locale: string, onIntl: boolean) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  const headers = new Headers(request.headers);
  headers.set('x-ph-locale', locale);
  headers.set('x-ph-domain', onIntl ? 'intl' : 'nl');

  const response = pathname === request.nextUrl.pathname
    ? NextResponse.next({ request: { headers } })
    : NextResponse.rewrite(url, { request: { headers } });
  if (onIntl) {
    response.cookies.set('ph-locale', locale, {
      path: '/',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  return response;
}

export function middleware(request: NextRequest) {
  const { pathname, hostname } = request.nextUrl;
  const onIntl = isIntlDomain(hostname);

  if (shouldBypass(pathname)) return NextResponse.next();

  // Skip files with extensions (public assets)
  if (/\.\w+$/.test(pathname)) return NextResponse.next();

  // Sociale Kaart runs as a standalone app, always in Dutch, without locale chrome.
  if (pathname === '/socialekaart' || pathname.startsWith('/socialekaart/')) {
    const headers = new Headers(request.headers);
    headers.set('x-ph-locale', DEFAULT_LOCALE);
    headers.set('x-ph-domain', onIntl ? 'intl' : 'nl');
    headers.set('x-ph-socialekaart', '1');
    return NextResponse.next({ request: { headers } });
  }

  // Legacy /eng/* → /en/* permanent redirect (both domains)
  if (pathname === '/eng' || pathname.startsWith('/eng/')) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.replace(/^\/eng/, '/en');
    return NextResponse.redirect(url, { status: 308 });
  }

  const segments = pathname.split('/').filter(Boolean);
  const firstSegment = segments[0];

  // The English homepage has its own route and metadata, including in Bolt Preview.
  if (pathname === '/en') return rewriteLocalized(request, pathname, 'en', onIntl);

  // ── International domain (projecthelpeu.com) ─────────────────────────────
  if (onIntl) {
    // /nl/* on the intl domain → redirect to projecthelp.nl (Dutch lives there)
    if (firstSegment === DEFAULT_LOCALE) {
      const rest = '/' + segments.slice(1).join('/');
      const url = new URL(rest || '/', 'https://projecthelp.nl');
      return NextResponse.redirect(url, { status: 308 });
    }

    // Root path (/) with no locale → redirect to the default country locale
    if (!firstSegment) {
      const url = request.nextUrl.clone();
      url.pathname = '/' + INTL_DEFAULT_LOCALE;
      return NextResponse.redirect(url, { status: 302 });
    }

    if (isValidLocale(firstSegment)) {
      return rewriteLocalized(request, resolveBareSlug(segments.slice(1)), firstSegment, onIntl);
    }

    // Unknown first segment on intl domain → let Next.js show a 404
    return NextResponse.next();
  }

  // ── Dutch domain (projecthelp.nl) and any other domain ──────────────────
  // /nl/* → permanent redirect to /* (Dutch is default, no prefix needed)
  if (firstSegment === DEFAULT_LOCALE) {
    const rest = '/' + segments.slice(1).join('/');
    const url = request.nextUrl.clone();
    url.pathname = rest || '/';
    return NextResponse.redirect(url, { status: 308 });
  }

  // Any non-default locale prefix (/fr/*, /pl/*, /de/*, /pt/*, etc.)
  if (isValidLocale(firstSegment) && firstSegment !== DEFAULT_LOCALE) {
    const restSegments = segments.slice(1);

    // For PT: check legacy Dutch slugs and redirect to new PT slugs
    if (firstSegment === 'pt') {
      if (restSegments.length === 1) {
        const legacyKey = ('/' + restSegments[0]).toLowerCase();
        const newPtSlug = LEGACY_PT_REDIRECTS[legacyKey];
        if (newPtSlug) {
          const url = request.nextUrl.clone();
          url.pathname = `/pt${newPtSlug}`;
          return NextResponse.redirect(url, { status: 308 });
        }
      }
      // Also handle dynamic route parents (e.g. /pt/verborgen-gevechten/slug)
      if (restSegments.length >= 2) {
        const legacyKey = ('/' + restSegments[0]).toLowerCase();
        const newPtSlug = LEGACY_PT_REDIRECTS[legacyKey];
        if (newPtSlug) {
          const rest = restSegments.slice(1).join('/');
          const url = request.nextUrl.clone();
          url.pathname = `/pt${newPtSlug}/${rest}`;
          return NextResponse.redirect(url, { status: 308 });
        }
      }
    }

    // For ES: check legacy Dutch slugs and redirect to new ES slugs
    if (firstSegment === 'es') {
      if (restSegments.length === 1) {
        const legacyKey = ('/' + restSegments[0]).toLowerCase();
        const newEsSlug = LEGACY_ES_REDIRECTS[legacyKey];
        if (newEsSlug) {
          const url = request.nextUrl.clone();
          url.pathname = `/es${newEsSlug}`;
          return NextResponse.redirect(url, { status: 308 });
        }
      }
      // Also handle dynamic route parents (e.g. /es/verborgen-gevechten/slug)
      if (restSegments.length >= 2) {
        const legacyKey = ('/' + restSegments[0]).toLowerCase();
        const newEsSlug = LEGACY_ES_REDIRECTS[legacyKey];
        if (newEsSlug) {
          const rest = restSegments.slice(1).join('/');
          const url = request.nextUrl.clone();
          url.pathname = `/es${newEsSlug}/${rest}`;
          return NextResponse.redirect(url, { status: 308 });
        }
      }
    }

    return rewriteLocalized(request, resolveBareSlug(restSegments), firstSegment, onIntl);
  }

  const headers = new Headers(request.headers);
  headers.set('x-ph-locale', DEFAULT_LOCALE);
  headers.set('x-ph-domain', 'nl');
  return NextResponse.next({ request: { headers } });
}

function resolveBareSlug(segments: string[]): string {
  const slug = '/' + segments.join('/');
  const exact = resolveLocalizedSlug(slug);
  if (exact) return exact.barePath;

  if (segments.length >= 2) {
    const parent = resolveLocalizedSlug('/' + segments[0]);
    if (parent) return parent.barePath + '/' + segments.slice(1).join('/');
  }
  return slug;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
