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
