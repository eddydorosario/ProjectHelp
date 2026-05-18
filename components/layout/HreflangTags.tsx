'use client';

import { usePathname } from 'next/navigation';
import Head from 'next/head';
import { LOCALES, LOCALE_LANG_TAG, parseLocaleFromPath, localePath } from '@/lib/i18n/config';

const BASE_URL = 'https://projecthelp.nl';

/**
 * Injects hreflang link tags for all supported locales.
 * Render this inside each page that should have multilingual SEO.
 */
export default function HreflangTags() {
  const pathname = usePathname() ?? '/';
  const { path } = parseLocaleFromPath(pathname);

  return (
    <Head>
      {LOCALES.map(locale => (
        <link
          key={locale}
          rel="alternate"
          hrefLang={LOCALE_LANG_TAG[locale]}
          href={`${BASE_URL}${localePath(path, locale)}`}
        />
      ))}
      <link
        rel="alternate"
        hrefLang="x-default"
        href={`${BASE_URL}${path}`}
      />
    </Head>
  );
}
