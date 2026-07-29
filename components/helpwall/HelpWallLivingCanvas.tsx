'use client';

import { useMemo, useState, useEffect } from 'react';
import type { HelpWallPost } from '@/lib/types';
import { HelpWallFloatingCard, type FloatingCardConfig } from './HelpWallFloatingCard';
import { getCardType, getCardWidth } from './card-types';

type Slot = { x: number; y: number };

const DESKTOP_SLOTS: Slot[] = [
  { x: 4,  y: 6 },
  { x: 28, y: 16 },
  { x: 52, y: 5 },
  { x: 72, y: 22 },
  { x: 8,  y: 46 },
  { x: 32, y: 56 },
  { x: 56, y: 44 },
  { x: 74, y: 66 },
];

const TABLET_SLOTS: Slot[] = [
  { x: 4,  y: 8 },
  { x: 38, y: 18 },
  { x: 68, y: 6 },
  { x: 8,  y: 48 },
  { x: 36, y: 58 },
  { x: 66, y: 46 },
];

const MOBILE_SLOTS: Slot[] = [
  { x: 20, y: 4 },
  { x: 16, y: 28 },
  { x: 22, y: 52 },
  { x: 18, y: 74 },
];

type Viewport = 'mobile' | 'tablet' | 'desktop';

function useViewport(): Viewport {
  const [vp, setVp] = useState<Viewport>('desktop');
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w < 640) setVp('mobile');
      else if (w < 1024) setVp('tablet');
      else setVp('desktop');
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return vp;
}

function useSlotMap(vp: Viewport): Slot[] {
  if (vp === 'mobile') return MOBILE_SLOTS;
  if (vp === 'tablet') return TABLET_SLOTS;
  return DESKTOP_SLOTS;
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const handler = () => setReduced(mq.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);
  return reduced;
}

function buildConfigs(posts: HelpWallPost[], slots: Slot[], vp: Viewport): FloatingCardConfig[] {
  if (!posts.length || !slots.length) return [];
  const configs: FloatingCardConfig[] = [];
  // Duration ranges: desktop 18-28s, tablet 20-30s, mobile 22-32s
  const durMin = vp === 'desktop' ? 18 : vp === 'tablet' ? 20 : 22;
  const durMax = vp === 'desktop' ? 28 : vp === 'tablet' ? 30 : 32;
  for (let i = 0; i < slots.length; i++) {
    const post = posts[i % posts.length];
    const slot = slots[i];
    const type = getCardType(post, i);
    const width = getCardWidth(type, vp);
    const duration = durMin + Math.random() * (durMax - durMin);
    const phaseFraction = i / slots.length;
    configs.push({
      post,
      x: slot.x + (Math.random() * 2 - 1),
      y: slot.y + (Math.random() * 2 - 1),
      rotation: -2 + Math.random() * 4,
      duration,
      delay: -(duration * phaseFraction),
      drift: -6 + Math.random() * 12,
      type,
      width,
    });
  }
  return configs;
}

export function HelpWallLivingCanvas({
  posts,
  likedIds,
  onLike,
  onOpen,
  isPaused,
  openPostId,
}: {
  posts: HelpWallPost[];
  likedIds: Set<string>;
  onLike: (id: string) => void;
  onOpen: (post: HelpWallPost, index: number) => void;
  isPaused: boolean;
  openPostId: string | null;
}) {
  const vp = useViewport();
  const slots = useSlotMap(vp);
  const reducedMotion = useReducedMotion();
  const configs = useMemo(() => buildConfigs(posts, slots, vp), [posts, slots, vp]);

  if (!configs.length) return null;

  return (
    <div className="relative w-full h-[65vh] lg:h-[72vh] overflow-hidden">
      {configs.map((cfg, i) => (
        <HelpWallFloatingCard
          key={`${cfg.post.id}-${i}`}
          config={cfg}
          index={i}
          liked={likedIds.has(cfg.post.id)}
          onLike={() => onLike(cfg.post.id)}
          onOpen={() => onOpen(cfg.post, i)}
          isPaused={isPaused}
          layoutId={`hw-card-${cfg.post.id}`}
          reducedMotion={reducedMotion}
        />
      ))}
    </div>
  );
}
