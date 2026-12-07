import { headers } from 'next/headers';
import { DEFAULT_LOCALE, isValidLocale } from './config';

export async function getRequestLocale() {
  let requestHeaders: Awaited<ReturnType<typeof headers>>;
  try {
    requestHeaders = await headers();
  } catch (error) {
    // Bolt's preview can render without Next.js request storage.
    if (!(error instanceof Error) || !error.message.includes('headers() expects to have requestAsyncStorage, none available')) {
      throw error;
    }
    return { locale: DEFAULT_LOCALE, international: undefined, socialekaart: false };
  }

  const locale = requestHeaders.get('x-ph-locale');
  return {
    locale: isValidLocale(locale) ? locale : DEFAULT_LOCALE,
    international: requestHeaders.get('x-ph-domain') === 'intl',
    socialekaart: requestHeaders.get('x-ph-socialekaart') === '1',
  };
}
