import { headers } from 'next/headers';
import { DEFAULT_LOCALE, isValidLocale, type Locale } from './config';

export function getRequestLocale(): Locale {
  const locale = headers().get('x-ph-locale');
  return isValidLocale(locale) ? locale : DEFAULT_LOCALE;
}
