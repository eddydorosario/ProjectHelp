import type { Metadata } from 'next';
import ContactPageClient from './PageClient';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Neem contact op met Project HELP. We staan klaar om te luisteren — voor jongeren, ouders, scholen en organisaties.',
  openGraph: {
    title: 'Contact — Project HELP',
    description:
      'Neem contact op met Project HELP. We staan klaar om te luisteren — voor jongeren, ouders, scholen en organisaties.',
    url: 'https://projecthelp.nl/contact',
    siteName: 'Project HELP',
    images: [{ url: 'https://projecthelp.nl/Cover_deel_help.png', width: 1200, height: 630, alt: 'Project HELP' }],
    type: 'website',
    locale: 'nl_NL',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact — Project HELP',
    description:
      'Neem contact op met Project HELP. We staan klaar om te luisteren — voor jongeren, ouders, scholen en organisaties.',
    images: ['https://projecthelp.nl/Cover_deel_help.png'],
  },
  alternates: { canonical: 'https://projecthelp.nl/contact' },
};

export default function ContactPage() {
  return <ContactPageClient />;
}
