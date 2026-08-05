import './globals.css';
import type { Metadata } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import { TawkProvider } from '@/lib/tawk-context';
import { LocaleProvider } from '@/lib/i18n/context';
import LocaleHtmlSetup from '@/components/layout/LocaleHtmlSetup';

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

// Static metadata — no request-only APIs (headers(), cookies(), etc.).
// The middleware handles hostname-aware routing at runtime. Individual pages
// can override canonical/OG URLs per-route if needed.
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
      'en-GB': 'https://projecthelpeu.com/en',
      'fr-FR': 'https://projecthelpeu.com/fr',
      'pt-BR': 'https://projecthelpeu.com/pt',
      'es-ES': 'https://projecthelpeu.com/es',
      'pl-PL': 'https://projecthelpeu.com/pl',
      'x-default': 'https://projecthelp.nl',
    },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl-NL" className="dark">
      <body className={`${inter.variable} ${spaceGrotesk.variable} font-body antialiased`}>
        <LocaleProvider>
          <LocaleHtmlSetup />
          <TawkProvider>
            {children}
          </TawkProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
