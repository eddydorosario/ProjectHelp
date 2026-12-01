'use client';

import { useRef, useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import Link from 'next/link';
import AppLayout from '@/components/layout/AppLayout';
import PageWrapper from '@/components/layout/PageWrapper';
import { supabase } from '@/lib/supabase';
import type { Story } from '@/lib/types';
import { CATEGORY_LABELS, CATEGORY_COLORS } from '@/lib/stories-data';
import { Play, Clock, ArrowRight } from 'lucide-react';
import { fadeInUp, staggerContainer, viewportOnce } from '@/lib/animations';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { localePath } from '@/lib/i18n/config';
import { CATEGORY_LABELS_EN, localizeStory } from '@/lib/i18n/localize-content';

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s > 0 ? `${m}:${String(s).padStart(2, '0')}` : `${m} min`;
}

function VideoCard({ story, index, t, locale }: { story: Story; index: number; t: (key: string) => string; locale: string }) {
  const catColor = story.category ? CATEGORY_COLORS[story.category] : CATEGORY_COLORS['loneliness'];
  const catLabel = locale === 'en'
    ? (story.category ? CATEGORY_LABELS_EN[story.category] : undefined)
    : (story.category ? CATEGORY_LABELS[story.category] : story.emotional_tag);

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.85, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link href={localePath(`/video-verhalen/${story.slug}`, locale)} className="group block">
        <div
          className="relative rounded-2xl overflow-hidden transition-all duration-600"
          style={{
            background: 'linear-gradient(160deg, rgba(16,10,6,0.98) 0%, rgba(10,8,6,1) 100%)',
            border: '1px solid rgba(249,115,22,0.12)',
          }}
        >
          {/* Breathing border glow */}
          <motion.div
            className="absolute inset-0 rounded-2xl pointer-events-none z-10"
            animate={{
              boxShadow: [
                '0 0 0 1px rgba(249,115,22,0.08)',
                '0 0 0 1px rgba(249,115,22,0.20), 0 0 30px rgba(249,115,22,0.08)',
                '0 0 0 1px rgba(249,115,22,0.08)',
              ],
            }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: index * 0.8 }}
          />

          {/* Thumbnail — 16:9, object-contain to preserve full speaker visibility */}
          <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
            {story.cover_image ? (
              <>
                <img
                  src={story.cover_image}
                  alt={story.title}
                  className="absolute inset-0 w-full h-full object-contain bg-[#0a0806] opacity-70 group-hover:opacity-90 transition-opacity duration-500"
                />
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,transparent_55%,rgba(10,8,6,0.5)_100%)]" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0806] via-transparent to-transparent opacity-80" />
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background: 'radial-gradient(ellipse at 50% 75%, rgba(249,115,22,0.18) 0%, transparent 60%)' }}
                />
              </>
            ) : (
              <div className="absolute inset-0 bg-[#0a0806] flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-ember-500/8 border border-ember-500/15 flex items-center justify-center">
                  <Play className="w-6 h-6 text-ember-400/40 fill-ember-400/40" strokeWidth={0} />
                </div>
              </div>
            )}

            {/* Cinematic letterbox bars */}
            <div className="absolute top-0 left-0 right-0 h-[3%] bg-black/70 pointer-events-none z-10" />
            <div className="absolute bottom-0 left-0 right-0 h-[3%] bg-black/70 pointer-events-none z-10" />

            {/* Centre play button */}
            <div className="absolute inset-0 flex items-center justify-center z-20">
              <motion.div whileHover={{ scale: 1.1 }} transition={{ duration: 0.2 }} className="relative flex items-center justify-center">
                <motion.div
                  className="absolute rounded-full"
                  animate={{ scale: [1, 1.55, 1], opacity: [0.4, 0, 0.4] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ width: 80, height: 80, border: '1px solid rgba(249,115,22,0.28)' }}
                />
                <div className="absolute rounded-full" style={{ width: 62, height: 62, border: '1px solid rgba(249,115,22,0.16)' }} />
                <div
                  className="relative w-14 h-14 rounded-full flex items-center justify-center"
                  style={{
                    background: 'radial-gradient(circle at 40% 38%, rgba(249,115,22,0.28) 0%, rgba(249,115,22,0.08) 100%)',
                    border: '1px solid rgba(249,115,22,0.32)',
                    backdropFilter: 'blur(12px)',
                    boxShadow: '0 4px 24px rgba(249,115,22,0.22)',
                  }}
                >
                  <Play className="w-6 h-6 text-ember-300 fill-ember-300 translate-x-0.5" strokeWidth={0} />
                </div>
              </motion.div>
            </div>

            {/* Top badges */}
            <div className="absolute top-3.5 left-3.5 z-20 flex items-center gap-1.5">
              <span className={`text-[10px] font-medium px-2.5 py-1 rounded-lg border backdrop-blur-sm font-body ${catColor.text} ${catColor.border} ${catColor.bg}`}>
                {catLabel}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1 rounded-lg border backdrop-blur-sm font-body text-ember-300 border-ember-500/28 bg-ember-500/10">
                <Play className="w-2 h-2 fill-ember-300" strokeWidth={0} />
                {t('videoStories.badge')}
              </span>
            </div>

            {/* Duration badge */}
            {story.video_duration_seconds && (
              <div className="absolute bottom-[5%] right-3.5 z-20">
                <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-black/75 text-white/60 font-body backdrop-blur-sm tabular-nums border border-white/8">
                  {formatDuration(story.video_duration_seconds)}
                </span>
              </div>
            )}
          </div>

          {/* Text section */}
          <div className="px-6 py-5 sm:px-7 sm:py-6">
            <div className="flex items-center gap-2 mb-3">
              <div className="h-px flex-1 bg-gradient-to-r from-ember-500/18 to-transparent" />
              <span className="text-[10px] font-medium tracking-[0.18em] uppercase text-ember-400/45 font-body whitespace-nowrap">
                {t('videoStories.label')}
              </span>
            </div>

            <h2
              className="font-heading font-bold text-white leading-snug mb-3 group-hover:text-ember-100 transition-colors duration-300"
              style={{ fontSize: 'clamp(1.05rem, 2.2vw, 1.25rem)' }}
            >
              {story.title}
            </h2>

            {(story.video_intro || story.excerpt) && (
              <p className="font-body text-white/38 text-sm leading-relaxed mb-4 line-clamp-2">
                {story.video_intro ?? story.excerpt}
              </p>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-ember-500/8">
              <div className="flex items-center gap-4 text-xs text-white/22 font-body">
                {story.video_duration_seconds ? (
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3 h-3" />
                    {formatDuration(story.video_duration_seconds)}
                  </span>
                ) : null}
                <span>{t('videoStories.anonymous')}</span>
              </div>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-ember-400/75 group-hover:text-ember-300 transition-colors duration-300">
                {t('videoStories.watchCta')}
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          {/* Hover border glow */}
          <div
            className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
            style={{ boxShadow: '0 0 0 1px rgba(249,115,22,0.28) inset, 0 16px 60px rgba(249,115,22,0.12)' }}
          />
        </div>
      </Link>
    </motion.div>
  );
}

