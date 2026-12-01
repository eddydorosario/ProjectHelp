import type { Metadata } from 'next';
import { getRequestLocale } from '@/lib/i18n/request';
import { GetRealSessionProvider } from '@/lib/getreal/session';

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getRequestLocale();
  const isEn = locale === 'en';

  const title = 'GET REAL — by Project HELP';
  const description = isEn
    ? 'How much control do you actually have? Discover the facts about smoking and vaping. No judgement. No sermon. Just the facts. Free, anonymous, no account needed.'
    : 'Hoeveel controle heb jij eigenlijk? Ontdek de feiten over roken en vapen. Geen oordeel. Geen preek. Gewoon de feiten. Gratis, anoniem, geen account nodig.';

  return {
    title,
    description,
    openGraph: {
      title,
      description: isEn
        ? 'How much control do you actually have? No judgement. No sermon. Just the facts.'
        : 'Hoeveel controle heb jij eigenlijk? Geen oordeel. Geen preek. Gewoon de feiten.',
      url: 'https://projecthelp.nl/getreal',
      siteName: 'Project HELP',
      locale: isEn ? 'en_US' : 'nl_NL',
      type: 'website',
    },
  };
}

export default function GetRealLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-charcoal-950 text-white font-body">
      <GetRealSessionProvider>{children}</GetRealSessionProvider>
    </div>
  );
}
