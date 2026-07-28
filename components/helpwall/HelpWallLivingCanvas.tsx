'use client';

import { useMemo, useState, useEffect } from 'react';
import type { HelpWallPost } from '@/lib/types';
import { HelpWallFloatingCard, type FloatingCardConfig } from './HelpWallFloatingCard';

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

function useSlotMap(): Slot[] {
  const [slots, setSlots] = useState<Slot[]>(DESKTOP_SLOTS);
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w < 640) setSlots(MOBILE_SLOTS);
      else if (w < 1024) setSlots(TABLET_SLOTS);
      else setSlots(DESKTOP_SLOTS);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return slots;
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

function buildConfigs(posts: HelpWallPost[], slots: Slot[]): FloatingCardConfig[] {
  if (!posts.length || !slots.length) return [];
  const configs: FloatingCardConfig[] = [];
  for (let i = 0; i < slots.length; i++) {
    const post = posts[i % posts.length];
    const slot = slots[i];
    const duration = 30 + Math.random() * 15;
    const phaseFraction = i / slots.length;
    configs.push({
      post,
      x: slot.x + (Math.random() * 2 - 1),
      y: slot.y + (Math.random() * 2 - 1),
      rotation: -2 + Math.random() * 4,
      duration,
      delay: -(duration * phaseFraction),
      drift: -8 + Math.random() * 16,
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
  onOpen: (post: HelpWallPost) => void;
  isPaused: boolean;
  openPostId: string | null;
}) {
  const slots = useSlotMap();
  const reducedMotion = useReducedMotion();
  const configs = useMemo(() => buildConfigs(posts, slots), [posts, slots]);

  if (!configs.length) return null;

  return (
    <div className="relative w-full h-[65vh] lg:h-[70vh] overflow-hidden">
      {configs.map((cfg, i) => (
        <HelpWallFloatingCard
          key={`${cfg.post.id}-${i}`}
          config={cfg}
          liked={likedIds.has(cfg.post.id)}
          onLike={() => onLike(cfg.post.id)}
          onOpen={() => onOpen(cfg.post)}
          isPaused={isPaused}
          layoutId={`hw-card-${cfg.post.id}`}
          reducedMotion={reducedMotion}
        />
      ))}
    </div>
  );
}
