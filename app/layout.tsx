import './globals.css';
import type { Metadata } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import { TawkProvider } from '@/lib/tawk-context';
import { LocaleProvider } from '@/lib/i18n/context';
import LocaleHtmlSetup from '@/components/layout/LocaleHtmlSetup';
import { headers } from 'next/headers';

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

const INTL_DOMAIN = 'projecthelpeu.com';

async function getOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get('host') ?? h.get('x-forwarded-host') ?? 'projecthelp.nl';
  // If the request came through the intl domain, build URLs for that domain.
  if (host === INTL_DOMAIN || host.endsWith('.' + INTL_DOMAIN)) {
    return `https://${INTL_DOMAIN}`;
  }
  return 'https://projecthelp.nl';
}

export async function generateMetadata(): Promise<Metadata> {
  const origin = await getOrigin();
  const isIntl = origin.includes(INTL_DOMAIN);

  if (isIntl) {
    return {
      metadataBase: new URL(origin),
      title: {
        default: 'Project HELP | Mental strength, hope and support for youth',
        template: '%s — Project HELP',
      },
      description: 'Project HELP supports young people across Europe with stories, workshops, coaching and mental support. A safe place for growth, hope and personal strength.',
      openGraph: {
        title: 'Project HELP | Mental strength, hope and support for youth',
        description: 'Project HELP supports young people across Europe with stories, workshops, coaching and mental support. A safe place for growth, hope and personal strength.',
        url: origin,
        siteName: 'Project HELP Europe',
        images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Project HELP — Mental strength for youth' }],
        locale: 'en_GB',
        type: 'website',
      },
      twitter: {
        card: 'summary_large_image',
        title: 'Project HELP | Mental strength, hope and support for youth',
        description: 'Project HELP supports young people across Europe with stories, workshops, coaching and mental support. A safe place for growth, hope and personal strength.',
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
        canonical: origin,
        languages: {
          'en-GB': `${origin}/en`,
          'fr-FR': `${origin}/fr`,
          'pt-BR': `${origin}/pt`,
          'es-ES': `${origin}/es`,
          'pl-PL': `${origin}/pl`,
          'x-default': origin,
        },
      },
    };
  }

  // ── Dutch domain (projecthelp.nl) — original metadata, unchanged ────────
  return {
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
        'en-GB': 'https://projecthelp.nl/en',
        'pt-BR': 'https://projecthelp.nl/pt',
        'x-default': 'https://projecthelp.nl',
      },
    },
  };
}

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
