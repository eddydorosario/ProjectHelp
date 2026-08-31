'use client';

import { usePathname } from 'next/navigation';
import Head from 'next/head';
import { LOCALES, LOCALE_LANG_TAG, parseLocaleFromPath, localePath } from '@/lib/i18n/config';
import { localizePath } from '@/lib/i18n/routes';

const BASE_URL = 'https://projecthelp.nl';

/**
 * Injects hreflang link tags for all supported locales.
 * Render this inside each page that should have multilingual SEO.
 *
 * Note: This component uses next/head which is a Pages Router API.
 * In the App Router, hreflang should be set via generateMetadata instead.
 * This component is kept for reference and future Pages Router compatibility.
 */
export default function HreflangTags() {
  const pathname = usePathname() ?? '/';
  const { path, locale: currentLocale } = parseLocaleFromPath(pathname);

  return (
    <Head>
      {LOCALES.map(locale => {
        const localizedSlug = localizePath(path, locale);
        const href = `${BASE_URL}${localePath(localizedSlug, locale)}`;
        return (
          <link
            key={locale}
            rel="alternate"
            hrefLang={LOCALE_LANG_TAG[locale]}
            href={href}
          />
        );
      })}
      <link
        rel="alternate"
        hrefLang="x-default"
        href={`${BASE_URL}${path}`}
      />
    </Head>
  );
}
