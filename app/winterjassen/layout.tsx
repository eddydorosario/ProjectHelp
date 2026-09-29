import type { Metadata } from 'next';

const campaignTitle = '🧥 50 winterjassen gezocht | Project HELP';
const campaignDescription = 'Help ons 50 goede winterjassen in te zamelen voor jongens van 15 t/m 18 jaar. Doneer een jas en lever hem in bij een locatie bij jou in de buurt.';
const campaignUrl = 'https://projecthelp.nl/winterjassen';
const campaignImage = 'https://projecthelp.nl/og-winterjassen-2026.webp';

export const metadata: Metadata = {
  title: { absolute: campaignTitle },
  description: campaignDescription,
  alternates: {
    canonical: campaignUrl,
  },
  openGraph: {
    title: campaignTitle,
    description: campaignDescription,
    url: campaignUrl,
    type: 'website',
    siteName: 'Project HELP',
    locale: 'nl_NL',
    images: [{
      url: campaignImage,
      width: 1200,
      height: 630,
      alt: '50 winterjassen gezocht – Project HELP winterjassenactie',
    }],
  },
  twitter: {
    card: 'summary_large_image',
    title: campaignTitle,
    description: campaignDescription,
    images: [campaignImage],
  },
};

export default function WinterjassenLayout({ children }: { children: React.ReactNode }) {
  return children;
}
