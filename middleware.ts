import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { DEFAULT_LOCALE, isValidLocale } from '@/lib/i18n/config';
import { resolveLocalizedSlug, resolveBarePath, localizePath, type RouteId } from '@/lib/i18n/routes';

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

export function middleware(request: NextRequest) {
  const { pathname, hostname } = request.nextUrl;

  if (shouldBypass(pathname)) return NextResponse.next();

  // Skip files with extensions (public assets)
  if (/\.\w+$/.test(pathname)) return NextResponse.next();

  // Legacy /eng/* → /en/* permanent redirect (both domains)
  if (pathname === '/eng' || pathname.startsWith('/eng/')) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.replace(/^\/eng/, '/en');
    return NextResponse.redirect(url, { status: 308 });
  }

  const segments = pathname.split('/').filter(Boolean);
  const firstSegment = segments[0];
  const onIntl = isIntlDomain(hostname);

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

    // Any valid 2-letter locale prefix → rewrite internally to the bare path
    // so the Next.js page renders. The locale is passed via header + request
    // cookie for downstream consumption.
    if (isValidLocale(firstSegment)) {
      const restSegments = segments.slice(1);
      const localizedSlug = restSegments.length > 0 ? '/' + restSegments.join('/') : '/';

      // Check if the localized slug matches a known route for this locale
      const resolved = resolveLocalizedSlug(localizedSlug);
      if (resolved) {
        // Rewrite to the Dutch internal path
        const barePath = resolved.barePath;
        const url = request.nextUrl.clone();
        url.pathname = barePath;
        const response = NextResponse.rewrite(url);
        response.headers.set('x-ph-locale', firstSegment);
        response.headers.set('x-ph-domain', 'intl');
        response.cookies.set('ph-locale', firstSegment, {
          path: '/',
          sameSite: 'lax',
          maxAge: 60 * 60 * 24 * 365,
        });
        return response;
      }

      // Check for dynamic route parent (e.g. /lutas-invisiveis/some-slug)
      if (restSegments.length >= 2) {
        const parentSlug = '/' + restSegments[0];
        const parentResolved = resolveLocalizedSlug(parentSlug);
        if (parentResolved) {
          const rest = restSegments.slice(1).join('/');
          const barePath = `${parentResolved.barePath}/${rest}`;
          const url = request.nextUrl.clone();
          url.pathname = barePath;
          const response = NextResponse.rewrite(url);
          response.headers.set('x-ph-locale', firstSegment);
          response.headers.set('x-ph-domain', 'intl');
          response.cookies.set('ph-locale', firstSegment, {
            path: '/',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 365,
          });
          return response;
        }
      }

      // No route match — rewrite to bare path as before (fallback behavior)
      const barePath = '/' + restSegments.join('/') || '/';
      const url = request.nextUrl.clone();
      url.pathname = barePath;
      const response = NextResponse.rewrite(url);
      response.headers.set('x-ph-locale', firstSegment);
      response.headers.set('x-ph-domain', 'intl');
      response.cookies.set('ph-locale', firstSegment, {
        path: '/',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 365,
      });
      return response;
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
    const localizedSlug = restSegments.length > 0 ? '/' + restSegments.join('/') : '/';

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

    // Check if the localized slug matches a known route for this locale
    const resolved = resolveLocalizedSlug(localizedSlug);
    if (resolved) {
      const barePath = resolved.barePath;
      const url = request.nextUrl.clone();
      url.pathname = barePath;
      const response = NextResponse.rewrite(url);
      response.headers.set('x-ph-locale', firstSegment);
      response.headers.set('x-ph-domain', 'nl');
      return response;
    }

    // Check for dynamic route parent
    if (restSegments.length >= 2) {
      const parentSlug = '/' + restSegments[0];
      const parentResolved = resolveLocalizedSlug(parentSlug);
      if (parentResolved) {
        const rest = restSegments.slice(1).join('/');
        const barePath = `${parentResolved.barePath}/${rest}`;
        const url = request.nextUrl.clone();
        url.pathname = barePath;
        const response = NextResponse.rewrite(url);
        response.headers.set('x-ph-locale', firstSegment);
        response.headers.set('x-ph-domain', 'nl');
        return response;
      }
    }

    // Fallback: rewrite to bare Dutch path
    const dutchPath = '/' + restSegments.join('/') || '/';
    const url = request.nextUrl.clone();
    url.pathname = dutchPath;
    const response = NextResponse.rewrite(url);
    response.headers.set('x-ph-locale', firstSegment);
    response.headers.set('x-ph-domain', 'nl');
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
