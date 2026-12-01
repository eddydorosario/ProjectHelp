'use client';

import { useRef } from 'react';
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import type { Story } from '@/lib/types';
import { CATEGORY_LABELS, CATEGORY_COLORS } from '@/lib/stories-data';
import { CATEGORY_LABELS_EN } from '@/lib/i18n/localize-content';
import { Clock, ArrowRight, Play } from 'lucide-react';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { localePath } from '@/lib/i18n/config';

interface StoryCardProps {
  story: Story;
  featured?: boolean;
  index?: number;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s > 0 ? `${m}:${String(s).padStart(2, '0')}` : `${m} min`;
}

// ─── 3D tilt wrapper for regular cards ──────────────────────────────────────
function TiltCard({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [4, -4]), { stiffness: 200, damping: 30 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-5, 5]), { stiffness: 200, damping: 30 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const handleMouseLeave = () => { x.set(0); y.set(0); };

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ rotateX, rotateY, transformStyle: 'preserve-3d', perspective: 1000 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </motion.div>
  );
}

export default function StoryCard({ story, featured = false, index = 0 }: StoryCardProps) {
  const { t, locale } = usePublicLocale();
  const isVideo   = story.format === 'video';
  const catLabel  = story.category
    ? (locale === 'en' ? CATEGORY_LABELS_EN[story.category] ?? story.category : CATEGORY_LABELS[story.category] ?? story.category)
    : (story.emotional_tag ?? '');
  const catColor  = story.category ? CATEGORY_COLORS[story.category] : CATEGORY_COLORS['loneliness'];
  const quoteLine = story.story_sections?.find((s) => s.section_type === 'quote')?.content;

  if (featured) return <FeaturedCard story={story} isVideo={isVideo} catLabel={catLabel} catColor={catColor} quoteLine={quoteLine} t={t} locale={locale} />;
  if (isVideo)  return <VideoCard    story={story} index={index} catLabel={catLabel} catColor={catColor} t={t} locale={locale} />;
  return             <WrittenCard   story={story} index={index} catLabel={catLabel} catColor={catColor} quoteLine={quoteLine} t={t} locale={locale} />;
}

