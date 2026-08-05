import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { DEFAULT_LOCALE, isValidLocale } from '@/lib/i18n/config';

// Paths that should never be rewritten
const BYPASS_PREFIXES = ['/admin', '/super-admin', '/api', '/_next', '/static', '/fonts', '/images'];
const BYPASS_EXACT = ['/robots.txt', '/sitemap.xml', '/favicon.ico'];

// International domain — country routes are served here.
const INTL_DOMAIN = 'projecthelpeu.com';
// Default country to show when visiting the intl domain root with no locale.
const INTL_DEFAULT_LOCALE = 'en';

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
      const barePath = '/' + segments.slice(1).join('/') || '/';
      const url = request.nextUrl.clone();
      url.pathname = barePath;
      const response = NextResponse.rewrite(url);
      response.headers.set('x-ph-locale', firstSegment);
      response.headers.set('x-ph-domain', 'intl');
      // Also set a cookie so client components can read the locale even before
      // the LocaleContext hydrates.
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

  // Any non-default locale prefix (/fr/*, /pl/*, /de/*, etc.) is rewritten
  // internally to the Dutch path so no 404 occurs. The locale prefix is
  // preserved in the browser URL; the page detects it via usePathname() and
  // the LocaleContext. isValidLocale accepts any 2-letter code so newly
  // created countries work immediately without a code deployment.
  if (isValidLocale(firstSegment) && firstSegment !== DEFAULT_LOCALE) {
    const dutchPath = '/' + segments.slice(1).join('/') || '/';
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
