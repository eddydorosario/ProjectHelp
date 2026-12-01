'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import AppLayout from '@/components/layout/AppLayout';
import PageWrapper from '@/components/layout/PageWrapper';
import StoryCard from '@/components/story/StoryCard';
import { CATEGORY_LABELS, CATEGORY_COLORS } from '@/lib/stories-data';
import { CATEGORY_LABELS_EN, localizeStory } from '@/lib/i18n/localize-content';
import { supabase } from '@/lib/supabase';
import type { Story, StoryCategory } from '@/lib/types';
import { staggerContainer, fadeInUp, viewportOnce } from '@/lib/animations';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { localePath } from '@/lib/i18n/config';

const ALL_CATEGORIES: StoryCategory[] = [
  'loneliness', 'pressure', 'identity', 'family', 'social_media', 'hope', 'stress', 'growth',
];

export default function HiddenBattlesPage() {
  const [activeCategory, setActiveCategory] = useState<StoryCategory | null>(null);
  const [allStories, setAllStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const { organizationId, t, locale } = usePublicLocale();

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY       = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  useEffect(() => {
    (async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data } = await (supabase.from('stories') as any)
        .select('*, story_sections(*)')
        .eq('format', 'written')
        .eq('published', true)
        .eq('organization_id', organizationId)
        .order('created_at', { ascending: false });

      const stories: Story[] = ((data ?? []) as Story[])
        .map((s) => ({
          ...s,
          story_sections: s.story_sections
            ? [...s.story_sections].sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
            : [],
        }))
        // English pages exclude untranslated stories entirely (no Dutch fallback)
        .map((s) => localizeStory(locale, s))
        .filter((s): s is Story => s !== null);
      setAllStories(stories);
      setLoading(false);
    })();
  }, [organizationId, locale]);

  const featured = allStories[0] ?? null;
  const filtered = activeCategory
    ? allStories.filter((s) => s.category === activeCategory && s.id !== featured?.id)
    : allStories.filter((s) => s.id !== featured?.id);

  return (
    <AppLayout>
      <PageWrapper>

        {/* ── Cinematic Hero ──────────────────────────────────────────────── */}
        <section
          ref={heroRef}
          className="relative min-h-[75vh] flex items-end overflow-hidden"
        >
          {/* Parallax bg layer */}
          <motion.div className="absolute inset-0" style={{ y: heroY }}>
            <div className="absolute inset-0 bg-gradient-to-b from-[#03050a] via-[#06091540] to-[#080a0e]" />

            {/* Dual atmospheric glows */}
            <motion.div
              className="absolute inset-0"
              animate={{ opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
              style={{ background: 'radial-gradient(ellipse at 25% 25%, rgba(59,130,246,0.08) 0%, transparent 60%)' }}
            />
            <motion.div
              className="absolute inset-0"
              animate={{ opacity: [0.5, 0.9, 0.5] }}
              transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
              style={{ background: 'radial-gradient(ellipse at 75% 65%, rgba(249,115,22,0.06) 0%, transparent 55%)' }}
            />

            {/* Film-grain texture */}
            <div
              className="absolute inset-0 opacity-[0.025] pointer-events-none"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
                backgroundSize: '160px',
              }}
            />

            {/* Letterbox horizontal bar — top */}
            <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-[#03050a] to-transparent" />
          </motion.div>

          {/* Hero content */}
          <motion.div
            style={{ opacity: heroOpacity }}
            className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 lg:px-10 pt-40 pb-20 sm:pb-24"
          >
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="max-w-3xl"
            >
              {/* Overline */}
              <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-7">
                <div className="h-px w-10 bg-gradient-to-r from-ocean-500/60 to-transparent" />
                <span className="text-xs font-medium tracking-[0.25em] uppercase text-ocean-400/65 font-body">
                  {t('stories.hero.label')}
                </span>
              </motion.div>

              {/* Primary headline */}
              <motion.h1
                variants={fadeInUp}
                className="font-heading font-bold text-white mb-6"
                style={{ fontSize: 'clamp(2.4rem, 8vw, 5.5rem)', lineHeight: 1.04, letterSpacing: '-0.03em' }}
              >
                {t('stories.hero.headline1')}<br />
                <span style={{
                  background: 'linear-gradient(135deg, #93c5fd 0%, #60a5fa 40%, #3b82f6 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}>
                  {t('stories.hero.headline2')}
                </span>
              </motion.h1>

              {/* Subline */}
              <motion.p variants={fadeInUp} className="text-white/45 font-body leading-relaxed max-w-lg" style={{ fontSize: 'clamp(0.95rem, 2vw, 1.1rem)' }}>
                {t('stories.hero.tagline')}
              </motion.p>

              {/* Stat strip */}
              {!loading && (
                <motion.div
                  variants={fadeInUp}
                  className="flex items-center gap-6 sm:gap-10 mt-10 pt-10 border-t border-white/6"
                >
                  {[
                    { num: `${allStories.length}`, label: t('stories.hero.statLabel') },
                    { num: t('stories.hero.stat2'),  label: t('stories.hero.stat2Label') },
                    { num: t('stories.hero.stat3'),  label: t('stories.hero.stat3Label') },
                  ].map((s) => (
                    <div key={s.label}>
                      <div className="font-heading font-bold text-xl sm:text-2xl text-ocean-400">{s.num}</div>
                      <div className="text-xs text-white/30 font-body mt-0.5">{s.label}</div>
                    </div>
                  ))}
                </motion.div>
              )}
            </motion.div>
          </motion.div>

          {/* Bottom dissolve */}
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#080a0e] to-transparent pointer-events-none z-10" />
        </section>

        {/* ── Featured story ──────────────────────────────────────────────── */}
        {featured && (
          <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pt-6 pb-14 sm:pb-16">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportOnce}
              className="flex items-center gap-3 mb-6"
            >
              <div className="h-px w-6 bg-ember-500/40" />
              <span className="text-xs font-medium tracking-[0.2em] uppercase text-ember-400/55 font-body">
                {t('stories.featured')}
              </span>
            </motion.div>
            <StoryCard story={featured} featured />
          </section>
        )}

        {/* ── Category filter + story grid ───────────────────────────────── */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pb-24 sm:pb-32">

          {/* Section label */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportOnce}
            className="flex items-center gap-3 mb-5"
          >
            <div className="h-px w-6 bg-white/20" />
            <span className="text-xs font-medium tracking-[0.2em] uppercase text-white/30 font-body">
              {t('stories.filterLabel')}
            </span>
          </motion.div>

          {/* Filter chips */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportOnce}
            transition={{ duration: 0.6 }}
            className="flex flex-wrap gap-2 mb-10"
          >
            <button
              onClick={() => setActiveCategory(null)}
              className={`
                px-4 py-2 rounded-xl text-xs font-medium font-body transition-all duration-200
                ${activeCategory === null
                  ? 'bg-white/10 text-white border border-white/18'
                  : 'text-white/40 border border-white/7 hover:text-white/65 hover:border-white/14'
                }
              `}
            >
              {t('stories.filterAll')}
            </button>
            {ALL_CATEGORIES.map((cat) => {
              const color = CATEGORY_COLORS[cat];
              const isActive = activeCategory === cat;
              return (
                <motion.button
                  key={cat}
                  onClick={() => setActiveCategory(isActive ? null : cat)}
                  className={`
                    px-4 py-2 rounded-xl text-xs font-medium font-body border transition-all duration-200
                    ${isActive
                      ? `${color.text} ${color.border} ${color.bg}`
                      : 'text-white/38 border-white/7 hover:text-white/62 hover:border-white/14'
                    }
                  `}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                >
                  {locale === 'en' ? (CATEGORY_LABELS_EN[cat] ?? cat) : (CATEGORY_LABELS[cat] ?? cat)}
                </motion.button>
              );
            })}
          </motion.div>

          {/* Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {[0, 1, 2].map(i => (
                <div key={i} className="rounded-2xl overflow-hidden border border-white/6 animate-pulse" style={{ background: 'rgba(13,16,23,0.95)' }}>
                  <div className="h-52 bg-white/[0.04]" />
                  <div className="p-5 space-y-3">
                    <div className="h-4 bg-white/[0.05] rounded w-3/4" />
                    <div className="h-3 bg-white/[0.03] rounded w-full" />
                    <div className="h-3 bg-white/[0.03] rounded w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCategory ?? 'all'}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
              >
                {filtered.map((story, i) => (
                  <StoryCard key={story.id} story={story} index={i} />
                ))}
              </motion.div>
            </AnimatePresence>
          )}

          {!loading && filtered.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <p className="text-white/25 font-body text-sm">
                {t('stories.emptyCategory')}
              </p>
            </motion.div>
          )}
        </section>

        {/* ── Share your story CTA ────────────────────────────────────────── */}
        <section className="relative py-20 sm:py-24 px-5 sm:px-8 overflow-hidden">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#06090e] to-[#080a0e]" />
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/6 to-transparent" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportOnce}
            transition={{ duration: 0.8 }}
            className="max-w-lg mx-auto text-center relative z-10"
          >
            <p className="text-white/30 font-body text-xs tracking-[0.2em] uppercase mb-4">
              {t('stories.cta.label')}
            </p>
            <h2 className="font-heading font-bold text-white mb-5" style={{ fontSize: 'clamp(1.5rem, 4vw, 2.2rem)', letterSpacing: '-0.02em' }}>
              {t('stories.cta.heading')}
            </h2>
            <p className="text-white/40 font-body text-sm leading-relaxed mb-8">
              {t('stories.cta.tagline')}
            </p>
            <motion.a
              href={localePath('/contact', locale)}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-ember-600 to-ember-500 hover:from-ember-500 hover:to-ember-400 shadow-lg shadow-ember-900/30 transition-all duration-300"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
            >
              {t('stories.cta.button')}
            </motion.a>
          </motion.div>
        </section>

      </PageWrapper>
    </AppLayout>
  );
}
