'use client';

import { useEffect, useRef, useState } from 'react';
import { notFound } from 'next/navigation';
import { motion } from 'framer-motion';
import AppLayout from '@/components/layout/AppLayout';
import PageWrapper from '@/components/layout/PageWrapper';
import StoryHero from '@/components/story/StoryHero';
import StoryTextBlock from '@/components/story/StoryTextBlock';
import StoryQuoteBlock from '@/components/story/StoryQuoteBlock';
import StoryImageSection from '@/components/story/StoryImageSection';
import BeforeAfterReveal from '@/components/story/BeforeAfterReveal';
import ReflectionBlock from '@/components/story/ReflectionBlock';
import SupportCTA from '@/components/story/SupportCTA';
import SupportTrigger from '@/components/support/SupportTrigger';
import { supabase } from '@/lib/supabase';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { localizeStory } from '@/lib/i18n/localize-content';
import type { Story, StorySection } from '@/lib/types';

interface PageProps {
  params: { slug: string };
}

function ChapterDivider({ index }: { index: number }) {
  if (index === 0) return null;
  return (
    <div className="relative h-px mx-auto max-w-xs my-2">
      <motion.div
        className="h-full bg-gradient-to-r from-transparent via-white/8 to-transparent"
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
      />
    </div>
  );
}

export default function StoryDetailPage({ params }: PageProps) {
  const [story, setStory] = useState<Story | null | 'loading'>('loading');
  const { t, organizationId, locale } = usePublicLocale();

  useEffect(() => {
    (async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data } = await (supabase.from('stories') as any)
        .select('*, story_sections(*)')
        .eq('slug', params.slug)
        .eq('format', 'written')
        .eq('published', true)
        .eq('organization_id', organizationId)
        .maybeSingle();

      if (data?.story_sections) {
        data.story_sections = [...data.story_sections].sort(
          (a: { order_index: number }, b: { order_index: number }) => a.order_index - b.order_index
        );
      }

      // English pages exclude untranslated stories (no Dutch fallback text)
      const localized = data ? localizeStory(locale, data as Story) : null;
      setStory(localized ?? null);
    })();
  }, [params.slug, organizationId, locale]);

  if (story === 'loading') {
    return (
      <AppLayout>
        <div className="min-h-screen bg-[#080a0e] flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border border-ocean-500/30 border-t-ocean-400 animate-spin" />
        </div>
      </AppLayout>
    );
  }

  if (!story) return notFound();

  return <WrittenStoryPage story={story} />;
}

function WrittenStoryPage({ story }: { story: Story }) {
  const { t } = usePublicLocale();
  const contentRef = useRef<HTMLDivElement>(null);
  const [revealProgress, setRevealProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = contentRef.current;
      if (!el) return;
      const scrolled = window.scrollY;
      const totalHeight = el.offsetHeight;
      const revealRange = totalHeight * 0.55;
      setRevealProgress(Math.min(1, Math.max(0, scrolled / revealRange)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const sections = story.story_sections ?? [];
  const warmGlowIntensity = revealProgress * 0.05;
  const warmGlowY = 20 + revealProgress * 30;

  return (
    <AppLayout>
      <PageWrapper>
        <div ref={contentRef}>
          <StoryHero story={story} revealProgress={revealProgress} />

          <div className="relative bg-[#080a0e] min-h-screen">
            <div
              className="fixed inset-0 pointer-events-none z-0 transition-all duration-1000"
              style={{
                background: `radial-gradient(ellipse at 50% ${warmGlowY}%, rgba(249,115,22,${warmGlowIntensity}) 0%, transparent 55%)`,
              }}
            />

            <div className="fixed top-0 left-0 right-0 z-50 h-[1px] bg-transparent">
              <div
                className="h-full transition-all duration-300 ease-out"
                style={{
                  width: `${revealProgress * 100}%`,
                  background: 'linear-gradient(90deg, rgba(59,130,246,0.6) 0%, rgba(249,115,22,0.8) 100%)',
                }}
              />
            </div>

            <div className="relative z-10 pb-8">
              {sections.map((section, i) => (
                <div key={section.id}>
                  <ChapterDivider index={i} />
                  <StorySectionRenderer section={section} />
                </div>
              ))}
            </div>
          </div>

          <SupportTrigger
            variant="inline-bar"
            label={t('storyDetailSlug.supportLabel')}
            message={t('storyDetailSlug.supportMessage')}
          />
          <SupportCTA />
        </div>
      </PageWrapper>
    </AppLayout>
  );
}

function StorySectionRenderer({ section }: { section: StorySection }) {
  switch (section.section_type) {
    case 'text':
      return <StoryTextBlock content={section.content} />;

    case 'quote':
      return (
        <StoryQuoteBlock
          content={section.content}
          attribution={section.metadata?.attribution}
        />
      );

    case 'image':
      if (!section.metadata?.image_url) return null;
      return (
        <StoryImageSection
          imageUrl={section.metadata.image_url}
          imageAlt={section.metadata.image_alt}
          caption={section.metadata.attribution}
        />
      );

    case 'before_after':
      if (!section.metadata?.before_text || !section.metadata?.after_text) return null;
      return (
        <BeforeAfterReveal
          beforeText={section.metadata.before_text}
          afterText={section.metadata.after_text}
        />
      );

    case 'reflection':
      return <ReflectionBlock content={section.content} />;

    default:
      return null;
  }
}
