import type { Metadata } from 'next';
import LivePageClient from './PageClient';

export const metadata: Metadata = {
  title: 'Live',
  description:
    'Volg Project HELP live — streams, live sessies en real-time verbinding met de community.',
  openGraph: {
    title: 'Live — Project HELP',
    description:
      'Volg Project HELP live — streams, live sessies en real-time verbinding met de community.',
    url: 'https://projecthelp.nl/live',
    siteName: 'Project HELP',
    images: [{ url: 'https://projecthelp.nl/Cover_deel_help.png', width: 1200, height: 630, alt: 'Project HELP' }],
    type: 'website',
    locale: 'nl_NL',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Live — Project HELP',
    description:
      'Volg Project HELP live — streams, live sessies en real-time verbinding met de community.',
    images: ['https://projecthelp.nl/Cover_deel_help.png'],
  },
  alternates: { canonical: 'https://projecthelp.nl/live' },
};

export default function LivePage() {
  return <LivePageClient />;
}
