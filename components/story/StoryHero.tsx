'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import Link from 'next/link';
import type { Story } from '@/lib/types';
import { CATEGORY_LABELS, CATEGORY_COLORS } from '@/lib/stories-data';
import { ArrowLeft, Clock } from 'lucide-react';
import CinematicReveal from './CinematicReveal';
import type { RevealPreset } from './CinematicReveal';

interface StoryHeroProps {
  story: Story;
  revealProgress: number; // 0–1
}

export default function StoryHero({ story, revealProgress }: StoryHeroProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });

  const yParallax   = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const textY       = useTransform(scrollYProgress, [0, 0.6], ['0%', '10%']);
  const textOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);

  const catLabel = story.category ? CATEGORY_LABELS[story.category] : story.emotional_tag;
  const catColor = story.category ? CATEGORY_COLORS[story.category] : CATEGORY_COLORS['loneliness'];
  const preset   = (story.reveal_preset as RevealPreset | null) ?? 'anonymous';

  return (
    <section
      ref={ref}
      /*
       * Mobile: 82svh keeps the hero compact so title lands in view without
       * scrolling. Desktop: full viewport height for the cinematic feel.
       * min-h ensures a usable floor on very small screens.
       */
      className="relative flex flex-col overflow-hidden"
      style={{ height: 'clamp(520px, 82svh, 100dvh)' }}
    >
      {/* ── Back nav ─────────────────────────────────── */}
      <div className="absolute top-0 left-0 right-0 z-30 pt-20 sm:pt-24 pb-4 px-5 sm:px-10">
        <Link
          href="/verborgen-gevechten"
          className="inline-flex items-center gap-2 text-white/45 hover:text-white/90 text-sm font-body transition-colors duration-200 group"
        >
          <motion.span
            className="inline-flex"
            whileHover={{ x: -3 }}
            transition={{ duration: 0.2 }}
          >
            <ArrowLeft className="w-4 h-4" />
          </motion.span>
          Hidden Battles
        </Link>
      </div>

      {/* ── Parallax image layer with CinematicReveal ── */}
      <motion.div className="absolute inset-0" style={{ y: yParallax }}>
        {story.cover_image ? (
          <CinematicReveal
            src={story.cover_image}
            alt={story.title}
            preset={preset}
            scrollProgress={revealProgress}
            priority
            sizes="100vw"
            /*
             * Portrait photos: anchor top-third on mobile so faces stay
             * in frame. CSS overrides this to `center` on sm+ via the
             * responsive class on the Image inside CinematicReveal.
             */
            objectPosition="center 20%"
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(160deg, #04060a 0%, #06091a 50%, #080a0e 100%)' }}
          />
        )}

        {/* Stronger bottom fade on mobile to ensure text legibility */}
        <div className="absolute bottom-0 left-0 right-0 h-56 sm:h-48 bg-gradient-to-t from-[#080a0e] via-[#080a0e]/80 to-transparent pointer-events-none z-10" />
        {/* Subtle top fade so navbar blends in */}
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[#080a0e]/60 to-transparent pointer-events-none z-10" />
      </motion.div>

      {/* ── Hero content ─────────────────────────────── */}
      <motion.div
        className="relative z-20 flex flex-col justify-end h-full pb-10 sm:pb-20 px-5 sm:px-10 max-w-5xl mx-auto w-full"
        style={{ opacity: textOpacity, y: textY }}
      >
        {/* Category tag */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
          className="mb-3 sm:mb-5"
        >
          <span className={`inline-flex items-center text-xs font-medium px-3 py-1.5 rounded-lg border backdrop-blur-sm font-body ${catColor.text} ${catColor.border} ${catColor.bg}`}>
            {catLabel}
          </span>
        </motion.div>

        {/* Title — smaller clamp floor on mobile to prevent wrapping off-screen */}
        <motion.h1
          initial={{ opacity: 0, y: 30, filter: 'blur(12px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 1.2, delay: 0.6, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
          className="font-heading font-bold text-white mb-3 sm:mb-5 drop-shadow-lg"
          style={{ fontSize: 'clamp(1.6rem, 5.5vw, 4rem)', lineHeight: 1.1, letterSpacing: '-0.02em' }}
        >
          {story.title}
        </motion.h1>

        {/* Excerpt — hidden on very small screens to avoid overflow */}
        {story.excerpt && (
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.85, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
            className="hidden xs:block text-white/55 font-body text-sm sm:text-base max-w-lg leading-relaxed mb-6 sm:mb-8 line-clamp-2 sm:line-clamp-none"
          >
            {story.excerpt}
          </motion.p>
        )}

        {/* Meta row */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.1 }}
          className="flex items-center gap-3 sm:gap-5 text-xs text-white/30 font-body flex-wrap"
        >
          {story.read_time_minutes && (
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {story.read_time_minutes} min lezen
            </span>
          )}
          <span className="w-px h-3 bg-white/15" />
          <span>Anoniem gedeeld</span>
          <span className="hidden sm:inline w-px h-3 bg-white/15" />
          <span className="hidden sm:inline">Hidden Battles</span>
        </motion.div>
      </motion.div>

      {/* ── Scroll-progress reveal bar ─── */}
      <div className="absolute bottom-0 left-0 right-0 z-30 h-[2px] bg-white/4">
        <div
          className="h-full origin-left transition-all duration-200 ease-out"
          style={{
            width: `${revealProgress * 100}%`,
            background: `linear-gradient(90deg, rgba(59,130,246,0.8) 0%, rgba(249,115,22,0.9) 100%)`,
          }}
        />
      </div>

      {/* ── Scroll cue ─── */}
      <motion.div
        className="absolute bottom-8 sm:bottom-10 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: revealProgress > 0.05 ? 0 : 1 }}
        transition={{ duration: 0.6 }}
      >
        <span className="text-[10px] font-body tracking-[0.3em] uppercase text-white/20">Scroll</span>
        <motion.div
          className="w-px h-8 bg-gradient-to-b from-white/20 to-transparent"
          animate={{ scaleY: [0.4, 1, 0.4], opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.div>
    </section>
  );
}
