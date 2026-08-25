'use client';

import { useRef, useEffect } from 'react';
import { motion, useMotionValue, animate, useReducedMotion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import type { HelpWallPost } from '@/lib/types';
import { getCinematicImage } from './card-types';

export interface FloatingCardConfig {
  post: HelpWallPost;
  x: number;
  startY: number;
  endY: number;
  rotation: number;
  duration: number;
  drift: number;
  type: 'quote' | 'photo' | 'cinematic' | 'featured';
  width: number;
  instanceId: string;
}

const CARD_SURFACE = 'linear-gradient(160deg, #0e1118 0%, #0a0c13 100%)';
const CARD_BORDER = '1px solid rgba(255,255,255,0.06)';
const CARD_SHADOW = '0 8px 36px rgba(0,0,0,0.5), 0 1px 3px rgba(0,0,0,0.3)';
const FEATURED_SHADOW = '0 12px 48px rgba(0,0,0,0.55), 0 0 32px rgba(255,180,40,0.07)';

function vhToPx(): number {
  if (typeof window === 'undefined') return 9;
  return window.innerHeight / 100;
}

function InnerHighlight() {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 h-px"
      style={{ background: 'linear-gradient(to right, transparent 8%, rgba(255,255,255,0.06) 50%, transparent 92%)' }}
    />
  );
}

function CardFooter({ post, liked }: { post: HelpWallPost; liked: boolean }) {
  return (
    <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-t border-white/[0.04]">
      <p className="text-[10px] font-semibold text-white/45 font-body truncate">{post.author_name}</p>
      <span className="flex items-center gap-1 text-[10px] text-white/30 font-body">
        <Heart className={`w-2.5 h-2.5 ${liked ? 'fill-rose-400/80 text-rose-400/80' : 'text-white/20'}`} />
        {post.likes_count}
      </span>
    </div>
  );
}

function QuoteCard({ post, liked }: { post: HelpWallPost; liked: boolean }) {
  return (
    <>
      <div className="p-5">
        <blockquote className="text-white/80 text-sm font-body leading-[1.6] line-clamp-4">
          &ldquo;{post.message}&rdquo;
        </blockquote>
      </div>
      <CardFooter post={post} liked={liked} />
    </>
  );
}

function PhotoCard({ post, liked }: { post: HelpWallPost; liked: boolean }) {
  return (
    <>
      <div className="relative w-full aspect-[4/3] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={post.image_url!} alt="" className="w-full h-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e1118] via-transparent to-transparent" />
      </div>
      <div className="px-4 py-3">
        <blockquote className="text-white/75 text-xs font-body leading-[1.55] line-clamp-2">
          &ldquo;{post.message}&rdquo;
        </blockquote>
      </div>
      <CardFooter post={post} liked={liked} />
    </>
  );
}

function CinematicCard({ post, liked, index }: { post: HelpWallPost; liked: boolean; index: number }) {
  const bg = getCinematicImage(index);
  return (
    <>
      <div className="relative w-full aspect-[16/10] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={bg} alt="" className="w-full h-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e1118] via-[#0e1118]/40 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <blockquote className="text-white text-base font-body font-medium leading-[1.45] line-clamp-3 drop-shadow-lg">
            &ldquo;{post.message}&rdquo;
          </blockquote>
        </div>
      </div>
      <CardFooter post={post} liked={liked} />
    </>
  );
}

function FeaturedCard({ post, liked }: { post: HelpWallPost; liked: boolean }) {
  return (
    <>
      <div className="relative">
        <div className="flex items-center gap-1.5 px-4 pt-3.5 pb-1">
          <Sparkles className="w-3 h-3 text-help-400/70" />
          <span className="text-[9px] font-semibold tracking-widest uppercase text-help-400/60 font-body">Featured</span>
        </div>
        <div className="px-5 pb-4">
          <blockquote className="text-white/85 text-sm font-body leading-[1.6] line-clamp-4">
            &ldquo;{post.message}&rdquo;
          </blockquote>
        </div>
      </div>
      <CardFooter post={post} liked={liked} />
    </>
  );
}

