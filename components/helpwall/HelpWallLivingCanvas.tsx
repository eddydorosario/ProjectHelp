'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import type { HelpWallPost } from '@/lib/types';
import { HelpWallFloatingCard, type FloatingCardConfig } from './HelpWallFloatingCard';

const SIZES: FloatingCardConfig['size'][] = ['sm', 'md', 'lg', 'md', 'sm'];

function buildConfigs(posts: HelpWallPost[], maxCards: number): FloatingCardConfig[] {
  if (!posts.length) return [];
  const configs: FloatingCardConfig[] = [];
  for (let i = 0; i < maxCards; i++) {
    const post = posts[i % posts.length];
    const size = SIZES[i % SIZES.length];
    const depth = i % 3;
    const duration = 28 + Math.random() * 14 + (size === 'lg' ? 6 : 0);
    const phaseFraction = i / maxCards;
    configs.push({
      post,
      x: 4 + (i * (88 / maxCards)) + (Math.random() * 4 - 2),
      rotation: -3 + Math.random() * 6,
      duration,
      delay: -(duration * phaseFraction),
      drift: -20 + Math.random() * 40,
      size,
      depth,
      startY: 5 + (i * (70 / maxCards)) + (Math.random() * 6 - 3),
    });
  }
  return configs;
}

function getMaxCards(): number {
  if (typeof window === 'undefined') return 7;
  const w = window.innerWidth;
  if (w < 640) return 4;
  if (w < 1024) return 6;
  return 9;
}

export function HelpWallLivingCanvas({
  posts,
  likedIds,
  onLike,
  onOpen,
  isPaused,
}: {
  posts: HelpWallPost[];
  likedIds: Set<string>;
  onLike: (id: string) => void;
  onOpen: (post: HelpWallPost) => void;
  isPaused: boolean;
}) {
  const maxCards = useMemo(() => getMaxCards(), []);
  const configs = useMemo(() => buildConfigs(posts, maxCards), [posts, maxCards]);

  if (!configs.length) return null;

  return (
    <div className="relative w-full min-h-[70vh] lg:min-h-[75vh] overflow-hidden pointer-events-none">
      {configs.map((cfg, i) => (
        <HelpWallFloatingCard
          key={`${cfg.post.id}-${i}`}
          config={cfg}
          liked={likedIds.has(cfg.post.id)}
          onLike={() => onLike(cfg.post.id)}
          onOpen={() => onOpen(cfg.post)}
          isPaused={isPaused}
        />
      ))}
    </div>
  );
}

export function HelpWallLivingCanvasStatic({
  posts,
  likedIds,
  onLike,
  onOpen,
}: {
  posts: HelpWallPost[];
  likedIds: Set<string>;
  onLike: (id: string) => void;
  onOpen: (post: HelpWallPost) => void;
}) {
  const maxCards = useMemo(() => getMaxCards(), []);
  const configs = useMemo(() => buildConfigs(posts, maxCards), [posts, maxCards]);

  if (!configs.length) return null;

  return (
    <div className="relative w-full min-h-[70vh] lg:min-h-[75vh] overflow-hidden pointer-events-none">
      {configs.map((cfg, i) => (
        <motion.div
          key={`${cfg.post.id}-${i}`}
          className={`absolute ${cfg.size === 'sm' ? 'w-[200px]' : cfg.size === 'md' ? 'w-[260px]' : 'w-[320px]'}`}
          style={{ left: `${cfg.x}%`, top: `${cfg.startY}%`, opacity: 0.85 }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 0.85, y: 0 }}
          transition={{ duration: 0.6, delay: i * 0.1 }}
        >
          <div
            className="relative rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.04] to-white/[0.01] backdrop-blur-sm overflow-hidden cursor-pointer pointer-events-auto"
            style={{ transform: `rotate(${cfg.rotation}deg)`, boxShadow: '0 8px 40px rgba(0,0,0,0.35)' }}
            onClick={() => onOpen(cfg.post)}
          >
            {cfg.post.image_url && (
              <div className="relative w-full aspect-[4/3] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cfg.post.image_url} alt="" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                {cfg.post.message && (
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <blockquote className="text-white text-xs font-body leading-snug line-clamp-2 drop-shadow-lg">
                      &ldquo;{cfg.post.message}&rdquo;
                    </blockquote>
                  </div>
                )}
              </div>
            )}
            {!cfg.post.image_url && (
              <div className="p-4">
                <blockquote className="text-white/85 text-sm font-body leading-relaxed line-clamp-4">
                  &ldquo;{cfg.post.message}&rdquo;
                </blockquote>
              </div>
            )}
            <div className="flex items-center justify-between gap-2 px-3 py-2.5 border-t border-white/[0.05]">
              <p className="text-[10px] font-semibold text-white/55 font-body truncate">{cfg.post.author_name}</p>
              <span className="flex items-center gap-0.5 text-[10px] text-white/40 font-body">
                <Heart className={`w-2.5 h-2.5 ${likedIds.has(cfg.post.id) ? 'fill-rose-400 text-rose-400' : 'text-white/30'}`} />
                {cfg.post.likes_count}
              </span>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}


export { HelpWallLivingCanvas }