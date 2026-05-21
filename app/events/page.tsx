import type { Metadata } from 'next';
import EventsPageClient from './PageClient';

export const metadata: Metadata = {
  title: 'Events | Project HELP',
  description:
    'Ontdek aankomende events van Project HELP — workshops, bijeenkomsten en activiteiten voor jongeren en professionals.',

  openGraph: {
    title: 'Events | Project HELP',
    description:
      'Ontdek aankomende events van Project HELP — workshops, bijeenkomsten en activiteiten voor jongeren en professionals.',
    url: 'https://projecthelp.nl/events',
    siteName: 'Project HELP',

    images: [
      {
        url: 'https://projecthelp.nl/Cover_deel_help.png',
        width: 1200,
        height: 630,
        alt: 'Project HELP',
      },
    ],

    type: 'website',
    locale: 'nl_NL',
  },

  twitter: {
    card: 'summary_large_image',
    title: 'Events | Project HELP',
    description:
      'Ontdek aankomende events van Project HELP — workshops, bijeenkomsten en activiteiten voor jongeren en professionals.',
    images: ['https://projecthelp.nl/Cover_deel_help.png'],
  },

  alternates: {
    canonical: 'https://projecthelp.nl/events',
  },
};

export default function EventsPage() {
  return <EventsPageClient />;
}