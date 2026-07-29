'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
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

interface ActiveCard {
  config: FloatingCardConfig;
  laneIndex: number;
  cycleNumber: number;
}

function pickDuration(vp: Viewport): number {
  const ranges: Record<Viewport, [number, number]> = {
    desktop: [24, 34],
    tablet: [26, 36],
    mobile: [28, 38],
  };
  const [min, max] = ranges[vp];
  return min + Math.random() * (max - min);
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

  // Post rotation state
  const availablePostsRef = useRef<HelpWallPost[]>([]);
  const usedPostIdsRef = useRef<Set<string>>(new Set());
  const cycleCountersRef = useRef<number[]>([]);

  const [activeCards, setActiveCards] = useState<ActiveCard[]>([]);

  // Keep available posts ref updated
  useEffect(() => {
    availablePostsRef.current = posts;
  }, [posts]);

  // Pick next post for a lane, avoiding duplicates in active set
  const pickNextPost = useCallback((laneIndex: number, currentActive: ActiveCard[]): HelpWallPost | null => {
    const available = availablePostsRef.current;
    if (!available.length) return null;

    // IDs currently active (excluding the lane we're replacing)
    const activeIds = new Set(
      currentActive
        .filter((c) => c.laneIndex !== laneIndex)
        .map((c) => c.config.post.id)
    );

    // Posts not yet used in this shuffle cycle and not currently active
    const used = usedPostIdsRef.current;
    let candidates = available.filter((p) => !activeIds.has(p.id) && !used.has(p.id));

    // If all posts have been used, reshuffle
    if (candidates.length === 0) {
      // Only keep the just-exited post's ID in used (avoid immediate repeat)
      const justExited = currentActive.find((c) => c.laneIndex === laneIndex)?.config.post.id;
      usedPostIdsRef.current = new Set(justExited ? [justExited] : []);
      candidates = available.filter((p) => !activeIds.has(p.id) && !usedPostIdsRef.current.has(p.id));
    }

    // If still empty (very few posts), fall back to any non-active post
    if (candidates.length === 0) {
      candidates = available.filter((p) => !activeIds.has(p.id));
    }

    if (!candidates.length) return null;

    const post = candidates[Math.floor(Math.random() * candidates.length)];
    usedPostIdsRef.current.add(post.id);
    return post;
  }, []);

  // Spawn a card in a lane
  const spawnCard = useCallback((laneIndex: number, cycleNumber: number, currentActive: ActiveCard[]): ActiveCard | null => {
    const post = pickNextPost(laneIndex, currentActive);
    if (!post) return null;

    const slot = slots[laneIndex];
    if (!slot) return null;

    const type = getCardType(post, laneIndex);
    const width = getCardWidth(type, vp);
    const duration = pickDuration(vp);
    const drift = -6 + Math.random() * 12;
    const rotation = -2 + Math.random() * 4;

    const instanceId = `${post.id}-${laneIndex}-${cycleNumber}`;

    return {
      laneIndex,
      cycleNumber,
      config: {
        post,
        x: slot.x + (Math.random() * 2 - 1),
        y: slot.y,
        rotation,
        duration,
        drift,
        type,
        width,
        instanceId,
      },
    };
  }, [pickNextPost, slots, vp]);

  // Initialize cards when posts first load
  const initializedRef = useRef(false);
  useEffect(() => {
    if (initializedRef.current) return;
    if (!posts.length || !slots.length) return;
    initializedRef.current = true;

    cycleCountersRef.current = slots.map(() => 0);

    const initial: ActiveCard[] = [];
    for (let i = 0; i < slots.length; i++) {
      const card = spawnCard(i, 0, initial);
      if (card) {
        initial.push(card);
        cycleCountersRef.current[i]++;
      }
    }
    setActiveCards(initial);
  }, [posts, slots, spawnCard]);

  // Handle card exit: replace with a new post in the same lane
  const handleExitComplete = useCallback((instanceId: string) => {
    setActiveCards((prev) => {
      const exiting = prev.find((c) => c.config.instanceId === instanceId);
      if (!exiting) return prev;

      const laneIndex = exiting.laneIndex;
      const nextCycle = (cycleCountersRef.current[laneIndex] ?? 0);
      cycleCountersRef.current[laneIndex] = nextCycle + 1;

      const newCard = spawnCard(laneIndex, nextCycle, prev);
      if (!newCard) return prev.filter((c) => c.config.instanceId !== instanceId);

      return prev.map((c) => c.config.instanceId === instanceId ? newCard : c);
    });
  }, [spawnCard]);

  if (!activeCards.length) return null;

  return (
    <div className="relative w-full h-[65vh] lg:h-[72vh] overflow-hidden">
      {activeCards.map((card) => {
        const cfg = card.config;
        const isCurrentlyOpen = openPostId === cfg.post.id;
        return (
          <HelpWallFloatingCard
            key={cfg.instanceId}
            config={cfg}
            index={card.laneIndex}
            liked={likedIds.has(cfg.post.id)}
            onLike={() => onLike(cfg.post.id)}
            onOpen={() => onOpen(cfg.post, card.laneIndex)}
            isPaused={isPaused || isCurrentlyOpen}
            layoutId={`hw-card-${cfg.post.id}-${cfg.instanceId}`}
            onExitComplete={() => handleExitComplete(cfg.instanceId)}
          />
        );
      })}
    </div>
  );
}
