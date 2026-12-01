import type { Metadata } from 'next';
import { getRequestLocale } from '@/lib/i18n/request';
import { buildAlternates, SITE_URL } from '@/lib/i18n/seo';
import AppLayout from '@/components/layout/AppLayout';
import PageWrapper from '@/components/layout/PageWrapper';
import CinematicHero from '@/components/home/CinematicHero';
import EmotionalIntro from '@/components/home/EmotionalIntro';
import HiddenBattlesPreview from '@/components/home/HiddenBattlesPreview';
import QuoteSection from '@/components/home/QuoteSection';
import MoodCheckPreview from '@/components/home/MoodCheckPreview';
import WorkshopPreview from '@/components/home/WorkshopPreview';
import EventsPreview from '@/components/home/EventsPreview';
import PartnersBar from '@/components/home/PartnersBar';
import ContactCTA from '@/components/home/ContactCTA';

export function generateMetadata(): Metadata {
  if (getRequestLocale() !== 'en') return {};

  const title = 'Project HELP | Mental health, hope and support for young people';
  const description = 'Project HELP supports young people through stories, workshops, coaching and mental health support. A safe place to grow and find hope.';
  const url = SITE_URL + '/en';

  return {
    title: { absolute: title },
    description,
    alternates: { ...buildAlternates('/'), canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: 'Project HELP',
      locale: 'en_GB',
      type: 'website',
      images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Project HELP' }],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/og-image.jpg'] },
  };
}

export default function HomePage() {
  return (
    <AppLayout>
      <PageWrapper>
        <CinematicHero />
        <EmotionalIntro />
        <HiddenBattlesPreview />
        <QuoteSection />
        <MoodCheckPreview />
        <EventsPreview />
        <WorkshopPreview />
        <PartnersBar />
        <ContactCTA />
      </PageWrapper>
    </AppLayout>
  );
}
