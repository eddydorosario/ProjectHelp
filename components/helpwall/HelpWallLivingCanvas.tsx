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
  cycle: number;
  earlySpawnTriggered: boolean;
  lastSpawnAt: number;
}

interface ActiveCard {
  config: FloatingCardConfig;
  laneIndex: number;
  spawnedAt: number;
  earlySpawnTriggered: boolean;
  progress: number;
}

// Per-lane initial phase offsets (percentages). Each lane starts at a different Y
// so initial cards spread across the full canvas height instead of clustering.
const LANE_PHASES: Record<Viewport, number[]> = {
  mobile: [10],
  tablet: [6, 40, 72],
  desktop: [5, 28, 52, 76],
};

// Y range for new stream cards entering from the top.
// Starting at 0–4% places the card immediately in the upper zone so there
// is no gap between the old card leaving upper and the new card entering.
const SPAWN_START_Y_MIN = 0;
const SPAWN_START_Y_MAX = 4;

// Y range for card exit (past the bottom edge)
const EXIT_END_Y_MIN = 108;
const EXIT_END_Y_MAX = 115;

// Reference travel distance used to scale durations proportionally
const FULL_TRAVEL = 125; // -10 to 115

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

function getLayoutConfig(vp: Viewport, settings: HelpWallSettings) {
  const desktopCount = densityToDesktopCount(settings.density);

  if (vp === 'mobile') {
    return {
      laneCount: 1,
      targetCards: 3,
      minCards: 2,
      maxPerLane: 3,
      xLanes: [0],
      initialVisible: 2,
      staggerRange: [800, 1500] as [number, number],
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
      initialVisible: 3,
      staggerRange: [1000, 2000] as [number, number],
      canvasHeight: '100vh',
    };
  }

  return {
    laneCount: 4,
    targetCards: desktopCount,
    minCards: 5,
    maxPerLane: 2,
    xLanes: [4, 28, 52, 72],
    initialVisible: 4,
    staggerRange: [800, 1500] as [number, number],
    canvasHeight: '100vh',
  };
}

/** Current Y position of a card based on its last reported progress. */
function getCardCurrentY(card: ActiveCard): number {
  return card.config.startY + (card.config.endY - card.config.startY) * card.progress;
}

/**
 * Pick the best lane for a new spawn.
 * Priority 1: any completely empty lane.
 * Priority 2: the lane whose highest card is furthest down — so the new
 * card at the top and the old card at the bottom create vertical spread.
 */
