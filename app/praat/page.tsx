import type { Metadata } from 'next';
import PraatPageClient from './PageClient';

export const metadata: Metadata = {
  title: 'Praat mee',
  description:
    'Praat mee met de Project HELP community — deel je verhaal, stel vragen en vind steun bij mensen die begrijpen wat jij doormaakt.',
  openGraph: {
    title: 'Praat mee — Project HELP',
    description:
      'Praat mee met de Project HELP community — deel je verhaal, stel vragen en vind steun bij mensen die begrijpen wat jij doormaakt.',
    url: 'https://projecthelp.nl/praat',
    siteName: 'Project HELP',
    images: [{ url: 'https://projecthelp.nl/Cover_deel_help.png', width: 1200, height: 630, alt: 'Project HELP' }],
    type: 'website',
    locale: 'nl_NL',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Praat mee — Project HELP',
    description:
      'Praat mee met de Project HELP community — deel je verhaal, stel vragen en vind steun bij mensen die begrijpen wat jij doormaakt.',
    images: ['https://projecthelp.nl/Cover_deel_help.png'],
  },
  alternates: { canonical: 'https://projecthelp.nl/praat' },
};

export default function PraatPage() {
  return <PraatPageClient />;
}