export default function VideoVerhalenPage() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '20%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  const [sourceStories, setSourceStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const { t, organizationId, locale } = usePublicLocale();
  const stories = sourceStories
    .map(story => localizeStory(locale, story))
    .filter((story): story is Story => story !== null);

  useEffect(() => {
    (async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data } = await (supabase.from('stories') as any)
        .select('*')
        .eq('format', 'video')
        .eq('published', true)
        .eq('organization_id', organizationId)
        .order('created_at', { ascending: false });
      setSourceStories(data ?? []);
      setLoading(false);
    })();
  }, [organizationId]);

  return (
    <AppLayout>
      <PageWrapper>

        {/* ── Cinematic Hero ── */}
        <section
          ref={heroRef}
          className="relative min-h-[72vh] flex items-end overflow-hidden"
        >
          <motion.div className="absolute inset-0" style={{ y: heroY }}>
            <div className="absolute inset-0 bg-gradient-to-b from-[#03050a] via-[#06091530] to-[#080a0e]" />

            <motion.div
              className="absolute inset-0"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
              style={{ background: 'radial-gradient(ellipse at 60% 35%, rgba(249,115,22,0.10) 0%, transparent 58%)' }}
            />
            <motion.div
              className="absolute inset-0"
              animate={{ opacity: [0.4, 0.8, 0.4] }}
              transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
              style={{ background: 'radial-gradient(ellipse at 25% 70%, rgba(220,90,10,0.06) 0%, transparent 50%)' }}
            />

            <div
              className="absolute inset-0 opacity-[0.025] pointer-events-none"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
                backgroundSize: '160px',
              }}
            />
            <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-[#03050a] to-transparent" />
          </motion.div>

          <motion.div
            style={{ opacity: heroOpacity }}
            className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 lg:px-10 pt-44 pb-20 sm:pb-28"
          >
            <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="max-w-3xl">
              <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-7">
                <div className="h-px w-10 bg-gradient-to-r from-ember-500/60 to-transparent" />
                <span className="text-xs font-medium tracking-[0.25em] uppercase text-ember-400/65 font-body">
                  {t('videoStories.overline')}
                </span>
              </motion.div>

              <motion.h1
                variants={fadeInUp}
                className="font-heading font-bold text-white mb-6"
                style={{ fontSize: 'clamp(2.4rem, 8vw, 5.5rem)', lineHeight: 1.04, letterSpacing: '-0.03em' }}
              >
                {t('videoStories.heading1')}<br />
                <span style={{
                  background: 'linear-gradient(135deg, #fb923c 0%, #f97316 45%, #ea580c 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}>
                  {t('videoStories.heading2')}
                </span>
              </motion.h1>

              <motion.p
                variants={fadeInUp}
                className="text-white/45 font-body leading-relaxed max-w-lg"
                style={{ fontSize: 'clamp(0.95rem, 2vw, 1.1rem)' }}
              >
                {t('videoStories.body')}
              </motion.p>

              {!loading && (
                <motion.div
                  variants={fadeInUp}
                  className="flex items-center gap-6 sm:gap-10 mt-10 pt-10 border-t border-white/6"
                >
                  {[
                    { num: `${stories.length}`, label: t('videoStories.stat1') },
                    { num: '100%', label: t('videoStories.stat2') },
                    { num: t('videoStories.stat3Number'), label: t('videoStories.stat3Label') },
                  ].map((s) => (
                    <div key={s.label}>
                      <div className="font-heading font-bold text-xl sm:text-2xl text-ember-400">{s.num}</div>
                      <div className="text-xs text-white/30 font-body mt-0.5">{s.label}</div>
                    </div>
                  ))}
                </motion.div>
              )}
            </motion.div>
          </motion.div>

          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#080a0e] to-transparent pointer-events-none z-10" />
        </section>

        {/* ── Video grid ── */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pt-10 pb-24 sm:pb-32">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportOnce}
            className="flex items-center gap-3 mb-10"
          >
            <div className="h-px w-6 bg-ember-500/40" />
            <span className="text-xs font-medium tracking-[0.2em] uppercase text-ember-400/55 font-body">
              {t('videoStories.allStories')}
            </span>
          </motion.div>

          {loading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
              {[0, 1].map(i => (
                <div key={i} className="rounded-2xl overflow-hidden animate-pulse" style={{ border: '1px solid rgba(249,115,22,0.08)' }}>
                  <div className="w-full bg-white/[0.04]" style={{ paddingBottom: '56.25%' }} />
                  <div className="p-6 space-y-3">
                    <div className="h-4 bg-white/[0.05] rounded w-3/4" />
                    <div className="h-3 bg-white/[0.03] rounded w-full" />
                    <div className="h-3 bg-white/[0.03] rounded w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : stories.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24">
              <div className="w-16 h-16 rounded-full bg-ember-500/8 border border-ember-500/15 flex items-center justify-center mx-auto mb-5">
                <Play className="w-6 h-6 text-ember-400/50 fill-ember-400/50" strokeWidth={0} />
              </div>
              <p className="text-white/25 font-body text-sm">{t('videoStories.emptyState')}</p>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
              {stories.map((story, i) => (
                <VideoCard key={story.id} story={story} index={i} t={t} locale={locale} />
              ))}
            </div>
          )}
        </section>

        {/* ── Share your story CTA ── */}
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
            <p className="text-white/30 font-body text-xs tracking-[0.2em] uppercase mb-4">{t('videoStories.ctaOverline')}</p>
            <h2
              className="font-heading font-bold text-white mb-5"
              style={{ fontSize: 'clamp(1.5rem, 4vw, 2.2rem)', letterSpacing: '-0.02em' }}
            >
              {t('videoStories.ctaHeading')}
            </h2>
            <p className="text-white/40 font-body text-sm leading-relaxed mb-8">
              {t('videoStories.ctaBody')}
            </p>
            <motion.a
              href={localePath('/contact', locale)}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-ember-600 to-ember-500 hover:from-ember-500 hover:to-ember-400 shadow-lg shadow-ember-900/30 transition-all duration-300"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
            >
              {t('videoStories.ctaButton')}
            </motion.a>
          </motion.div>
        </section>

      </PageWrapper>
    </AppLayout>
  );
}
