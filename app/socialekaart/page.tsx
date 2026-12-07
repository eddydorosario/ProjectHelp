import type { Metadata } from 'next';
import { Socialekaart } from './socialekaart';

export const metadata: Metadata = {
  title: 'Sociale Kaart',
  description: 'Zoek hulp per gebied en beheer je eigen netwerk bij Project HELP.',
  manifest: '/socialekaart.webmanifest',
  alternates: { canonical: 'https://projecthelp.nl/socialekaart', languages: {} },
  openGraph: {
    title: 'Sociale Kaart · Project HELP',
    description: 'Vind hulp in de buurt of in heel Nederland.',
    url: 'https://projecthelp.nl/socialekaart',
  },
};

export default function SocialekaartPage() {
  return <Socialekaart />;
}
