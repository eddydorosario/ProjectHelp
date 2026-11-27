import type { Metadata } from 'next';
import { GetRealSessionProvider } from '@/lib/getreal/session';

export const metadata: Metadata = {
  title: 'GET REAL — by Project HELP',
  description:
    'Hoeveel controle heb jij eigenlijk? Ontdek de feiten over roken en vapen. Geen oordeel. Geen preek. Gewoon de feiten. Gratis, anoniem, geen account nodig.',
  openGraph: {
    title: 'GET REAL — by Project HELP',
    description: 'Hoeveel controle heb jij eigenlijk? Geen oordeel. Geen preek. Gewoon de feiten.',
    url: 'https://projecthelp.nl/getreal',
    siteName: 'Project HELP',
    locale: 'nl_NL',
    type: 'website',
  },
};

export default function GetRealLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-charcoal-950 text-white font-body">
      <GetRealSessionProvider>{children}</GetRealSessionProvider>
    </div>
  );
}
