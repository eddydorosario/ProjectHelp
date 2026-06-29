'use client';

import { useState, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import Link from 'next/link';
import SectionContainer from '@/components/layout/SectionContainer';
import GlassCard from '@/components/ui/GlassCard';
import GlowButton from '@/components/ui/GlowButton';
import { staggerContainer, fadeInUp, viewportOnce } from '@/lib/animations';
import { ArrowUpRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { CATEGORY_LABELS } from '@/lib/stories-data';
import type { Story } from '@/lib/types';
import { usePublicLocale } from '@/hooks/usePublicLocale';

// NL demo cards — used on the Dutch route when DB returns no stories for the org
const NL_FALLBACK_STORIES = [
  {
    id: 'f1',
    tag: 'Angst',
    title: 'Ik lachte altijd. Van binnen brak ik af.',
    excerpt: 'Niemand zag het aan mij. Ik was de grappige van de klas. Maar elke avond…',
    image: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=800',
    colorKey: 'ember' as const,
  },
  {
    id: 'f2',
    tag: 'Eenzaamheid',
    title: 'Omringd door mensen. Toch alleen.',
    excerpt: 'Honderd vrienden op Instagram. Niemand die echt vroeg hoe het ging…',
    image: 'https://images.pexels.com/photos/2379005/pexels-photo-2379005.jpeg?auto=compress&cs=tinysrgb&w=800',
    colorKey: 'ocean' as const,
  },
  {
    id: 'f3',
    tag: 'Thuis',
    title: 'Veilig voelen begon buiten mijn voordeur.',
    excerpt: 'Thuis was de plek die ik het meest ontweek…',
    image: 'https://images.pexels.com/photos/3762800/pexels-photo-3762800.jpeg?auto=compress&cs=tinysrgb&w=800',
    colorKey: 'ocean' as const,
  },
];

function categoryToColorKey(category: string | null): 'ember' | 'ocean' {
  const emberCategories = ['loneliness', 'hope', 'family', 'growth'];
  return category && emberCategories.includes(category) ? 'ember' : 'ocean';
}

interface StoryCardsProps {
  stories: Story[] | null;
  t: (key: string) => string;
  isInView: boolean;
}

function StoryCards({ stories, t, isInView }: StoryCardsProps) {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-12"
    >
      {stories && stories.length > 0 ? (
        stories.map((story) => {
          const colorKey = categoryToColorKey(story.category);
          const tag = story.emotional_tag || (story.category ? CATEGORY_LABELS[story.category] : 'Verhaal');
          return (
            <motion.div key={story.id} variants={fadeInUp}>
              <GlassCard glow={colorKey} className="overflow-hidden h-full">
                <div className="relative h-44 overflow-hidden">
                  {story.cover_image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={story.cover_image}
                      alt=""
                      className="w-full h-full object-cover object-[center_15%] opacity-50 transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full bg-white/[0.03]" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0d1017] via-[#0d1017]/40 to-transparent" />
                  {tag && (
                    <div className="absolute top-3 left-3">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-lg border font-body ${colorKey === 'ember' ? 'text-help-600 border-help-500/30 bg-help-500/10' : 'text-ocean-400 border-ocean-500/30 bg-ocean-500/10'}`}>
                        {tag}
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="font-heading font-bold text-base text-white leading-snug mb-2 line-clamp-2">
                    {story.title}
                  </h3>
                  <p className="text-white/45 text-sm font-body leading-relaxed mb-4 line-clamp-3">
                    {story.excerpt}
                  </p>
                  <Link
                    href={`/verborgen-gevechten/${story.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-help-500 hover:text-help-400 transition-colors"
                  >
                    {t('home.battles.readMore')}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </GlassCard>
            </motion.div>
          );
        })
      ) : (
        NL_FALLBACK_STORIES.map((story) => (
          <motion.div key={story.id} variants={fadeInUp}>
            <GlassCard glow={story.colorKey} className="overflow-hidden h-full">
              <div className="relative h-44 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={story.image}
                  alt=""
                  className="w-full h-full object-cover object-[center_15%] opacity-50 transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0d1017] via-[#0d1017]/40 to-transparent" />
                <div className="absolute top-3 left-3">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-lg border font-body ${story.colorKey === 'ember' ? 'text-help-600 border-help-500/30 bg-help-500/10' : 'text-ocean-400 border-ocean-500/30 bg-ocean-500/10'}`}>
                    {story.tag}
                  </span>
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-heading font-bold text-base text-white leading-snug mb-2">
                  {story.title}
                </h3>
                <p className="text-white/45 text-sm font-body leading-relaxed mb-4">
                  {story.excerpt}
                </p>
                <Link
                  href="/verborgen-gevechten"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-help-500 hover:text-help-400 transition-colors"
                >
                  {t('home.battles.readMore')}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </GlassCard>
          </motion.div>
        ))
      )}
    </motion.div>
  );
}

export default function HiddenBattlesPreview() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, viewportOnce);
  // null = not yet loaded; [] = loaded, no stories; Story[] = loaded with stories
  const [stories, setStories] = useState<Story[] | null>(null);
  const { t, locale, organizationId } = usePublicLocale();
  const isNl = locale === 'nl';

  useEffect(() => {
    setStories(null); // reset on locale change
    (async () => {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data } = await (supabase.from('stories') as any)
          .select('id, title, slug, excerpt, cover_image, category, emotional_tag, read_time_minutes, published, format')
          .eq('format', 'written')
          .eq('published', true)
          .eq('organization_id', organizationId)
          .order('created_at', { ascending: false })
          .limit(3);
        setStories((data as Story[]) ?? []);
      } catch {
        // On error, mark as loaded-empty so NL shows fallback, non-NL shows nothing
        setStories([]);
      }
    })();
  }, [organizationId]);

  // Non-NL: never reserve layout space.
  // null = still loading (return null, no gap)
  // [] = loaded, no content (return null, section absent)
  // stories with length > 0 = show live content
  if (!isNl) {
    if (!stories || stories.length === 0) return null;
    // has live content for this locale
    return (
      <SectionContainer className="relative">
        <div ref={ref}>
          <SectionHeader t={t} isInView={isInView} />
          <StoryCards stories={stories} t={t} isInView={isInView} />
          <SectionCta t={t} isInView={isInView} />
        </div>
      </SectionContainer>
    );
  }

  // NL: always render — show fallback immediately while loading, swap to live when ready.
  // null stories = still loading, pass null so StoryCards renders NL fallback (no gap)
  // [] = loaded empty, also use fallback
  // stories with content = live DB stories
  const liveStories = stories && stories.length > 0 ? stories : null;

  return (
    <SectionContainer className="relative">
      <div ref={ref}>
        <SectionHeader t={t} isInView={isInView} />
        <StoryCards stories={liveStories} t={t} isInView={isInView} />
        <SectionCta t={t} isInView={isInView} />
      </div>
    </SectionContainer>
  );
}

function SectionHeader({ t, isInView }: { t: (k: string) => string; isInView: boolean }) {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      className="mb-12 sm:mb-16"
    >
      <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-4">
        <div className="h-px w-8 bg-help-500/50" />
        <span className="text-xs font-medium tracking-[0.2em] uppercase text-help-500/70 font-body">
          {t('home.battles.label')}
        </span>
      </motion.div>
      <motion.h2 variants={fadeInUp} className="font-heading font-bold text-display-xl text-white mb-4">
        {t('home.battles.headline1')}<br />
        <span className="gradient-text-help">{t('home.battles.headline2')}</span>
      </motion.h2>
      <motion.p variants={fadeInUp} className="text-white/50 font-body text-base max-w-xl leading-relaxed">
        {t('home.battles.tagline')}
      </motion.p>
    </motion.div>
  );
}

function SectionCta({ t, isInView }: { t: (k: string) => string; isInView: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: 0.5, duration: 0.6 }}
      className="text-center"
    >
      <GlowButton href="/verborgen-gevechten" variant="ghost" size="md">
        {t('stories.filterLabel')}
        <ArrowUpRight className="w-4 h-4" />
      </GlowButton>
    </motion.div>
  );
}
