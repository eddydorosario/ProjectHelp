import type { Metadata } from 'next';
import VideoVerhalenPageClient from './PageClient';

export const metadata: Metadata = {
  title: 'Video-verhalen',
  description:
    'Bekijk videoverhalen van Project HELP — persoonlijke, cineastische verhalen van jongeren over hun innerlijke strijd en kracht.',
  openGraph: {
    title: 'Video-verhalen — Project HELP',
    description:
      'Bekijk videoverhalen van Project HELP — persoonlijke, cineastische verhalen van jongeren over hun innerlijke strijd en kracht.',
    url: 'https://projecthelp.nl/video-verhalen',
    siteName: 'Project HELP',
    images: [{ url: 'https://projecthelp.nl/Cover_deel_help.png', width: 1200, height: 630, alt: 'Project HELP' }],
    type: 'website',
    locale: 'nl_NL',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Video-verhalen — Project HELP',
    description:
      'Bekijk videoverhalen van Project HELP — persoonlijke, cineastische verhalen van jongeren over hun innerlijke strijd en kracht.',
    images: ['https://projecthelp.nl/Cover_deel_help.png'],
  },
  alternates: { canonical: 'https://projecthelp.nl/video-verhalen' },
};

export default function VideoVerhalenPage() {
  return <VideoVerhalenPageClient />;
}
