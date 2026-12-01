import type { Metadata } from 'next';
import HomePage from '@/components/home/HomePage';
import { LocaleProvider } from '@/lib/i18n/context';
import { buildAlternates, SITE_URL } from '@/lib/i18n/seo';

export function generateMetadata(): Metadata {
  const title = 'Project HELP | Mental health, hope and support for young people';
  const description = 'Project HELP supports young people through stories, workshops, coaching and mental health support. A safe place to grow and find hope.';
  const url = SITE_URL + '/en';

  return {
    title: { absolute: title },
    description,
    alternates: { ...buildAlternates('/'), canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: 'Project HELP',
      locale: 'en_GB',
      type: 'website',
      images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Project HELP' }],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/og-image.jpg'] },
  };
}

export default function EnglishHomePage() {
  return (
    <LocaleProvider initialLocale="en">
      <HomePage />
    </LocaleProvider>
  );
}