// ════════════════════════════════════════════════════════════════════════════
// FEATURED CARD (works for both written and video)
// ════════════════════════════════════════════════════════════════════════════
function FeaturedCard({
  story, isVideo, catLabel, catColor, quoteLine, t, locale,
}: {
  story: Story;
  isVideo: boolean;
  catLabel: string;
  catColor: { text: string; border: string; bg: string };
  quoteLine?: string;
  t: (key: string) => string;
  locale: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 48 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
    >
      <Link href={localePath(`/verborgen-gevechten/${story.slug}`, locale)} className="group block">
        <div className="relative rounded-3xl overflow-hidden border border-white/8 hover:border-white/15 transition-all duration-700 hover:shadow-[0_8px_80px_rgba(249,115,22,0.12),0_0_0_1px_rgba(249,115,22,0.05)]">

          {/* On mobile use a taller aspect so more of the portrait fits */}
          <div className="relative aspect-[16/9] sm:aspect-[21/9] md:aspect-[3/1] overflow-hidden">
            {story.cover_image && (
              <>
                <Image
                  src={story.cover_image}
                  alt={story.title}
                  fill
                  sizes="100vw"
                  className="object-cover object-[center_20%] opacity-40 group-hover:opacity-55 group-hover:scale-[1.04] transition-all duration-1000 ease-out"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#080a0e] via-[#080a0e]/75 to-[#080a0e]/10" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080a0e] via-transparent to-[#080a0e]/30" />
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                  style={{ background: 'radial-gradient(ellipse at 70% 50%, rgba(249,115,22,0.18) 0%, transparent 60%)' }}
                />
              </>
            )}

            <div className="absolute top-5 left-5 right-5 flex items-start justify-between">
              <div className="flex items-center gap-2">
                <span className={`text-xs font-medium px-3 py-1.5 rounded-lg border backdrop-blur-sm font-body ${catColor.text} ${catColor.border} ${catColor.bg}`}>
                  {catLabel}
                </span>
                {isVideo && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border backdrop-blur-sm font-body text-ember-400 border-ember-500/25 bg-ember-500/8">
                    <Play className="w-2.5 h-2.5 fill-ember-400" strokeWidth={0} />
                    {t('storyCard.videoBadge')}
                  </span>
                )}
              </div>
              <span className="text-xs font-medium px-3 py-1.5 rounded-lg bg-black/40 border border-white/10 text-white/50 font-body backdrop-blur-sm">
                {t('storyCard.featuredBadge')}
              </span>
            </div>

            {isVideo && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <motion.div
                  className="relative w-16 h-16 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500"
                  style={{
                    background: 'rgba(249,115,22,0.15)',
                    border: '1px solid rgba(249,115,22,0.35)',
                    backdropFilter: 'blur(12px)',
                  }}
                >
                  <Play className="w-7 h-7 text-ember-400 fill-ember-400 translate-x-0.5" strokeWidth={0} />
                </motion.div>
              </div>
            )}

            {quoteLine && !isVideo && (
              <div className="absolute bottom-5 left-5 right-5 sm:right-[40%]">
                <p className="font-heading font-medium text-white/45 text-sm italic leading-snug line-clamp-2 group-hover:text-white/60 transition-colors duration-500">
                  &ldquo;{quoteLine}&rdquo;
                </p>
              </div>
            )}
          </div>

          <div className="px-7 sm:px-10 py-8 sm:py-10 bg-[#080a0e]">
            <h2
              className="font-heading font-bold text-white leading-tight mb-4 group-hover:text-ember-50 transition-colors duration-500"
              style={{ fontSize: 'clamp(1.4rem, 3vw, 2.1rem)', letterSpacing: '-0.02em' }}
            >
              {story.title}
            </h2>
            <p className="text-white/45 font-body text-sm sm:text-base leading-relaxed mb-7 max-w-2xl">
              {story.excerpt}
            </p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-5 text-xs text-white/25 font-body">
                {isVideo && story.video_duration_seconds ? (
                  <span className="flex items-center gap-1.5">
                    <Play className="w-3 h-3" />
                    {formatDuration(story.video_duration_seconds)}
                  </span>
                ) : story.read_time_minutes ? (
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {story.read_time_minutes} min
                  </span>
                ) : null}
                <span>{t('storyCard.anonymousShared')}</span>
              </div>
              <div className="flex items-center gap-2 text-sm font-semibold text-ember-400 group-hover:text-ember-300 transition-all duration-300">
                <span>{isVideo ? t('storyCard.watchSuccess') : t('storyCard.readStory')}</span>
                <motion.span animate={{ x: 0 }} whileHover={{ x: 4 }}>
                  <ArrowRight className="w-4 h-4" />
                </motion.span>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// VIDEO CARD — cinematic, visually distinct from written cards
