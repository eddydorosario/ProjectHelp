import './globals.css';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { Inter, Space_Grotesk } from 'next/font/google';
import { TawkProvider } from '@/lib/tawk-context';
import { LocaleProvider } from '@/lib/i18n/context';
import { getRequestLocale } from '@/lib/i18n/request';
import { getLocaleLangTag } from '@/lib/i18n/config';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://projecthelp.nl'),
  title: {
    default: 'Project HELP | Mentale kracht, hoop en ondersteuning voor jongeren',
    template: '%s — Project HELP',
  },
  description: 'Project HELP ondersteunt jongeren met verhalen, workshops, coaching en mentale ondersteuning. Een veilige plek voor groei, hoop en persoonlijke kracht.',
  openGraph: {
    title: 'Project HELP | Mentale kracht, hoop en ondersteuning voor jongeren',
    description: 'Project HELP ondersteunt jongeren met verhalen, workshops, coaching en mentale ondersteuning. Een veilige plek voor groei, hoop en persoonlijke kracht.',
    url: 'https://projecthelp.nl',
    siteName: 'Project HELP',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Project HELP — Mentale kracht voor jongeren' }],
    locale: 'nl_NL',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Project HELP | Mentale kracht, hoop en ondersteuning voor jongeren',
    description: 'Project HELP ondersteunt jongeren met verhalen, workshops, coaching en mentale ondersteuning. Een veilige plek voor groei, hoop en persoonlijke kracht.',
    images: ['/og-image.jpg'],
  },
  icons: {
    icon: [
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    other: [{ rel: 'manifest', url: '/site.webmanifest' }],
  },
  alternates: {
    canonical: 'https://projecthelp.nl',
    languages: {
      'nl-NL': 'https://projecthelp.nl',
      'en': 'https://projecthelp.nl/en',
      'pt-BR': 'https://projecthelp.nl/pt',
      'es': 'https://projecthelp.nl/es',
      'x-default': 'https://projecthelp.nl',
    },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = getRequestLocale();
  const international = headers().get('x-ph-domain') === 'intl';
  return (
    <html lang={getLocaleLangTag(locale)} className="dark">
      <body className={`${inter.variable} ${spaceGrotesk.variable} font-body antialiased`}>
        <LocaleProvider initialLocale={locale} international={international}>
          <TawkProvider>
            {children}
          </TawkProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
