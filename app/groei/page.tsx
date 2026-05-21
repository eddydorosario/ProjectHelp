import type { Metadata } from 'next';
import GroeiPageClient from './PageClient';

export const metadata: Metadata = {
  title: 'Workshops & Groei',
  description:
    'Workshops van Project HELP voor scholen, organisaties en jongeren. Ontdek programma\'s over mentale kracht, zelfvertrouwen en persoonlijke groei.',
  openGraph: {
    title: 'Workshops & Groei — Project HELP',
    description:
      'Workshops van Project HELP voor scholen, organisaties en jongeren. Ontdek programma\'s over mentale kracht, zelfvertrouwen en persoonlijke groei.',
    url: 'https://projecthelp.nl/groei',
    siteName: 'Project HELP',
    images: [{ url: 'https://projecthelp.nl/Cover_deel_help.png', width: 1200, height: 630, alt: 'Project HELP' }],
    type: 'website',
    locale: 'nl_NL',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Workshops & Groei — Project HELP',
    description:
      'Workshops van Project HELP voor scholen, organisaties en jongeren. Ontdek programma\'s over mentale kracht, zelfvertrouwen en persoonlijke groei.',
    images: ['https://projecthelp.nl/Cover_deel_help.png'],
  },
  alternates: { canonical: 'https://projecthelp.nl/groei' },
};

export default function GroeiPage() {
  return <GroeiPageClient />;
}
