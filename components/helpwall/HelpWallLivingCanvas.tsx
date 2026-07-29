'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import type { HelpWallPost } from '@/lib/types';
import { HelpWallFloatingCard, type FloatingCardConfig } from './HelpWallFloatingCard';
import { getCardType, getCardWidth } from './card-types';

type Viewport = 'mobile' | 'tablet' | 'desktop';

interface VPConfig {
  xLanes: number[];
  yPhases: number[];
  initialVisible: number;
  staggerRange: [number, number];
  respawnDelay: [number, number];
  canvasHeight: string;
  maxCards: number;
}

const VP_CONFIG: Record<Viewport, VPConfig> = {
  desktop: {
    xLanes: [4, 28, 52, 72],
    yPhases: [5, 18, 32, 46, 60, 74, 88, -8],
    initialVisible: 4,
    staggerRange: [800, 1500],
    respawnDelay: [600, 2000],
    canvasHeight: '100vh',
    maxCards: 8,
  },
  tablet: {
    xLanes: [4, 38, 68],
    yPhases: [5, 22, 39, 56, 73, 90],
    initialVisible: 3,
    staggerRange: [1000, 2000],
    respawnDelay: [700, 2200],
    canvasHeight: '100vh',
    maxCards: 6,
  },
  mobile: {
    xLanes: [0],
    yPhases: [8, 40, 72],
    initialVisible: 1,
    staggerRange: [1500, 2500],
    respawnDelay: [900, 2500],
    canvasHeight: '120vh',
    maxCards: 3,
  },
};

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

function pickDuration(vp: Viewport): number {
  const ranges: Record<Viewport, [number, number]> = {
    desktop: [24, 34],
    tablet: [26, 36],
    mobile: [28, 38],
  };
  const [min, max] = ranges[vp];
  return min + Math.random() * (max - min);
}

function computeEndY(startY: number, vp: Viewport): number {
  const canvasH = vp === 'mobile' ? 120 : 100;
  return canvasH + 10 + Math.random() * 10;
}

function mobileCenterX(width: number): number {
  if (typeof window === 'undefined') return 16;
  const vw = window.innerWidth;
  return Math.max(4, (100 - (width / vw) * 100) / 2);
}

interface ActiveCard {
  config: FloatingCardConfig;
  laneIndex: number;
  cycleNumber: number;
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
  const cfg = VP_CONFIG[vp];