export function HelpWallFloatingCard({
  config,
  liked,
  onLike,
  onOpen,
  isPaused,
  layoutId,
  index,
  onExitComplete,
  onProgress,
  staticMode = false,
}: {
  config: FloatingCardConfig;
  liked: boolean;
  onLike: () => void;
  onOpen: () => void;
  isPaused: boolean;
  layoutId: string;
  index: number;
  onExitComplete: () => void;
  onProgress?: (progress: number) => void;
  staticMode?: boolean;
}) {
  const { post, x, startY, endY, rotation, duration, drift, type, width, instanceId } = config;
  const prefersReducedMotion = useReducedMotion();

  const progress = useRef(0);
  const animRef = useRef<ReturnType<typeof animate> | null>(null);
  const floatAnimRef = useRef<ReturnType<typeof animate> | null>(null);
  const pausedAtRef = useRef<number | null>(null);
  const lastProgressReportRef = useRef(0);

  const yMotion = useMotionValue(0);
  const xMotion = useMotionValue(0);
  const yFloatMotion = useMotionValue(0);
  const opacityMotion = useMotionValue(0);
  const scaleMotion = useMotionValue(0.97);

  function computeY(p: number): number {
    return (startY + (endY - startY) * p) * vhToPx();
  }

  function updateVisuals(p: number) {
    progress.current = p;
    yMotion.set(computeY(p));
    xMotion.set(Math.sin(p * Math.PI) * drift);

    let opacity = 1;
    if (p < 0.06) {
      opacity = p / 0.06;
    } else if (p > 0.88) {
      opacity = (1 - p) / 0.12;
    }
    opacityMotion.set(Math.max(0, Math.min(1, opacity)));

    let scale = 1;
    if (p < 0.06) {
      scale = 0.97 + 0.03 * (p / 0.06);
    } else if (p > 0.88) {
      scale = 1 - 0.02 * ((p - 0.88) / 0.12);
    }
    scaleMotion.set(scale);

    // Report progress to parent for overlap spawning (throttled to 3% steps)
    if (onProgress && p - lastProgressReportRef.current > 0.03) {
      lastProgressReportRef.current = p;
      onProgress(p);
    }
  }

  // Static mode: card stays at its placed position with a tiny local float.
  // No travel animation, no exit — the canvas drift handles all movement.
  useEffect(() => {
    if (!staticMode) return;

    yMotion.set(computeY(0));
    opacityMotion.set(1);
    scaleMotion.set(1);

    if (prefersReducedMotion) return;

    // Tiny local float: gentle X oscillation (2–5px range) using drift value.
    const floatRange = Math.max(2, Math.abs(drift));
    const xDur = 8 + (instanceId.charCodeAt(0) % 6);
    floatAnimRef.current = animate(0, floatRange, {
      duration: xDur,
      ease: 'easeInOut',
      repeat: Infinity,
      repeatType: 'reverse',
      onUpdate: (v) => xMotion.set(Math.sin(v * 0.3) * drift),
    });

    // Tiny local Y float (3–8px), slightly different period so it doesn't sync.
    const yFloatRange = 3 + (instanceId.charCodeAt(instanceId.length - 1) % 5);
    const yDur = 10 + (instanceId.charCodeAt(1) % 7);
    const yFloatAnim = animate(0, yFloatRange, {
      duration: yDur,
      ease: 'easeInOut',
      repeat: Infinity,
      repeatType: 'reverse',
      onUpdate: (v) => yFloatMotion.set(Math.sin(v * 0.25) * yFloatRange),
    });

    return () => { floatAnimRef.current?.stop(); yFloatAnim.stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [staticMode, prefersReducedMotion, instanceId]);

  // Travel mode (original behavior): animate 0 → 1, fade in/out, exit.
  useEffect(() => {
    if (staticMode) return;

    updateVisuals(0);

    const controls = animate(0, 1, {
      duration: prefersReducedMotion ? duration * 1.5 : duration,
      ease: 'linear',
      onUpdate: (v) => updateVisuals(v),
      onComplete: () => onExitComplete(),
    });
    animRef.current = controls;

    return () => {
      controls.stop();
      animRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instanceId, duration, prefersReducedMotion, staticMode]);

  // Pause / resume for travel mode only (static mode has no travel to pause).
  useEffect(() => {
    if (staticMode) return;
    if (!animRef.current) return;

    if (isPaused) {
      pausedAtRef.current = progress.current;
      animRef.current.stop();
    } else if (pausedAtRef.current !== null) {
      const resumeFrom = pausedAtRef.current;
      pausedAtRef.current = null;

      const totalDuration = prefersReducedMotion ? duration * 1.5 : duration;
      const remaining = (1 - resumeFrom) * totalDuration;
      if (remaining > 0.1) {
        const controls = animate(resumeFrom, 1, {
          duration: remaining,
          ease: 'linear',
          onUpdate: (v) => updateVisuals(v),
          onComplete: () => onExitComplete(),
        });
        animRef.current = controls;
      } else {
        onExitComplete();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPaused, staticMode]);

  // Recalculate Y on viewport resize
  useEffect(() => {
    function onResize() {
      yMotion.set(computeY(progress.current));
    }
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startY, endY, yMotion]);

  return (
    <motion.div
      layoutId={layoutId}
      className="absolute cursor-pointer"
      style={{
        left: `${x}%`,
        top: staticMode ? `${startY}%` : 0,
        width,
        y: staticMode ? yFloatMotion : yMotion,
        x: xMotion,
        opacity: opacityMotion,
        scale: scaleMotion,
        rotate: rotation,
      }}
      onClick={onOpen}
      whileHover={isPaused ? undefined : { scale: 1.03 }}
    >
      <div
        className="relative rounded-2xl overflow-hidden transition-all duration-300 hover:border-white/[0.12]"
        style={{
          background: CARD_SURFACE,
          border: CARD_BORDER,
          boxShadow: type === 'featured' ? FEATURED_SHADOW : CARD_SHADOW,
        }}
      >
        <InnerHighlight />
        {type === 'quote' && <QuoteCard post={post} liked={liked} />}
        {type === 'photo' && <PhotoCard post={post} liked={liked} />}
        {type === 'cinematic' && <CinematicCard post={post} liked={liked} index={index} />}
        {type === 'featured' && <FeaturedCard post={post} liked={liked} />}
      </div>
    </motion.div>
  );
}
