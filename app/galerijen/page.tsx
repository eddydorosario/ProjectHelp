import type { Metadata } from 'next';
import GalerijenPageClient from './PageClient';

export const metadata: Metadata = {
  title: 'Galerijen',
  description:
    'Bekijk foto\'s en herinneringen van Project HELP — momenten van verbinding, groei en kracht gedeeld door jongeren en begeleiders.',
  openGraph: {
    title: 'Galerijen — Project HELP',
    description:
      'Bekijk foto\'s en herinneringen van Project HELP — momenten van verbinding, groei en kracht gedeeld door jongeren en begeleiders.',
    url: 'https://projecthelp.nl/galerijen',
    siteName: 'Project HELP',
    images: [{ url: 'https://projecthelp.nl/Cover_deel_help.png', width: 1200, height: 630, alt: 'Project HELP' }],
    type: 'website',
    locale: 'nl_NL',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Galerijen — Project HELP',
    description:
      'Bekijk foto\'s en herinneringen van Project HELP — momenten van verbinding, groei en kracht gedeeld door jongeren en begeleiders.',
    images: ['https://projecthelp.nl/Cover_deel_help.png'],
  },
  alternates: { canonical: 'https://projecthelp.nl/galerijen' },
};

export default function GalerijenPage() {
  return <GalerijenPageClient />;
}