  const availablePostsRef = useRef<HelpWallPost[]>([]);
  const usedPostIdsRef = useRef<Set<string>>(new Set());
  const cycleCountersRef = useRef<number[]>([]);
  const staggerTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const respawnTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());


  const [activeCards, setActiveCards] = useState<ActiveCard[]>([]);

  useEffect(() => {
    availablePostsRef.current = posts;
  }, [posts]);

  const pickNextPost = useCallback((laneIndex: number, currentActive: ActiveCard[]): HelpWallPost | null => {
    const available = availablePostsRef.current;
    if (!available.length) return null;

    const activeIds = new Set(
      currentActive
        .filter((c) => c.laneIndex !== laneIndex)
        .map((c) => c.config.post.id)
    );

    const used = usedPostIdsRef.current;
    let candidates = available.filter((p) => !activeIds.has(p.id) && !used.has(p.id));

    if (candidates.length === 0) {
      const justExited = currentActive.find((c) => c.laneIndex === laneIndex)?.config.post.id;
      usedPostIdsRef.current = new Set(justExited ? [justExited] : []);
      candidates = available.filter((p) => !activeIds.has(p.id) && !usedPostIdsRef.current.has(p.id));
    }

    if (candidates.length === 0) {
      candidates = available.filter((p) => !activeIds.has(p.id));
    }

    if (!candidates.length) return null;

    const post = candidates[Math.floor(Math.random() * candidates.length)];
    usedPostIdsRef.current.add(post.id);
    return post;
  }, []);

  const spawnCard = useCallback((
    cardIndex: number,
    cycleNumber: number,
    currentActive: ActiveCard[],
    viewport: Viewport,
  ): ActiveCard | null => {
    const vpcfg = VP_CONFIG[viewport];
    const post = pickNextPost(cardIndex, currentActive);
    if (!post) return null;

    const type = getCardType(post, cardIndex);
    const width = getCardWidth(type, viewport);
    const duration = pickDuration(viewport);

    // X lane: cycle through xLanes
    const xLane = vpcfg.xLanes[cardIndex % vpcfg.xLanes.length];
    let x = xLane + (Math.random() * 2 - 1);

    // Y phase: deterministic from yPhases, with small variation
    const yPhaseBase = vpcfg.yPhases[cardIndex] ?? 50;
    const startY = yPhaseBase + (Math.random() * 4 - 2);
    const endY = computeEndY(startY, viewport);

    // Mobile: center the card
    if (viewport === 'mobile') {
      x = mobileCenterX(width);
    }

    const drift = -6 + Math.random() * 12;
    const rotation = -2 + Math.random() * 4;
    const instanceId = `${post.id}-${cardIndex}-${cycleNumber}`;

    return {
      laneIndex: cardIndex,
      cycleNumber,
      config: {
        post,
        x,
        startY,
        endY,
        rotation,
        duration,
        drift,
        type,
        width,
        instanceId,
      },
    };
  }, [pickNextPost]);

  // Initialize cards (first load or viewport change)
  useEffect(() => {
    if (!posts.length) return;

    // Clear any pending timers
    staggerTimersRef.current.forEach((t) => clearTimeout(t));
    staggerTimersRef.current = [];
    respawnTimersRef.current.forEach((t) => clearTimeout(t));
    respawnTimersRef.current.clear();

    // Reset post tracking
    usedPostIdsRef.current = new Set();
    cycleCountersRef.current = cfg.xLanes.map(() => 0);

    // Spawn initial visible cards immediately
    const initial: ActiveCard[] = [];
    for (let i = 0; i < cfg.initialVisible && i < cfg.maxCards; i++) {
      const card = spawnCard(i, 0, initial, vp);
      if (card) {
        initial.push(card);
        cycleCountersRef.current[i] = 1;
      }
    }
    setActiveCards(initial);

    // Schedule remaining cards with staggered delays
    for (let i = cfg.initialVisible; i < cfg.maxCards; i++) {
      const [minDelay, maxDelay] = cfg.staggerRange;
      const delay = minDelay + Math.random() * (maxDelay - minDelay);
      const cardIndex = i;
      const timer = setTimeout(() => {
        setActiveCards((prev) => {
          if (prev.length >= cfg.maxCards) return prev;
          const card = spawnCard(cardIndex, 0, prev, vp);
          if (!card) return prev;
          cycleCountersRef.current[cardIndex] = 1;
          return [...prev, card];
        });
      }, delay);
      staggerTimersRef.current.push(timer);
    }

    return () => {
      staggerTimersRef.current.forEach((t) => clearTimeout(t));
      staggerTimersRef.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [posts.length, vp]);

  // Handle card exit: schedule replacement with a per-lane delay
  const handleExitComplete = useCallback((instanceId: string) => {
    setActiveCards((prev) => {
      const exiting = prev.find((c) => c.config.instanceId === instanceId);
      if (!exiting) return prev;

      const laneIndex = exiting.laneIndex;

      // Remove the exited card
      const without = prev.filter((c) => c.config.instanceId !== instanceId);

      // Schedule replacement after a per-lane delay
      const [minDelay, maxDelay] = VP_CONFIG[vp].respawnDelay;
      const delay = minDelay + Math.random() * (maxDelay - minDelay);

      // Clear any existing respawn timer for this lane
      const laneKey = `lane-${laneIndex}`;
      const existing = respawnTimersRef.current.get(laneKey);
      if (existing) clearTimeout(existing);

      const timer = setTimeout(() => {
        setActiveCards((cur) => {
          const nextCycle = cycleCountersRef.current[laneIndex] ?? 0;
          cycleCountersRef.current[laneIndex] = nextCycle + 1;
          const newCard = spawnCard(laneIndex, nextCycle, cur, vp);
          if (!newCard) return cur;
          return [...cur, newCard];
        });
        respawnTimersRef.current.delete(laneKey);
      }, delay);
      respawnTimersRef.current.set(laneKey, timer);

      return without;
    });
  }, [spawnCard, vp]);

  if (!activeCards.length) return null;

  return (
    <div
      className="relative w-full overflow-hidden"
      style={{ height: cfg.canvasHeight }}
    >
      {activeCards.map((card) => {
        const c = card.config;
        const isCurrentlyOpen = openPostId === c.post.id;
        return (
          <HelpWallFloatingCard
            key={c.instanceId}
            config={c}
            index={card.laneIndex}
            liked={likedIds.has(c.post.id)}
            onLike={() => onLike(c.post.id)}
            onOpen={() => onOpen(c.post, card.laneIndex)}
            isPaused={isPaused || isCurrentlyOpen}
            layoutId={`hw-card-${c.post.id}-${c.instanceId}`}
            onExitComplete={() => handleExitComplete(c.instanceId)}
          />
        );
      })}
    </div>
  );
}
