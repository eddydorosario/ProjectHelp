import type { Metadata } from 'next';
import OverPageClient from './PageClient';

export const metadata: Metadata = {
  title: 'Over Project HELP',
  description:
    'Leer meer over Project HELP — wie we zijn, wat we doen en waarom we geloven in de kracht van verhalen, hoop en menselijke verbinding.',
  openGraph: {
    title: 'Over Project HELP',
    description:
      'Leer meer over Project HELP — wie we zijn, wat we doen en waarom we geloven in de kracht van verhalen, hoop en menselijke verbinding.',
    url: 'https://projecthelp.nl/over-project-help',
    siteName: 'Project HELP',
    images: [{ url: 'https://projecthelp.nl/Cover_deel_help.png', width: 1200, height: 630, alt: 'Project HELP' }],
    type: 'website',
    locale: 'nl_NL',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Over Project HELP',
    description:
      'Leer meer over Project HELP — wie we zijn, wat we doen en waarom we geloven in de kracht van verhalen, hoop en menselijke verbinding.',
    images: ['https://projecthelp.nl/Cover_deel_help.png'],
  },
  alternates: { canonical: 'https://projecthelp.nl/over-project-help' },
};

export default function OverPage() {
  return <OverPageClient />;
}
