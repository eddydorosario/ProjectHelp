'use client';

import { motion } from 'framer-motion';
import { Heart, MapPin } from 'lucide-react';
import type { HelpWallPost } from '@/lib/types';

export interface FloatingCardConfig {
  post: HelpWallPost;
  x: number;
  rotation: number;
  duration: number;
  delay: number;
  drift: number;
  size: 'sm' | 'md' | 'lg';
  depth: number;
  startY: number;
}

const SIZE_CLASSES: Record<FloatingCardConfig['size'], string> = {
  sm: 'w-[200px] sm:w-[220px]',
  md: 'w-[240px] sm:w-[280px]',
  lg: 'w-[280px] sm:w-[340px]',
};

const DEPTH_OPACITY: Record<number, number> = {
  0: 0.88,
  1: 0.72,
  2: 0.55,
};

export function HelpWallFloatingCard({
  config,
  liked,
  onLike,
  onOpen,
  isPaused,
}: {
  config: FloatingCardConfig;
  liked: boolean;
  onLike: () => void;
  onOpen: () => void;
  isPaused: boolean;
}) {
  const { post, x, rotation, duration, delay, drift, size, depth, startY } = config;
  const opacity = DEPTH_OPACITY[depth] ?? 0.7;

  return (
    <motion.div
      className={`absolute ${SIZE_CLASSES[size]} cursor-pointer select-none`}
      style={{ left: `${x}%`, top: `${startY}%`, opacity }}
      initial={{ y: 0 }}
      animate={{
        y: ['0%', '110vh'],
        x: [0, drift, 0],
      }}
      transition={{
        y: { duration, delay, repeat: Infinity, ease: 'linear' },
        x: { duration, delay, repeat: Infinity, ease: 'easeInOut' },
      }}
      whileHover={{ scale: 1.04, opacity: 1 }}
      onMouseEnter={e => { e.stopPropagation(); }}
      onClick={onOpen}
      data-paused={isPaused}
    >
      <div
        className="relative rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.04] to-white/[0.01] backdrop-blur-sm overflow-hidden pointer-events-auto"
        style={{
          transform: `rotate(${rotation}deg)`,
          boxShadow: '0 8px 40px rgba(0,0,0,0.35)',
        }}
      >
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
            <blockquote className="text-white/85 text-sm font-body leading-relaxed line-clamp-4">
              &ldquo;{post.message}&rdquo;
            </blockquote>
          </div>
        )}
        <div className="flex items-center justify-between gap-2 px-3 py-2.5 border-t border-white/[0.05]">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold text-white/55 font-body truncate">{post.author_name}</p>
            {post.country_code && (
              <div className="flex items-center gap-0.5">
                <MapPin className="w-2.5 h-2.5 text-white/20" />
                <span className="text-[9px] text-white/25 font-body">{post.city ?? post.country_code}</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <span className="flex items-center gap-0.5 text-[10px] text-white/40 font-body">
              <Heart className={`w-2.5 h-2.5 ${liked ? 'fill-rose-400 text-rose-400' : 'text-white/30'}`} />
              {post.likes_count}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
