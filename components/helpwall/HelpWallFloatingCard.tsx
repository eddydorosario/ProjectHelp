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
}: {
  config: FloatingCardConfig;
  liked: boolean;
  onLike: () => void;
  onOpen: () => void;
  isPaused: boolean;
}) {
  const { post, x, y, rotation, duration, delay, drift } = config;

  return (
    <motion.div
      className={`absolute ${SIZE_CLASS} cursor-pointer`}
      style={{ left: `${x}%`, top: `${y}%` }}
      initial={{ y: 0, opacity: 0 }}
      animate={
        isPaused
          ? { y: 0, opacity: 1 }
          : {
              y: ['0vh', '30vh'],
              x: [0, drift, 0],
              opacity: [0, 1, 1, 0],
            }
      }
      transition={
        isPaused
          ? { duration: 0.3 }
          : {
              y: { duration, delay, repeat: Infinity, ease: 'linear' },
              x: { duration, delay, repeat: Infinity, ease: 'easeInOut' },
              opacity: { duration, delay, times: [0, 0.08, 0.88, 1], repeat: Infinity, ease: 'linear' },
            }
      }
      onClick={onOpen}
      whileHover={isPaused ? undefined : { scale: 1.03 }}
    >
      <div
        className="relative rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.06] to-white/[0.02] backdrop-blur-sm overflow-hidden transition-shadow hover:shadow-[0_12px_50px_rgba(0,0,0,0.5)]"
        style={{ transform: `rotate(${rotation}deg)`, boxShadow: '0 8px 40px rgba(0,0,0,0.4)' }}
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
          <p className="text-[10px] font-semibold text-white/55 font-body truncate">{post.author_name}</p>
          <span className="flex items-center gap-0.5 text-[10px] text-white/40 font-body">
            <Heart className={`w-2.5 h-2.5 ${liked ? 'fill-rose-400 text-rose-400' : 'text-white/30'}`} />
            {post.likes_count}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