// ════════════════════════════════════════════════════════════════════════════
function VideoCard({
  story, index, catLabel, catColor, t, locale,
}: {
  story: Story;
  index: number;
  catLabel: string;
  catColor: { text: string; border: string; bg: string };
  t: (key: string) => string;
  locale: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.8, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
      className="h-full"
    >
      <Link href={localePath(`/verborgen-gevechten/${story.slug}`, locale)} className="group block h-full">
        <div
          className="relative rounded-2xl overflow-hidden h-full flex flex-col transition-all duration-500"
          style={{
            background: 'linear-gradient(160deg, rgba(18,12,8,0.98) 0%, rgba(10,8,6,1) 100%)',
            border: '1px solid rgba(249,115,22,0.14)',
            boxShadow: '0 0 0 0 rgba(249,115,22,0)',
          }}
        >
          {/* Breathing ember border glow — always on for video cards */}
          <motion.div
            className="absolute inset-0 rounded-2xl pointer-events-none"
            animate={{
              boxShadow: [
                '0 0 0 1px rgba(249,115,22,0.10), 0 0 20px rgba(249,115,22,0.04)',
                '0 0 0 1px rgba(249,115,22,0.22), 0 0 35px rgba(249,115,22,0.10)',
                '0 0 0 1px rgba(249,115,22,0.10), 0 0 20px rgba(249,115,22,0.04)',
              ],
            }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* Image section — cinematic 16:9 crop */}
          <div className="relative overflow-hidden flex-shrink-0" style={{ paddingBottom: '56.25%' }}>
            {story.cover_image && (
              <>
                <Image
                  src={story.cover_image}
                  alt={story.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover object-[center_15%] opacity-45 group-hover:opacity-65 group-hover:scale-[1.04] transition-all duration-700 ease-out"
                  loading="lazy"
                />
                {/* Cinematic directional overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0806] via-[#0a0806]/40 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0a0806]/50 via-transparent to-[#0a0806]/20" />
                {/* Vignette */}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,transparent_40%,rgba(8,6,4,0.55)_100%)]" />
                {/* Hover ember bleed */}
                <motion.div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-600"
                  style={{ background: 'radial-gradient(ellipse at 50% 80%, rgba(249,115,22,0.25) 0%, transparent 65%)' }}
                />
              </>
            )}

            {/* Letterbox bars — cinematic feel */}
            <div className="absolute top-0 left-0 right-0 h-[5%] bg-black/60 pointer-events-none" />
            <div className="absolute bottom-0 left-0 right-0 h-[5%] bg-black/60 pointer-events-none" />

            {/* Centre play button — always visible, not just on hover */}
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <motion.div
                className="relative flex items-center justify-center"
                whileHover={{ scale: 1.12 }}
                transition={{ duration: 0.25 }}
              >
                {/* Outer breathing ring */}
                <motion.div
                  className="absolute rounded-full"
                  animate={{ scale: [1, 1.5, 1], opacity: [0.35, 0, 0.35] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                  style={{
                    width: 72,
                    height: 72,
                    border: '1px solid rgba(249,115,22,0.30)',
                  }}
                />
                {/* Inner ring */}
                <div
                  className="absolute rounded-full"
                  style={{
                    width: 56,
                    height: 56,
                    border: '1px solid rgba(249,115,22,0.20)',
                  }}
                />
                {/* Core */}
                <div
                  className="relative w-12 h-12 rounded-full flex items-center justify-center"
                  style={{
                    background: 'radial-gradient(circle at 40% 38%, rgba(249,115,22,0.30) 0%, rgba(249,115,22,0.10) 100%)',
                    border: '1px solid rgba(249,115,22,0.35)',
                    backdropFilter: 'blur(10px)',
                    boxShadow: '0 4px 20px rgba(249,115,22,0.20)',
                  }}
                >
                  <Play
                    className="w-5 h-5 text-ember-300 fill-ember-300 translate-x-0.5"
                    strokeWidth={0}
                  />
                </div>
              </motion.div>
            </div>

            {/* Top-left badges */}
            <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5">
              <span className={`text-[10px] font-medium px-2.5 py-1 rounded-lg border backdrop-blur-sm font-body ${catColor.text} ${catColor.border} ${catColor.bg}`}>
                {catLabel}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1 rounded-lg border backdrop-blur-sm font-body text-ember-300 border-ember-500/30 bg-ember-500/12">
                <Play className="w-2 h-2 fill-ember-300" strokeWidth={0} />
                {t('storyCard.videoBadgeCaps')}
              </span>
            </div>

            {/* Duration badge — bottom right */}
            {story.video_duration_seconds && (
              <div className="absolute bottom-[7%] right-3 z-10">
                <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-black/70 text-white/60 font-body backdrop-blur-sm tabular-nums border border-white/8">
                  {formatDuration(story.video_duration_seconds)}
                </span>
              </div>
            )}
          </div>

          {/* Text body */}
          <div className="flex flex-col flex-1 p-5 sm:p-6">
            {/* "Video getuigenis" label */}
            <div className="flex items-center gap-2 mb-3">
              <div className="h-px flex-1 bg-gradient-to-r from-ember-500/20 to-transparent" />
              <span className="text-[10px] font-medium tracking-[0.18em] uppercase text-ember-400/50 font-body whitespace-nowrap">
                {t('storyCard.successLabel')}
              </span>
            </div>

            <h3
              className="font-heading font-bold text-white leading-snug mb-3 group-hover:text-ember-100 transition-colors duration-300"
              style={{ fontSize: 'clamp(1rem, 2.5vw, 1.15rem)' }}
            >
              {story.title}
            </h3>

            {/* Intro preview or excerpt */}
            {(story.video_intro || story.excerpt) && (
              <p className="font-body text-white/38 text-xs leading-relaxed mb-3 line-clamp-2">
                {story.video_intro ?? story.excerpt}
              </p>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between mt-auto pt-4 border-t border-ember-500/10">
              <div className="text-[11px] text-white/22 font-body">
                {t('storyCard.anonymousShared')}
              </div>
              <span className="flex items-center gap-1 text-[11px] font-semibold text-ember-400/70 group-hover:text-ember-300 transition-colors duration-300">
                {t('storyCard.watch')}
                <ArrowRight className="w-3 h-3" />
              </span>
            </div>
          </div>

          {/* Hover: full ember border glow */}
          <div
            className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-400 pointer-events-none"
            style={{ boxShadow: '0 0 0 1px rgba(249,115,22,0.25) inset, 0 12px 50px rgba(249,115,22,0.12)' }}
          />
        </div>
      </Link>
    </motion.div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// WRITTEN CARD — unchanged from original design
// ════════════════════════════════════════════════════════════════════════════
function WrittenCard({
  story, index, catLabel, catColor, quoteLine, t, locale,
}: {
  story: Story;
  index: number;
  catLabel: string;
  catColor: { text: string; border: string; bg: string };
  quoteLine?: string;
  t: (key: string) => string;
  locale: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.75, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
      className="h-full"
    >
      <TiltCard className="h-full">
        <Link href={localePath(`/verborgen-gevechten/${story.slug}`, locale)} className="group block h-full">
          <div
            className="relative rounded-2xl overflow-hidden border border-white/6 group-hover:border-white/12 h-full flex flex-col transition-all duration-500"
            style={{ background: 'linear-gradient(160deg, rgba(13,16,23,0.95) 0%, rgba(8,10,14,1) 100%)' }}
          >
            {/* Image — taller on mobile for better portrait framing */}
            <div className="relative h-48 sm:h-52 lg:h-56 overflow-hidden flex-shrink-0">
              {story.cover_image && (
                <>
                  <Image
                    src={story.cover_image}
                    alt={story.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover object-[center_15%] opacity-40 group-hover:opacity-55 group-hover:scale-[1.04] transition-all duration-700 ease-out"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080a0e] via-[#080a0e]/50 to-[#080a0e]/10" />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#080a0e]/30 via-transparent to-[#080a0e]/15" />
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,transparent_30%,rgba(8,10,14,0.5)_100%)]" />
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-600"
                    style={{ background: 'radial-gradient(ellipse at 65% 90%, rgba(249,115,22,0.22) 0%, transparent 65%)' }}
                  />
                </>
              )}
              <div className="absolute top-3.5 left-3.5 z-10">
                <span className={`text-[11px] font-medium px-2.5 py-1 rounded-lg border backdrop-blur-sm font-body ${catColor.text} ${catColor.border} ${catColor.bg}`}>
                  {catLabel}
                </span>
              </div>
            </div>

            {/* Text body */}
            <div className="flex flex-col flex-1 p-5 sm:p-6">
              <h3
                className="font-heading font-bold text-white leading-snug mb-3 group-hover:text-ember-100 transition-colors duration-300"
                style={{ fontSize: 'clamp(1rem, 2.5vw, 1.15rem)' }}
              >
                {story.title}
              </h3>

              {quoteLine && (
                <p className="font-body text-white/35 text-xs leading-relaxed mb-3 italic group-hover:text-white/50 transition-colors duration-400 line-clamp-2">
                  &ldquo;{quoteLine}&rdquo;
                </p>
              )}

              {story.excerpt && !quoteLine && (
                <p className="text-white/40 font-body text-xs leading-relaxed mb-3 line-clamp-2">
                  {story.excerpt}
                </p>
              )}

              <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
                <div className="flex items-center gap-3 text-[11px] text-white/25 font-body">
                  {story.read_time_minutes && (
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {story.read_time_minutes} min
                    </span>
                  )}
                </div>
                <span className="flex items-center gap-1 text-[11px] font-medium text-ember-500/60 group-hover:text-ember-400 transition-colors duration-300">
                  {t('storyCard.readStory')}
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>

            <div
              className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
              style={{ boxShadow: '0 0 0 1px rgba(249,115,22,0.12) inset, 0 8px 40px rgba(249,115,22,0.08)' }}
            />
          </div>
        </Link>
      </TiltCard>
    </motion.div>
  );
}
