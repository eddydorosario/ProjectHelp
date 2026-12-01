'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import Link from 'next/link';
import type { Story } from '@/lib/types';
import { CATEGORY_LABELS, CATEGORY_COLORS } from '@/lib/stories-data';
import { CATEGORY_LABELS_EN } from '@/lib/i18n/localize-content';
import { ArrowLeft, Clock } from 'lucide-react';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { localePath } from '@/lib/i18n/config';
import CinematicReveal from './CinematicReveal';
import type { RevealPreset } from './CinematicReveal';

interface StoryHeroProps {
  story: Story;
  revealProgress: number; // 0–1
}

export default function StoryHero({ story, revealProgress }: StoryHeroProps) {
  const { t, locale } = usePublicLocale();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });

  const yParallax   = useTransform(scrollYProgress, [0, 1], ['0%', '20%']);
  const textY       = useTransform(scrollYProgress, [0, 0.6], ['0%', '8%']);
  const textOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);

  const catLabel = story.category
    ? (locale === 'en' ? CATEGORY_LABELS_EN[story.category] ?? story.category : CATEGORY_LABELS[story.category] ?? story.category)
    : story.emotional_tag;
  const catColor = story.category ? CATEGORY_COLORS[story.category] : CATEGORY_COLORS['loneliness'];
  const preset   = (story.reveal_preset as RevealPreset | null) ?? 'anonymous';

  // Focal-point: admin-overridable, with sensible defaults per viewport.
  // Desktop: slightly below top-centre keeps face in frame on landscape crops.
  // Mobile: "center top" anchors the head/eyes even when the hero is tall & narrow.
  const desktopFocal = story.cover_focal_desktop ?? 'center 22%';
  const mobileFocal  = story.cover_focal_mobile  ?? 'center top';

  return (
    <section
      ref={ref}
      className="relative flex flex-col overflow-hidden"
      style={{ height: 'clamp(580px, 88svh, 100dvh)' }}
    >
      {/* ── Back nav ─────────────────────────────────── */}
      <div className="absolute top-0 left-0 right-0 z-30 pt-20 sm:pt-24 pb-4 px-5 sm:px-10">
        <Link
          href={localePath('/verborgen-gevechten', locale)}
          className="inline-flex items-center gap-2 text-white/45 hover:text-white/90 text-sm font-body transition-colors duration-200 group"
        >
          <motion.span
            className="inline-flex"
            whileHover={{ x: -3 }}
            transition={{ duration: 0.2 }}
          >
            <ArrowLeft className="w-4 h-4" />
          </motion.span>
          {t('storyHero.backLabel')}
        </Link>
      </div>

      {/* ── Parallax image layer ── */}
      <motion.div className="absolute inset-0" style={{ y: yParallax }}>
        {story.cover_image ? (
          <>
            {/*
             * Mobile image — anchored to top so face/head stay in frame.
             * Hidden on sm+ breakpoint.
             */}
            <div className="absolute inset-0 sm:hidden">
              <CinematicReveal
                src={story.cover_image}
                alt={story.title}
                preset={preset}
                scrollProgress={revealProgress}
                priority
                sizes="100vw"
                objectPosition={mobileFocal}
              />
            </div>
            {/*
             * Desktop image — uses the desktop focal point.
             * Hidden below sm breakpoint.
             */}
            <div className="absolute inset-0 hidden sm:block">
              <CinematicReveal
                src={story.cover_image}
                alt={story.title}
                preset={preset}
                scrollProgress={revealProgress}
                priority
                sizes="100vw"
                objectPosition={desktopFocal}
              />
            </div>
          </>
        ) : (
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(160deg, #04060a 0%, #06091a 50%, #080a0e 100%)' }}
          />
        )}

        {/*
         * Gradient system — three layers ensure text legibility without
         * obliterating the image:
         * 1. Bottom fade: strong on mobile (taller), moderate on desktop.
         * 2. Left edge fade on desktop: gives text area a dark anchor.
         * 3. Top vignette so the navbar blends naturally.
         */}
        {/* Bottom fade */}
        <div
          className="absolute bottom-0 left-0 right-0 pointer-events-none z-10"
          style={{
            height: 'clamp(220px, 55%, 420px)',
            background: 'linear-gradient(to top, #080a0e 0%, rgba(8,10,14,0.85) 35%, rgba(8,10,14,0.45) 65%, transparent 100%)',
          }}
        />
        {/* Left text-area dark band — desktop only */}
        <div
          className="absolute inset-y-0 left-0 pointer-events-none z-10 hidden md:block"
          style={{
            width: '62%',
            background: 'linear-gradient(to right, rgba(8,10,14,0.30) 0%, rgba(8,10,14,0.10) 60%, transparent 100%)',
          }}
        />
        {/* Top vignette */}
        <div
          className="absolute top-0 left-0 right-0 h-36 pointer-events-none z-10"
          style={{ background: 'linear-gradient(to bottom, rgba(8,10,14,0.65) 0%, transparent 100%)' }}
        />
      </motion.div>

      {/* ── Hero content ── */}
      <motion.div
        className="relative z-20 flex flex-col justify-end h-full px-5 sm:px-10 pb-14 sm:pb-20 lg:pb-24"
        style={{ opacity: textOpacity, y: textY }}
      >
        {/*
         * Content is constrained to a max-width narrower than full-page
         * so the text block never bleeds into the right half of a wide
         * desktop image where faces typically appear.
         */}
        <div className="max-w-xl lg:max-w-2xl w-full">

          {/* Category badge */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.45, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
            className="mb-4 sm:mb-5"
          >
            <span className={`inline-flex items-center text-xs font-medium px-3 py-1.5 rounded-lg border backdrop-blur-sm font-body ${catColor.text} ${catColor.border} ${catColor.bg}`}>
              {catLabel}
            </span>
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 24, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1.1, delay: 0.55, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
            className="font-heading font-bold text-white mb-4 sm:mb-5"
            style={{
              fontSize: 'clamp(1.65rem, 4.5vw, 3.25rem)',
              lineHeight: 1.1,
              letterSpacing: '-0.025em',
              textShadow: '0 2px 24px rgba(0,0,0,0.6), 0 1px 4px rgba(0,0,0,0.4)',
            }}
          >
            {story.title}
          </motion.h1>

          {/* Excerpt */}
          {story.excerpt && (
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.75, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
              className="text-white/55 font-body text-sm sm:text-base leading-relaxed mb-6 sm:mb-7 line-clamp-2 sm:line-clamp-3"
              style={{ textShadow: '0 1px 8px rgba(0,0,0,0.5)' }}
            >
              {story.excerpt}
            </motion.p>
          )}

          {/* Metadata row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1.0 }}
            className="flex items-center gap-3 sm:gap-5 text-xs text-white/35 font-body flex-wrap"
          >
            {story.read_time_minutes && (
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {story.read_time_minutes} {t('storyHero.minRead')}
              </span>
            )}
            {story.read_time_minutes && (
              <span className="w-px h-3 bg-white/15" />
            )}
            <span>{t('storyHero.anonymousShared')}</span>
            <span className="hidden sm:inline w-px h-3 bg-white/15" />
            <span className="hidden sm:inline">{t('storyHero.hiddenBattles')}</span>
          </motion.div>
        </div>
      </motion.div>

      {/* ── Scroll-progress bar ── */}
      <div className="absolute bottom-0 left-0 right-0 z-30 h-[2px] bg-white/4">
        <div
          className="h-full origin-left transition-all duration-200 ease-out"
          style={{
            width: `${revealProgress * 100}%`,
            background: 'linear-gradient(90deg, rgba(59,130,246,0.8) 0%, rgba(249,115,22,0.9) 100%)',
          }}
        />
      </div>

      {/* ── Scroll cue ── */}
      <motion.div
        className="absolute bottom-8 sm:bottom-10 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: revealProgress > 0.05 ? 0 : 1 }}
        transition={{ duration: 0.6 }}
      >
        <span className="text-[10px] font-body tracking-[0.3em] uppercase text-white/20">{t('storyHero.scroll')}</span>
        <motion.div
          className="w-px h-8 bg-gradient-to-b from-white/20 to-transparent"
          animate={{ scaleY: [0.4, 1, 0.4], opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.div>
    </section>
  );
}
