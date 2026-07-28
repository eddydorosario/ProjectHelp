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

const SIZE_CLASS = 'w-[220px] sm:w-[260px]';

export function HelpWallFloatingCard({ config }: { config: FloatingCardConfig }) {
  const { post, x, y, rotation, duration, delay, drift } = config;

  return (
    <motion.div
      className={`absolute ${SIZE_CLASS}`}
      style={{ left: `${x}%`, top: `${y}%` }}
      initial={{ y: 0, opacity: 0 }}
      animate={{
        y: ['0vh', '60vh'],
        x: [0, drift, 0],
        opacity: [0, 1, 1, 0],
      }}
      transition={{
        y: { duration, delay, repeat: Infinity, ease: 'linear' },
        x: { duration, delay, repeat: Infinity, ease: 'easeInOut' },
        opacity: { duration, delay, times: [0, 0.1, 0.85, 1], repeat: Infinity, ease: 'linear' },
      }}
    >
      <div
        className="relative rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.06] to-white/[0.02] backdrop-blur-sm overflow-hidden"
        style={{ transform: `rotate(${rotation}deg)`, boxShadow: '0 8px 40px rgba(0,0,0,0.4)' }}
      >
        <div className="p-4">
          <blockquote className="text-white/85 text-sm font-body leading-relaxed line-clamp-4">
            &ldquo;{post.message}&rdquo;
          </blockquote>
        </div>
        <div className="flex items-center justify-between gap-2 px-3 py-2.5 border-t border-white/[0.05]">
          <p className="text-[10px] font-semibold text-white/55 font-body truncate">{post.author_name}</p>
          <span className="flex items-center gap-0.5 text-[10px] text-white/40 font-body">
            <Heart className="w-2.5 h-2.5 text-white/30" />
            {post.likes_count}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