function pickLaneForSpawn(cards: ActiveCard[], laneCount: number, maxPerLane: number): number {
  for (let i = 0; i < laneCount; i++) {
    if (cards.filter((c) => c.laneIndex === i).length === 0) return i;
  }

  let bestLane = -1;
  let bestMaxY = -Infinity;
  for (let i = 0; i < laneCount; i++) {
    const laneCards = cards.filter((c) => c.laneIndex === i);
    if (laneCards.length >= maxPerLane) continue;
    const maxY = Math.max(...laneCards.map((c) => getCardCurrentY(c)));
    if (maxY > bestMaxY) {
      bestMaxY = maxY;
      bestLane = i;
    }
  }
  return bestLane;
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

    const activeIds = new Set(currentActive.map((c) => c.config.post.id));
    const used = usedPostIdsRef.current;
    let candidates = available.filter((p) => !activeIds.has(p.id) && !used.has(p.id));

    if (candidates.length === 0) {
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

  const createCard = useCallback((
    laneIndex: number,
    currentActive: ActiveCard[],
    viewport: Viewport,
    currentSettings: HelpWallSettings,
    isInitial: boolean,
    phaseOffset: number,
  ): ActiveCard | null => {
    const post = pickNextPost(laneIndex, currentActive);
    if (!post) return null;

    const lane = lanesRef.current[laneIndex];
    const cardIndex = lane.cycle;
    lane.cycle += 1;

    const type = getCardType(post, cardIndex);
    const width = getCardWidth(type, viewport);
    const baseDuration = pickDuration(currentSettings);

    let startY: number;
    let endY: number;

    if (isInitial) {
      // Place at per-lane phase offset — spread across full height
      startY = phaseOffset + (Math.random() * 3 - 1.5);
      endY = EXIT_END_Y_MIN + Math.random() * (EXIT_END_Y_MAX - EXIT_END_Y_MIN);
    } else {
      // Stream card — always enter from the top
      startY = SPAWN_START_Y_MIN + Math.random() * (SPAWN_START_Y_MAX - SPAWN_START_Y_MIN);
      endY = EXIT_END_Y_MIN + Math.random() * (EXIT_END_Y_MAX - EXIT_END_Y_MIN);
    }

    // Scale duration proportionally so all cards travel at the same speed
    const travel = endY - startY;
    const duration = baseDuration * (travel / FULL_TRAVEL);

    const xLane = layout.xLanes[laneIndex % layout.xLanes.length];
    let x = xLane + (Math.random() * 2 - 1);

    if (viewport === 'mobile') {
      x = mobileCenterX(width);
    }

    const drift = -6 + Math.random() * 12;
    const rotation = -2 + Math.random() * 4;
    const instanceId = `${post.id}-${laneIndex}-${cardIndex}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    return {
      config: { post, x, startY, endY, rotation, duration, drift, type, width, instanceId },
      laneIndex,
      spawnedAt: Date.now(),
      earlySpawnTriggered: false,
      progress: 0,
    };
  }, [pickNextPost, layout]);

  const scheduleNextSpawn = useCallback((laneIndex: number, delay: number) => {
    const timer = setTimeout(() => {
      allTimersRef.current.delete(timer);

      if (isPausedRef.current) {
        const retry = setTimeout(() => {
          allTimersRef.current.delete(retry);
          scheduleNextSpawn(laneIndex, 100);
        }, 2000);
        allTimersRef.current.add(retry);
        return;
      }

      setActiveCards((prev) => {
        const laneCards = prev.filter((c) => c.laneIndex === laneIndex);
        if (laneCards.length >= layout.maxPerLane) return prev;

        const newCard = createCard(laneIndex, prev, vp, settings, false, 0);
        if (!newCard) return prev;

        const lane = lanesRef.current[laneIndex];
        lane.earlySpawnTriggered = false;
        lane.lastSpawnAt = Date.now();

        return [...prev, newCard];
      });
    }, delay);
    allTimersRef.current.add(timer);
  }, [layout, createCard, vp, settings]);

  // Pause spawning when tab is hidden
  useEffect(() => {
    function onVisibility() {
      if (document.hidden) {
        allTimersRef.current.forEach((t) => clearTimeout(t));
        allTimersRef.current.clear();
      } else {
        const cards = activeCardsRef.current;
        for (let i = 0; i < layout.laneCount; i++) {
          if (cards.filter((c) => c.laneIndex === i).length === 0) {
            scheduleNextSpawn(i, 500 + Math.random() * 1000);
          }
        }
      }
    }
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [layout.laneCount, scheduleNextSpawn]);

  // Initialize lanes + initial cards at per-lane phase offsets
  useEffect(() => {
    if (!posts.length) return;

    allTimersRef.current.forEach((t) => clearTimeout(t));
    allTimersRef.current.clear();

    usedPostIdsRef.current = new Set();
    lanesRef.current = Array.from({ length: layout.laneCount }, () => ({
      cycle: 0,
      earlySpawnTriggered: false,
      lastSpawnAt: 0,
    }));

    const phases = LANE_PHASES[vp];
    const initial: ActiveCard[] = [];
    for (let i = 0; i < layout.initialVisible && i < layout.laneCount; i++) {
      const card = createCard(i, initial, vp, settings, true, phases[i % phases.length]);
      if (card) {
        lanesRef.current[i].lastSpawnAt = Date.now();
        initial.push(card);
      }
    }
    setActiveCards(initial);

    // Schedule remaining cards to enter from the top with staggered delays
    const remaining = layout.targetCards - initial.length;
    for (let i = 0; i < remaining; i++) {
      const laneIndex = i % layout.laneCount;
      const [minDelay, maxDelay] = layout.staggerRange;
      scheduleNextSpawn(laneIndex, minDelay + Math.random() * (maxDelay - minDelay));
    }

    return () => {
      allTimersRef.current.forEach((t) => clearTimeout(t));
      allTimersRef.current.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [posts.length, vp, settings.speed, settings.speedCustom, settings.density, settings.spawnInterval]);

  // Track progress + trigger early overlap spawn based on Y position.
  // When the card's current Y reaches ~30% (leaving the upper zone), spawn
  // the next card from the top so the upper zone never goes empty.
  const handleProgress = useCallback((instanceId: string, progress: number) => {
    const card = activeCardsRef.current.find((c) => c.config.instanceId === instanceId);
    if (card) card.progress = progress;
    if (!card || card.earlySpawnTriggered) return;

    const currentY = card.config.startY + (card.config.endY - card.config.startY) * progress;

    // Trigger when the card reaches a Y threshold — it's leaving the upper zone.
    // Higher spawnInterval = trigger earlier (more overlap).
    // For single-lane mobile, trigger even earlier to keep the stream flowing.
    const triggerY = vp === 'mobile'
      ? Math.max(15, 25 - settings.spawnInterval * 2)
      : Math.max(20, 35 - settings.spawnInterval * 2);
    if (currentY < triggerY || currentY > triggerY + 5) return;

    const laneIdx = card.laneIndex;
    const lane = lanesRef.current[laneIdx];
    if (!lane) return;

    const laneCards = activeCardsRef.current.filter((c) => c.laneIndex === laneIdx);
    if (laneCards.length >= layout.maxPerLane) return;

    card.earlySpawnTriggered = true;
    lane.earlySpawnTriggered = true;

    const cooldown = Math.max(400, settings.spawnInterval * 150);
    const sinceLast = Date.now() - (lane.lastSpawnAt || 0);
    const baseDelay = 100 + Math.random() * 300;
    const delay = Math.max(baseDelay, cooldown - sinceLast + baseDelay);
    scheduleNextSpawn(laneIdx, delay);
  }, [layout.maxPerLane, scheduleNextSpawn, settings.spawnInterval, vp]);

  // Handle card exit: remove and refill lane if empty
  const handleExitComplete = useCallback((instanceId: string) => {
    setActiveCards((prev) => {
      const exiting = prev.find((c) => c.config.instanceId === instanceId);
      if (!exiting) return prev;

      const laneIndex = exiting.laneIndex;
      const without = prev.filter((c) => c.config.instanceId !== instanceId);

      const lane = lanesRef.current[laneIndex];
      if (lane) lane.earlySpawnTriggered = false;

      if (without.filter((c) => c.laneIndex === laneIndex).length === 0) {
        scheduleNextSpawn(laneIndex, 100);
      } else if (without.length < layout.minCards) {
        // Below minimum visible count — spawn immediately in the emptiest lane
        const lane = pickLaneForSpawn(without, layout.laneCount, layout.maxPerLane);
        if (lane >= 0) scheduleNextSpawn(lane, 50);
      }

      return without;
    });
  }, [scheduleNextSpawn, layout.laneCount, layout.minCards, layout.maxPerLane]);

  // Safety net: every 2s check for empty lanes, minimum visible count, and empty zones.
  // Uses emptiest-lane and emptiest-zone logic to decide where to spawn.
  useEffect(() => {
    const interval = setInterval(() => {
      if (isPausedRef.current) return;

      const cards = activeCardsRef.current;

      // Priority 1: refill any completely empty lane
      for (let i = 0; i < layout.laneCount; i++) {
        if (cards.filter((c) => c.laneIndex === i).length === 0) {
          scheduleNextSpawn(i, 100 + Math.random() * 300);
          return;
        }
      }

      // Priority 2: enforce minimum visible count — spawn immediately
      if (cards.length < layout.minCards) {
        const lane = pickLaneForSpawn(cards, layout.laneCount, layout.maxPerLane);
        if (lane >= 0) {
          scheduleNextSpawn(lane, 50);
        }
        return;
      }

      // Priority 3: zone balancing — if upper zone is empty, spawn a new card
      // (new cards enter from the top, so they immediately populate the upper zone).
      // If middle or lower zone is empty and we have room, spawn into the lane
      // whose highest card is lowest (so the overlap card starts near top and
      // the existing card is in the lower zone).
      let upperCount = 0, middleCount = 0, lowerCount = 0;
      for (const c of cards) {
        const y = getCardCurrentY(c);
        if (y < 33) upperCount++;
        else if (y < 66) middleCount++;
        else lowerCount++;
      }

      if (upperCount === 0) {
        const lane = pickLaneForSpawn(cards, layout.laneCount, layout.maxPerLane);
        if (lane >= 0) scheduleNextSpawn(lane, 100 + Math.random() * 300);
        return;
      }

      // If middle or lower is empty and we're below target, spawn to fill
      if ((middleCount === 0 || lowerCount === 0) && cards.length < layout.targetCards) {
        const lane = pickLaneForSpawn(cards, layout.laneCount, layout.maxPerLane);
        if (lane >= 0) scheduleNextSpawn(lane, 100 + Math.random() * 300);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [layout.laneCount, layout.minCards, layout.maxPerLane, layout.targetCards, scheduleNextSpawn]);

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
