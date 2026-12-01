'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import type { Story } from '@/lib/types';
import { CATEGORY_LABELS, CATEGORY_COLORS } from '@/lib/stories-data';
import { ArrowLeft, Play, Clock } from 'lucide-react';
import CinematicVideoPlayer from './CinematicVideoPlayer';
import ReflectionBlock from './ReflectionBlock';
import SupportCTA from './SupportCTA';
import SupportTrigger from '@/components/support/SupportTrigger';
import { staggerContainer, fadeInUp, viewportOnce } from '@/lib/animations';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { localePath } from '@/lib/i18n/config';
import { CATEGORY_LABELS_EN } from '@/lib/i18n/localize-content';

interface VideoStoryPageProps {
  story: Story;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s > 0 ? `${m}:${String(s).padStart(2, '0')}` : `${m} min`;
}

export default function VideoStoryPage({ story }: VideoStoryPageProps) {
  const { t, locale } = usePublicLocale();
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY       = useTransform(scrollYProgress, [0, 1], ['0%', '25%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0]);

  const catLabel = locale === 'en'
    ? (story.category ? CATEGORY_LABELS_EN[story.category] : undefined)
    : (story.category ? CATEGORY_LABELS[story.category] : story.emotional_tag);
  const catColor = story.category ? CATEGORY_COLORS[story.category] : CATEGORY_COLORS['loneliness'];

  // Prefer direct storage URL; fall back to nothing (no more YoloCast iframes)
  const videoSrc = story.video_url?.trim() || null;

  return (
    <div>

      {/* ════════════════════════════════════════════════════════════════
          CINEMATIC HERO
          ════════════════════════════════════════════════════════════════ */}
      <section
        ref={heroRef}
        className="relative flex flex-col overflow-hidden"
        style={{ height: 'clamp(500px, 82svh, 100dvh)' }}
      >
        <motion.div className="absolute inset-0" style={{ y: heroY }}>
          {story.cover_image && (
            <Image
              src={story.cover_image}
              alt={story.title}
              fill
              sizes="100vw"
              className="object-cover object-[center_15%]"
              priority
              style={{ opacity: 0.25 }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#030508]/90 via-[#040710]/70 to-[#080a0e]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#030508]/60 via-transparent to-transparent" />
          <motion.div
            className="absolute inset-0"
            animate={{ opacity: [0.5, 0.9, 0.5] }}
            transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
            style={{ background: 'linear-gradient(125deg, rgba(80,120,200,0.09) 0%, transparent 55%)' }}
          />
          <motion.div
            className="absolute inset-0"
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
            style={{ background: 'radial-gradient(ellipse at 50% 100%, rgba(249,115,22,0.08) 0%, transparent 55%)' }}
          />
          <div
            className="absolute inset-0 opacity-[0.025] pointer-events-none"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E")`,
              backgroundSize: '160px',
            }}
          />
          <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-[#020408] to-transparent" />
        </motion.div>

        {/* Back nav */}
        <div className="absolute top-0 left-0 right-0 z-30 pt-24 pb-4 px-5 sm:px-10">
          <Link href={localePath('/video-verhalen', locale)} className="inline-flex items-center gap-2 text-white/40 hover:text-white/80 text-sm font-body transition-colors duration-200 group">
            <motion.span className="inline-flex" whileHover={{ x: -3 }} transition={{ duration: 0.2 }}>
              <ArrowLeft className="w-4 h-4" />
            </motion.span>
            {t('videoStoryPage.backLabel')}
          </Link>
        </div>

        {/* Hero content */}
        <motion.div
          className="relative z-20 flex flex-col justify-end h-full pb-10 sm:pb-20 px-5 sm:px-10 max-w-5xl mx-auto w-full"
          style={{ opacity: heroOpacity }}
        >
          <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="max-w-3xl">
            <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-3 sm:mb-5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-3 py-1.5 rounded-lg border backdrop-blur-sm font-body text-ember-400 border-ember-500/25 bg-ember-500/8">
                <Play className="w-2.5 h-2.5 fill-ember-400" strokeWidth={0} />
                {t('videoStoryPage.successBadge')}
              </span>
              {catLabel && (
                <span className={`text-[11px] font-medium px-3 py-1.5 rounded-lg border backdrop-blur-sm font-body ${catColor.text} ${catColor.border} ${catColor.bg}`}>
                  {catLabel}
                </span>
              )}
            </motion.div>

            <motion.h1
              variants={fadeInUp}
              className="font-heading font-bold text-white mb-3 sm:mb-5"
              style={{ fontSize: 'clamp(1.6rem, 5.5vw, 4rem)', lineHeight: 1.1, letterSpacing: '-0.025em' }}
            >
              {story.title}
            </motion.h1>

            {story.excerpt && (
              <motion.p variants={fadeInUp} className="hidden xs:block text-white/50 font-body leading-relaxed max-w-lg mb-6 sm:mb-8 line-clamp-2 sm:line-clamp-none" style={{ fontSize: 'clamp(0.9rem, 2vw, 1.05rem)' }}>
                {story.excerpt}
              </motion.p>
            )}

            <motion.div variants={fadeInUp} className="flex items-center gap-3 sm:gap-5 text-xs text-white/28 font-body flex-wrap">
              {story.video_duration_seconds && (
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />{formatDuration(story.video_duration_seconds)}
                </span>
              )}
              <span className="w-px h-3 bg-white/12" />
              <span>{t('videoStoryPage.anonymousShared')}</span>
              <span className="hidden sm:inline w-px h-3 bg-white/12" />
              <span className="hidden sm:inline">{t('videoStoryPage.hiddenBattles')}</span>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Scroll cue */}
        <motion.div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }}>
          <span className="text-[10px] font-body tracking-[0.3em] uppercase text-white/18">{t('videoStoryPage.scroll')}</span>
          <motion.div className="w-px h-8 bg-gradient-to-b from-white/18 to-transparent" animate={{ scaleY: [0.4, 1, 0.4], opacity: [0.3, 0.6, 0.3] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} />
        </motion.div>

        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#080a0e] to-transparent pointer-events-none z-10" />
      </section>

      {/* ════════════════════════════════════════════════════════════════
          BODY
          ════════════════════════════════════════════════════════════════ */}
      <div className="relative bg-[#080a0e]">
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 50% 30%, rgba(249,115,22,0.03) 0%, transparent 60%)' }} />

        {/* Intro text */}
        {story.video_intro && (
          <section className="relative py-16 sm:py-20">
            <div className="max-w-[640px] mx-auto px-5 sm:px-8">
              <motion.div
                initial={{ opacity: 0, y: 28, filter: 'blur(6px)' }}
                whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                viewport={viewportOnce}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="h-px w-8 bg-gradient-to-r from-ember-500/40 to-transparent" />
                  <span className="text-xs font-medium tracking-[0.22em] uppercase text-ember-400/45 font-body">{t('videoStoryPage.introLabel')}</span>
                </div>
                <p className="font-body text-white/60 leading-[1.9]" style={{ fontSize: 'clamp(0.95rem, 2vw, 1.05rem)' }}>
                  {story.video_intro}
                </p>
              </motion.div>
            </div>
          </section>
        )}

        <div className="max-w-xs mx-auto h-px bg-gradient-to-r from-transparent via-white/6 to-transparent mb-10" />

        {/* HTML5 Video player */}
        {videoSrc ? (
          <section className="relative py-8 sm:py-12 overflow-hidden">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportOnce}
              className="max-w-4xl mx-auto px-5 sm:px-8 mb-8"
            >
              <div className="flex items-center gap-3">
                <div className="h-px w-8 bg-ember-500/35" />
                <span className="text-xs font-medium tracking-[0.22em] uppercase text-ember-400/45 font-body">{t('videoStoryPage.testimonyLabel')}</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportOnce}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
              className="max-w-4xl mx-auto px-5 sm:px-8 relative"
            >
              {/* Atmospheric glow behind player */}
              <div
                className="absolute -inset-8 pointer-events-none"
                style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(249,115,22,0.07) 0%, transparent 65%)', filter: 'blur(20px)' }}
              />
              <div className="relative z-10">
                <CinematicVideoPlayer
                  videoUrl={videoSrc}
                  title={story.title}
                  posterImage={story.cover_image}
                />
              </div>
            </motion.div>

            {story.video_duration_seconds && (
              <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={viewportOnce} transition={{ delay: 0.3 }}
                className="max-w-4xl mx-auto px-5 sm:px-8 mt-5 flex items-center gap-2 text-xs text-white/22 font-body"
              >
                <Clock className="w-3 h-3" />
                {formatDuration(story.video_duration_seconds)} · {t('videoStoryPage.metadataFooter')}
              </motion.div>
            )}
          </section>
        ) : (
          /* Graceful no-video state */
          <section className="py-16 max-w-4xl mx-auto px-5 sm:px-8">
            <div
              className="rounded-2xl border border-white/6 flex flex-col items-center justify-center py-16 text-center"
              style={{ background: 'linear-gradient(160deg, rgba(10,8,6,0.98) 0%, rgba(8,6,4,1) 100%)' }}
            >
              <div className="w-14 h-14 rounded-2xl bg-ember-500/8 border border-ember-500/12 flex items-center justify-center mb-4">
                <Play className="w-6 h-6 text-ember-400/40 fill-ember-400/40" strokeWidth={0} />
              </div>
              <p className="text-white/25 font-body text-sm">{t('videoStoryPage.emptyVideo')}</p>
            </div>
          </section>
        )}

        {/* Reflection text */}
        {story.video_reflection && <ReflectionBlock content={story.video_reflection} />}

        {/* Optional quote sections */}
        {(story.story_sections ?? []).length > 0 && (
          <div className="py-4">
            {story.story_sections!.map(section => {
              if (section.section_type !== 'quote') return null;
              return (
                <div key={section.id} className="max-w-[640px] mx-auto px-5 sm:px-8 py-10">
                  <motion.blockquote initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={viewportOnce} transition={{ duration: 0.8 }} className="relative">
                    <div className="absolute left-0 top-0 bottom-0 w-[2px] rounded-full bg-gradient-to-b from-ember-500/50 to-transparent" />
                    <p className="pl-6 font-heading font-semibold text-white/70 italic leading-snug" style={{ fontSize: 'clamp(1rem, 2.5vw, 1.25rem)' }}>
                      &ldquo;{section.content}&rdquo;
                    </p>
                  </motion.blockquote>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="max-w-4xl mx-auto px-5 sm:px-8 pb-8">
        <SupportTrigger
          variant="card"
          label={t('videoStoryPage.supportLabel')}
          message={t('videoStoryPage.supportMessage')}
        />
      </div>

      <SupportCTA />
    </div>
  );
}
