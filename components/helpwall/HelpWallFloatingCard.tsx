'use client';

import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import type { HelpWallPost } from '@/lib/types';

export interface FloatingCardConfig {
  post: HelpWallPost;
  x: number;
  y: number;
  rotation: number;
  duration: number;
  delay: number;
  drift: number;
}

const SIZE_CLASS = 'w-[200px] sm:w-[240px] lg:w-[260px]';

export function HelpWallFloatingCard({
  config,
  liked,
  onLike,
  onOpen,
  isPaused,
  layoutId,
  reducedMotion,
}: {
  config: FloatingCardConfig;
  liked: boolean;
  onLike: () => void;
  onOpen: () => void;
  isPaused: boolean;
  layoutId: string;
  reducedMotion: boolean;
}) {
  const { post, x, y, rotation, duration, delay, drift } = config;

  return (
    <motion.div
      layoutId={layoutId}
      className={`absolute ${SIZE_CLASS} cursor-pointer`}
      style={{ left: `${x}%`, top: `${y}%` }}
      initial={{ y: 0, opacity: 0 }}
      animate={
        isPaused
          ? { y: 0, opacity: 1 }
          : reducedMotion
            ? { y: ['0vh', '20vh'], opacity: [1, 1] }
            : {
                y: ['0vh', '30vh'],
                x: [0, drift, 0],
                opacity: [0, 1, 1, 0],
              }
      }
      transition={
        isPaused
          ? { duration: 0.3 }
          : reducedMotion
            ? { y: { duration, delay, repeat: Infinity, ease: 'linear' }, opacity: { duration: 0.4 } }
            : {
                y: { duration, delay, repeat: Infinity, ease: 'linear' },
                x: { duration, delay, repeat: Infinity, ease: 'easeInOut' },
                opacity: { duration, delay, times: [0, 0.08, 0.88, 1], repeat: Infinity, ease: 'linear' },
              }
      }
      onClick={onOpen}
      whileHover={isPaused ? undefined : { scale: 1.02 }}
    >
      <div
        className="relative rounded-2xl overflow-hidden transition-all duration-300 hover:border-white/[0.14]"
        style={{
          transform: `rotate(${rotation}deg)`,
          background: 'linear-gradient(160deg, #0d1018 0%, #0a0c14 100%)',
          border: '1px solid rgba(255,255,255,0.06)',
          boxShadow: '0 6px 28px rgba(0,0,0,0.45)',
        }}
      >
        {/* Subtle inner highlight */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px" style={{ background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.07), transparent)' }} />

        {post.image_url && (
          <div className="relative w-full aspect-[4/3] overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={post.image_url} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
            {post.message && (
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <blockquote className="text-white text-xs font-body leading-snug line-clamp-2 drop-shadow-lg">
                  &ldquo;{post.message}&rdquo;
                </blockquote>
              </div>
            )}
          </div>
        )}
        {!post.image_url && (
          <div className="p-4">
            <blockquote className="text-white/85 text-sm font-body leading-[1.55] line-clamp-4">
              &ldquo;{post.message}&rdquo;
            </blockquote>
          </div>
        )}
        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-t border-white/[0.05]">
          <p className="text-[10px] font-semibold text-white/55 font-body truncate">{post.author_name}</p>
          <span className="flex items-center gap-1 text-[10px] text-white/40 font-body">
            <Heart className={`w-2.5 h-2.5 ${liked ? 'fill-rose-400 text-rose-400' : 'text-white/30'}`} />
            {post.likes_count}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
