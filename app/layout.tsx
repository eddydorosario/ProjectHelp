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

export const metadata: Metadata = {
  metadataBase: new URL('https://projecthelp.nl'),
  title: 'Project HELP',
  description: 'Wij oordelen niet maar helpen.',
  openGraph: {
    title: 'Project HELP',
    description: 'Wij oordelen niet maar helpen.',
    url: 'https://projecthelp.nl',
    siteName: 'Project HELP',
    images: [{ url: 'https://projecthelp.nl/Cover_deel_help.png', width: 1480, height: 776, alt: 'Project HELP' }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Project HELP',
    description: 'Wij oordelen niet maar helpen.',
    images: ['https://projecthelp.nl/Cover_deel_help.png'],
  },
  alternates: {
    canonical: 'https://projecthelp.nl',
    languages: {
      'nl-NL': 'https://projecthelp.nl',
      'en-GB': 'https://projecthelp.nl/en',
      'pt-BR': 'https://projecthelp.nl/pt',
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
