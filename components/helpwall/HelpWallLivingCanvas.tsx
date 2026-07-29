'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import type { HelpWallPost } from '@/lib/types';
import { HelpWallFloatingCard, type FloatingCardConfig } from './HelpWallFloatingCard';
import { getCardType, getCardWidth } from './card-types';
import {
  type HelpWallSettings,
  speedToDurationRange,
  densityToDesktopCount,
  DEFAULT_HELPWALL_SETTINGS,
} from './useHelpWallSettings';

type Viewport = 'mobile' | 'tablet' | 'desktop';

interface LaneState {
  activeCard: ActiveCard | null;
  nextSpawnAt: number;
  cycle: number;
  earlySpawnTriggered: boolean;
  lastSpawnAt: number;
}

interface ActiveCard {
  config: FloatingCardConfig;
  laneIndex: number;
  cycleNumber: number;
  spawnedAt: number;
  earlySpawnTriggered?: boolean;
}

function getViewport(): Viewport {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 640) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

function useViewport(): Viewport {
  const [vp, setVp] = useState<Viewport>('desktop');
  useEffect(() => {
    const update = () => setVp(getViewport());
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return vp;
}

function mobileCenterX(width: number): number {
  if (typeof window === 'undefined') return 16;
  const vw = window.innerWidth;
  return Math.max(4, (100 - (width / vw) * 100) / 2);
}

function pickDuration(settings: HelpWallSettings): number {
  const [min, max] = speedToDurationRange(settings.speed, settings.speedCustom);
  return min + Math.random() * (max - min);
}

function computeEndY(startY: number, vp: Viewport): number {
  const canvasH = vp === 'mobile' ? 120 : 100;
  return canvasH + 10 + Math.random() * 10;
}

/** Derive lane count, card targets, per-lane max, and Y phases from viewport + density setting. */
function getLayoutConfig(vp: Viewport, settings: HelpWallSettings) {
  const desktopCount = densityToDesktopCount(settings.density);

  if (vp === 'mobile') {
    return {
      laneCount: 1,
      targetCards: 3,
      minCards: 2,
      maxPerLane: 3,
      xLanes: [0],
      yPhases: [8, 40, 72],
      initialVisible: 1,
      staggerRange: [1500, 2500] as [number, number],
      canvasHeight: '120vh',
    };
  }

  if (vp === 'tablet') {
    const tabletCount = Math.max(4, Math.round(desktopCount * 0.7));
    return {
      laneCount: 3,
      targetCards: Math.min(6, tabletCount),
      minCards: 4,
      maxPerLane: 2,
      xLanes: [4, 38, 68],
      yPhases: [5, 22, 39, 56, 73, 90],
      initialVisible: Math.min(3, tabletCount),
      staggerRange: [1000, 2000] as [number, number],
      canvasHeight: '100vh',
    };
  }

  // Desktop
  return {
    laneCount: 4,
    targetCards: desktopCount,
    minCards: 5,
    maxPerLane: 2,
    xLanes: [4, 28, 52, 72],
    yPhases: [5, 18, 32, 46, 60, 74, 88, -8],
    initialVisible: Math.min(4, desktopCount),
    staggerRange: [800, 1500] as [number, number],
    canvasHeight: '100vh',
  };
}

export function HelpWallLivingCanvas({
  posts,
  likedIds,
  onLike,
  onOpen,
  isPaused,
  openPostId,
  settings = DEFAULT_HELPWALL_SETTINGS,
}: {
  posts: HelpWallPost[];
  likedIds: Set<string>;
  onLike: (id: string) => void;
  onOpen: (post: HelpWallPost, index: number) => void;
  isPaused: boolean;
  openPostId: string | null;
  settings?: HelpWallSettings;
}) {
  const vp = useViewport();
  const layout = useMemo(() => getLayoutConfig(vp, settings), [vp, settings]);

  const availablePostsRef = useRef<HelpWallPost[]>([]);
  const usedPostIdsRef = useRef<Set<string>>(new Set());
  const lanesRef = useRef<LaneState[]>([]);
  const allTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const isPausedRef = useRef(false);
  const activeCardsRef = useRef<ActiveCard[]>([]);

  const [activeCards, setActiveCards] = useState<ActiveCard[]>([]);

  // Keep ref in sync with state for use inside callbacks without stale closures
  useEffect(() => {
    activeCardsRef.current = activeCards;
  }, [activeCards]);

  useEffect(() => {
    availablePostsRef.current = posts;
  }, [posts]);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  const pickNextPost = useCallback((laneIndex: number, currentActive: ActiveCard[]): HelpWallPost | null => {
    const available = availablePostsRef.current;
    if (!available.length) return null;

    // Exclude ALL currently active posts (including same lane) to prevent duplicates
    const activeIds = new Set(currentActive.map((c) => c.config.post.id));

    const used = usedPostIdsRef.current;
    let candidates = available.filter((p) => !activeIds.has(p.id) && !used.has(p.id));

    if (candidates.length === 0) {
      // Reset used set, keeping only the current lane's exiting post to avoid immediate repeat
      const currentLanePost = currentActive.find((c) => c.laneIndex === laneIndex)?.config.post.id;
      usedPostIdsRef.current = new Set(currentLanePost ? [currentLanePost] : []);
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

  const spawnCardForLane = useCallback((
    laneIndex: number,
    cardSlotIndex: number,
    currentActive: ActiveCard[],
    viewport: Viewport,
    currentSettings: HelpWallSettings,
  ): ActiveCard | null => {
    const post = pickNextPost(laneIndex, currentActive);
    if (!post) return null;

    const type = getCardType(post, cardSlotIndex);
    const width = getCardWidth(type, viewport);
    const duration = pickDuration(currentSettings);

    const xLane = layout.xLanes[laneIndex % layout.xLanes.length];
    let x = xLane + (Math.random() * 2 - 1);

    const yPhaseBase = layout.yPhases[cardSlotIndex % layout.yPhases.length] ?? 50;
    const startY = yPhaseBase + (Math.random() * 4 - 2);
    const endY = computeEndY(startY, viewport);

    if (viewport === 'mobile') {
      x = mobileCenterX(width);
    }

    const drift = -6 + Math.random() * 12;
    const rotation = -2 + Math.random() * 4;
    const instanceId = `${post.id}-${laneIndex}-${cardSlotIndex}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    return {
      config: {
        post, x, startY, endY, rotation, duration, drift, type, width, instanceId,
      },
      laneIndex,
      cycleNumber: cardSlotIndex,
      spawnedAt: Date.now(),
    };
  }, [pickNextPost, layout]);

  const scheduleNextSpawn = useCallback((laneIndex: number, delay: number) => {
    const timer = setTimeout(() => {
      allTimersRef.current.delete(timer);

      if (isPausedRef.current) {
        // Reschedule for later when unpaused — check again in 2s
        const retry = setTimeout(() => {
          allTimersRef.current.delete(retry);
          scheduleNextSpawn(laneIndex, 100);
        }, 2000);
        allTimersRef.current.add(retry);
        return;
      }

      setActiveCards((prev) => {
        // Per-lane cap only — no global cap blocking lane refilling
        const laneCards = prev.filter((c) => c.laneIndex === laneIndex);
        if (laneCards.length >= layout.maxPerLane) return prev;

        const lane = lanesRef.current[laneIndex];
        if (!lane) return prev;

        const cardSlotIndex = lane.cycle;
        lane.cycle += 1;

        const newCard = spawnCardForLane(laneIndex, cardSlotIndex, prev, vp, settings);
        if (!newCard) return prev;

        lane.activeCard = newCard;
        lane.earlySpawnTriggered = false;
        lane.lastSpawnAt = Date.now();

        return [...prev, newCard];
      });
    }, delay);
    allTimersRef.current.add(timer);
  }, [layout, spawnCardForLane, vp, settings]);

  // Pause spawning when tab is hidden (performance)
  useEffect(() => {
    function onVisibility() {
      if (document.hidden) {
        allTimersRef.current.forEach((t) => clearTimeout(t));
        allTimersRef.current.clear();
      } else {
        lanesRef.current.forEach((lane, i) => {
          if (!lane.activeCard) {
            scheduleNextSpawn(i, 500 + Math.random() * 1000);
          }
        });
      }
    }
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [scheduleNextSpawn]);

  // Initialize lanes + initial cards
  useEffect(() => {
    if (!posts.length) return;

    // Clear all timers
    allTimersRef.current.forEach((t) => clearTimeout(t));
    allTimersRef.current.clear();

    // Reset state
    usedPostIdsRef.current = new Set();
    lanesRef.current = Array.from({ length: layout.laneCount }, () => ({
      activeCard: null,
      nextSpawnAt: 0,
      cycle: 0,
      earlySpawnTriggered: false,
      lastSpawnAt: 0,
    }));

    // Spawn initial visible cards, distributed across lanes and Y phases
    const initial: ActiveCard[] = [];
    for (let i = 0; i < layout.initialVisible && i < layout.targetCards; i++) {
      const laneIndex = i % layout.laneCount;
      const lane = lanesRef.current[laneIndex];
      const cardSlotIndex = lane.cycle;
      lane.cycle += 1;

      const card = spawnCardForLane(laneIndex, cardSlotIndex, initial, vp, settings);
      if (card) {
        lane.activeCard = card;
        lane.earlySpawnTriggered = false;
        lane.lastSpawnAt = Date.now();
        initial.push(card);
      }
    }
    setActiveCards(initial);

    // Schedule remaining cards with staggered delays, one per lane at a time
    const remaining = layout.targetCards - initial.length;
    for (let i = 0; i < remaining; i++) {
      const laneIndex = (layout.initialVisible + i) % layout.laneCount;
      const [minDelay, maxDelay] = layout.staggerRange;
      const delay = minDelay + Math.random() * (maxDelay - minDelay);
      scheduleNextSpawn(laneIndex, delay);
    }

    return () => {
      allTimersRef.current.forEach((t) => clearTimeout(t));
      allTimersRef.current.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [posts.length, vp, settings.speed, settings.speedCustom, settings.density, settings.spawnInterval]);

  // Handle card exit: remove and schedule replacement for that lane
  const handleExitComplete = useCallback((instanceId: string) => {
    setActiveCards((prev) => {
      const exiting = prev.find((c) => c.config.instanceId === instanceId);
      if (!exiting) return prev;

      const laneIndex = exiting.laneIndex;
      const without = prev.filter((c) => c.config.instanceId !== instanceId);

      // Clear lane's active card reference and reset early-spawn flag
      const lane = lanesRef.current[laneIndex];
      if (lane) {
        lane.activeCard = null;
        lane.earlySpawnTriggered = false;
      }

      // Check if lane still has remaining cards
      const remainingInLane = without.filter((c) => c.laneIndex === laneIndex).length;
      if (remainingInLane === 0) {
        // Lane is empty — spawn replacement immediately (no spawnInterval delay)
        scheduleNextSpawn(laneIndex, 100);
      }

      return without;
    });
  }, [scheduleNextSpawn]);

  // Early overlap spawn: when a card reaches ~55-65% progress, pre-spawn the next in its lane
  const handleProgress = useCallback((instanceId: string, progress: number) => {
    if (progress < 0.55 || progress > 0.65) return;

    const cards = activeCardsRef.current;
    const card = cards.find((c) => c.config.instanceId === instanceId);
    if (!card) return;
    if (card.earlySpawnTriggered) return;

    const laneIdx = card.laneIndex;
    const lane = lanesRef.current[laneIdx];
    if (!lane) return;

    // Per-lane check only — no global cap
    const laneCards = cards.filter((c) => c.laneIndex === laneIdx);
    if (laneCards.length >= layout.maxPerLane) return;

    // Mark this card as having triggered its early spawn
    card.earlySpawnTriggered = true;
    lane.earlySpawnTriggered = true;

    // Enforce per-lane cooldown to prevent mass spawning when multiple lanes trigger simultaneously.
    // Each lane gets its own staggered delay so cards enter at different moments.
    const sinceLast = Date.now() - (lane.lastSpawnAt || 0);
    const minCooldown = 1500; // 1.5s minimum between spawns in the same lane
    const baseDelay = 200 + Math.random() * 400;
    const delay = Math.max(baseDelay, minCooldown - sinceLast + baseDelay);
    scheduleNextSpawn(laneIdx, delay);
  }, [layout.maxPerLane, scheduleNextSpawn]);

  // Per-lane safety net: independently check each lane for empty lanes every 3 seconds.
  // This is NOT a global spawn timer — each lane is evaluated and refilled independently.
  useEffect(() => {
    const interval = setInterval(() => {
      if (isPausedRef.current) return;

      const cards = activeCardsRef.current;
      for (let i = 0; i < layout.laneCount; i++) {
        const laneCards = cards.filter((c) => c.laneIndex === i);
        if (laneCards.length === 0) {
          // Lane is empty — spawn immediately with small jitter
          scheduleNextSpawn(i, 100 + Math.random() * 300);
        }
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [layout.laneCount, scheduleNextSpawn]);

  if (!activeCards.length) return null;

  return (
    <div
      className="relative w-full overflow-hidden"
      style={{ height: layout.canvasHeight }}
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
            onProgress={(p) => handleProgress(c.instanceId, p)}
          />
        );
      })}
    </div>
  );
}
