// Shared hreflang helpers for pages that use generateMetadata.
// All language variants live on projecthelp.nl as path prefixes — never on
// projecthelpeu.com (that domain is for country sites, not languages).

import type { Metadata } from 'next';
import { localizePath } from '@/lib/i18n/routes';

export const SITE_URL = 'https://projecthelp.nl';

/** Public languages offered by the language switcher. */
export const PUBLIC_LANGUAGES = ['en', 'pt', 'es'] as const;

const LANG_TAG: Record<string, string> = {
  nl: 'nl-NL',
  en: 'en',
  pt: 'pt-BR',
  es: 'es',
};

/**
 * Build the alternates object (canonical + hreflang) for a page path.
 * Accepts a bare Dutch path ('/verborgen-gevechten'). Dynamic slugs
 * (e.g. '/events/some-slug') keep the slug and localize the parent.
 */
export function buildAlternates(barePath: string): Metadata['alternates'] {
  const languages: Record<string, string> = {
    'nl-NL': `${SITE_URL}${barePath === '/' ? '' : barePath}`,
  };

  for (const lang of PUBLIC_LANGUAGES) {
    const localized = localizePath(barePath, lang);
    const prefix = localized === '/' ? '' : localized;
    languages[LANG_TAG[lang]] = `${SITE_URL}/${lang}${prefix}`;
  }

  return {
    canonical: `${SITE_URL}${barePath === '/' ? '' : barePath}`,
    languages: {
      ...languages,
      'x-default': `${SITE_URL}${barePath === '/' ? '' : barePath}`,
    },
  };
}
