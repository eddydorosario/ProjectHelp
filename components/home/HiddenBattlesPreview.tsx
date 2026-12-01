'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import SectionContainer from '@/components/layout/SectionContainer';
import GlassCard from '@/components/ui/GlassCard';
import GlowButton from '@/components/ui/GlowButton';
import { staggerContainer, fadeInUp } from '@/lib/animations';
import { ArrowUpRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { CATEGORY_LABELS } from '@/lib/stories-data';
import type { Story } from '@/lib/types';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { localePath } from '@/lib/i18n/config';
import { CATEGORY_LABELS_EN, localizeStory } from '@/lib/i18n/localize-content';

const FALLBACK_STORIES = [
  {
    id: 'f1',
    tag: 'Angst',
    tagEn: 'Anxiety',
    title: 'Ik lachte altijd. Van binnen brak ik af.',
    titleEn: 'I was always laughing. Inside, I was falling apart.',
    excerpt: 'Niemand zag het aan mij. Ik was de grappige van de klas. Maar elke avond…',
    excerptEn: 'Nobody could tell. I was the funny one in class. But every evening…',
    image: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=800',
    colorKey: 'ember' as const,
  },
  {
    id: 'f2',
    tag: 'Eenzaamheid',
    tagEn: 'Loneliness',
    title: 'Omringd door mensen. Toch alleen.',
    titleEn: 'Surrounded by people. Still alone.',
    excerpt: 'Honderd vrienden op Instagram. Niemand die echt vroeg hoe het ging…',
    excerptEn: 'A hundred friends on Instagram. Nobody really asked how I was doing…',
    image: 'https://images.pexels.com/photos/2379005/pexels-photo-2379005.jpeg?auto=compress&cs=tinysrgb&w=800',
    colorKey: 'ocean' as const,
  },
  {
    id: 'f3',
    tag: 'Thuis',
    tagEn: 'Home',
    title: 'Veilig voelen begon buiten mijn voordeur.',
    titleEn: 'I started to feel safe outside my own front door.',
    excerpt: 'Thuis was de plek die ik het meest ontweek…',
    excerptEn: 'Home was the place I tried hardest to avoid…',
    image: 'https://images.pexels.com/photos/3762800/pexels-photo-3762800.jpeg?auto=compress&cs=tinysrgb&w=800',
    colorKey: 'ocean' as const,
  },
];

function categoryToColorKey(category: string | null): 'ember' | 'ocean' {
  const emberCategories = ['loneliness', 'hope', 'family', 'growth'];
  return category && emberCategories.includes(category) ? 'ember' : 'ocean';
}

export default function HiddenBattlesPreview() {
  const [stories, setStories] = useState<Story[]>([]);
  const [loaded, setLoaded] = useState(false);
  const { t, locale, organizationId } = usePublicLocale();
  const isEnglish = locale === 'en';
  const hasFallback = locale === 'nl' || isEnglish;

  useEffect(() => {
    (async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let query = (supabase.from('stories') as any)
        .select('id, title, slug, excerpt, cover_image, category, emotional_tag' + (isEnglish ? ', title_en, excerpt_en' : ''))
        .eq('format', 'written')
        .eq('published', true)
        .eq('organization_id', organizationId)
        .order('created_at', { ascending: false });
      if (isEnglish) query = query.not('title_en', 'is', null).neq('title_en', '');
      const { data } = await query
        .limit(3);
      setStories(((data ?? []) as Story[])
        .map(story => localizeStory(locale, story))
        .filter((story): story is Story => story !== null));
      setLoaded(true);
    })();
  }, [organizationId, locale, isEnglish]);

  // Show skeleton while loading
  if (!loaded) {
    return (
      <SectionContainer className="relative">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[0, 1, 2].map(i => (
            <div key={i} className="rounded-2xl border border-white/5 bg-white/[0.02] animate-pulse h-72" />
          ))}
        </div>
      </SectionContainer>
    );
  }

  if (!hasFallback && stories.length === 0) return null;

  const usingFallback = stories.length === 0;

  return (
    <SectionContainer className="relative">
      <div>
        {/* Header */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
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

        {/* Story cards */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-12"
        >
          {usingFallback ? (
            FALLBACK_STORIES.map((story) => (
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
                        {isEnglish ? story.tagEn : story.tag}
                      </span>
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="font-heading font-bold text-base text-white leading-snug mb-2">
                      {isEnglish ? story.titleEn : story.title}
                    </h3>
                    <p className="text-white/45 text-sm font-body leading-relaxed mb-4">
                      {isEnglish ? story.excerptEn : story.excerpt}
                    </p>
                    <Link
                      href={localePath('/verborgen-gevechten', locale)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-help-500 hover:text-help-400 transition-colors"
                    >
                      {t('home.battles.readMore')}
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </GlassCard>
              </motion.div>
            ))
          ) : (
            stories.map((story) => {
              const colorKey = categoryToColorKey(story.category);
              const tag = isEnglish
                ? (story.category && CATEGORY_LABELS_EN[story.category]) || 'Story'
                : story.emotional_tag || (story.category ? CATEGORY_LABELS[story.category] : 'Verhaal');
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
                        href={localePath(`/verborgen-gevechten/${story.slug}`, locale)}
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
          )}
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="text-center"
        >
          <GlowButton href={localePath('/verborgen-gevechten', locale)} variant="ghost" size="md">
            {t('stories.filterLabel')}
            <ArrowUpRight className="w-4 h-4" />
          </GlowButton>
        </motion.div>
      </div>
    </SectionContainer>
  );
}
