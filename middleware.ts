import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { DEFAULT_LOCALE, isValidLocale } from '@/lib/i18n/config';

// Paths that should never be rewritten
const BYPASS_PREFIXES = ['/admin', '/api', '/_next', '/static', '/fonts', '/images'];
const BYPASS_EXACT = ['/robots.txt', '/sitemap.xml', '/favicon.ico'];

function shouldBypass(pathname: string): boolean {
  if (BYPASS_EXACT.includes(pathname)) return true;
  return BYPASS_PREFIXES.some(p => pathname.startsWith(p));
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (shouldBypass(pathname)) return NextResponse.next();

  // Skip files with extensions (public assets)
  if (/\.\w+$/.test(pathname)) return NextResponse.next();

  const segments = pathname.split('/').filter(Boolean);
  const firstSegment = segments[0];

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
    // Pass locale to the response for any server-side use
    response.headers.set('x-ph-locale', firstSegment);
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
