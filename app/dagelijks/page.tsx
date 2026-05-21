import type { Metadata } from 'next';
import DagelijksPageClient from './PageClient';

export const metadata: Metadata = {
  title: 'Dagelijkse ondersteuning',
  description:
    'Dagelijkse tools van Project HELP — stemming bijhouden, ademhalingsoefeningen en kleine momenten van hoop voor elke dag.',
  openGraph: {
    title: 'Dagelijkse ondersteuning — Project HELP',
    description:
      'Dagelijkse tools van Project HELP — stemming bijhouden, ademhalingsoefeningen en kleine momenten van hoop voor elke dag.',
    url: 'https://projecthelp.nl/dagelijks',
    siteName: 'Project HELP',
    images: [{ url: 'https://projecthelp.nl/Cover_deel_help.png', width: 1200, height: 630, alt: 'Project HELP' }],
    type: 'website',
    locale: 'nl_NL',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Dagelijkse ondersteuning — Project HELP',
    description:
      'Dagelijkse tools van Project HELP — stemming bijhouden, ademhalingsoefeningen en kleine momenten van hoop voor elke dag.',
    images: ['https://projecthelp.nl/Cover_deel_help.png'],
  },
  alternates: { canonical: 'https://projecthelp.nl/dagelijks' },
};

export default function DagelijksPage() {
  return <DagelijksPageClient />;
}
