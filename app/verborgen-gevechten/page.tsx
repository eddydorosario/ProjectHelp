import type { Metadata } from 'next';
import VerborgenPageClient from './PageClient';

export const metadata: Metadata = {
  title: 'Verborgen gevechten',
  description:
    'Ontdek persoonlijke verhalen van jongeren bij Project HELP — eerlijke, krachtige verhalen over veerkracht, pijn en hoop.',
  openGraph: {
    title: 'Verborgen gevechten — Project HELP',
    description:
      'Ontdek persoonlijke verhalen van jongeren bij Project HELP — eerlijke, krachtige verhalen over veerkracht, pijn en hoop.',
    url: 'https://projecthelp.nl/verborgen-gevechten',
    siteName: 'Project HELP',
    images: [{ url: 'https://projecthelp.nl/Cover_deel_help.png', width: 1200, height: 630, alt: 'Project HELP' }],
    type: 'website',
    locale: 'nl_NL',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Verborgen gevechten — Project HELP',
    description:
      'Ontdek persoonlijke verhalen van jongeren bij Project HELP — eerlijke, krachtige verhalen over veerkracht, pijn en hoop.',
    images: ['https://projecthelp.nl/Cover_deel_help.png'],
  },
  alternates: { canonical: 'https://projecthelp.nl/verborgen-gevechten' },
};

export default function VerborgenPage() {
  return <VerborgenPageClient />;
}
