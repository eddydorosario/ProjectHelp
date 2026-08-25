'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, useMotionValue, useTransform, useReducedMotion, animate } from 'framer-motion';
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

interface PlacedCard {
  config: FloatingCardConfig;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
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

const VIRTUAL_WIDTH = 200;
const VIRTUAL_HEIGHT = 200;

interface Waypoint { x: number; y: number }

function getWaypoints(vp: Viewport): Waypoint[] {
  if (vp === 'mobile') {
    return [
      { x: 0, y: 0 },
      { x: 50, y: 70 },
      { x: 100, y: 120 },
      { x: 70, y: 150 },
      { x: 20, y: 90 },
      { x: -30, y: 40 },
    ];
  }
  if (vp === 'tablet') {
    return [
      { x: 0, y: 0 },
      { x: 80, y: 60 },
      { x: 160, y: 120 },
      { x: 200, y: 100 },
      { x: 120, y: 160 },
      { x: 30, y: 80 },
    ];
  }
  return [
    { x: 0, y: 0 },
    { x: 120, y: 80 },
    { x: 240, y: 160 },
    { x: 300, y: 120 },
    { x: 200, y: 220 },
    { x: 60, y: 140 },
  ];
}

function getSegmentDuration(settings: HelpWallSettings): number {
  const [minDur] = speedToDurationRange(settings.speed, settings.speedCustom);
  return Math.max(18, Math.min(30, minDur));
}

function getCardCount(vp: Viewport, settings: HelpWallSettings): number {
  const desktopCount = densityToDesktopCount(settings.density);
  if (vp === 'mobile') return Math.min(6, Math.max(4, Math.round(desktopCount * 0.6)));
  if (vp === 'tablet') return Math.min(10, Math.max(7, Math.round(desktopCount * 0.8)));
  return Math.min(14, Math.max(10, desktopCount + 3));
}

function getCanvasHeight(vp: Viewport): string {
  if (vp === 'mobile') return '115vh';
  if (vp === 'tablet') return '110vh';
  return '120vh';
}

function getStarCount(vp: Viewport): number {
  if (vp === 'mobile') return 25;
  if (vp === 'tablet') return 45;
  return 60;
}

interface StarSeed {
  x: number;
  y: number;
  size: number;
  twinkles: boolean;
  twinkleDur: number;
  twinkleDelay: number;
}

function generateStars(count: number, seed: number): StarSeed[] {
  const rng = mulberry32(seed);
  return Array.from({ length: count }, () => ({
    x: rng() * 100,
    y: rng() * 100,
    size: 0.6 + rng() * 1.0,
    twinkles: rng() < 0.25,
    twinkleDur: 5 + rng() * 8,
    twinkleDelay: rng() * 10,
  }));
}

function placeCards(
  posts: HelpWallPost[],
  vp: Viewport,
  settings: HelpWallSettings,
): PlacedCard[] {
  if (!posts.length) return [];

  const count = Math.min(getCardCount(vp, settings), posts.length);
  if (!count) return [];

  const rng = mulberry32(42);
  const [minDur, maxDur] = speedToDurationRange(settings.speed, settings.speedCustom);

  const cols = vp === 'mobile' ? 2 : vp === 'tablet' ? 3 : 4;
  const rows = Math.ceil(count / cols);

  const cellW = VIRTUAL_WIDTH / cols;
  const cellH = VIRTUAL_HEIGHT / rows;

  const placed: PlacedCard[] = [];

  for (let i = 0; i < count; i++) {
    const post = posts[i % posts.length];
    const col = i % cols;
    const row = Math.floor(i / cols);

    const jitterX = rng() * 0.6 + 0.2;
    const jitterY = rng() * 0.6 + 0.2;

    const xPct = col * cellW + cellW * jitterX;
    const yPct = row * cellH + cellH * jitterY;

    const type = getCardType(post, i);
    const width = getCardWidth(type, vp);
    const rotation = (rng() - 0.5) * 3;
    const duration = minDur + rng() * (maxDur - minDur);
    const drift = (rng() - 0.5) * 8;

    const instanceId = `inf-${post.id}-${i}`;

    placed.push({
      config: {
        post, x: xPct, startY: yPct, endY: yPct,
        rotation, duration, drift, type, width, instanceId,
      },
    });
  }

  return placed;
}

export function HelpWallInfiniteCanvas({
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
  const prefersReducedMotion = useReducedMotion();

  const placedCards = useMemo(
    () => placeCards(posts, vp, settings),
    [posts, vp, settings.density, settings.speed, settings.speedCustom],
  );

  const stars = useMemo(() => generateStars(getStarCount(vp), 7), [vp]);
  const waypoints = useMemo(() => getWaypoints(vp), [vp]);
  const segDur = useMemo(() => getSegmentDuration(settings), [settings.speed, settings.speedCustom]);

  const driftX = useMotionValue(0);
  const driftY = useMotionValue(0);

  // Parallax star layers via useTransform (declared before any early return).
  const farStarX = useTransform(driftX, (v) => v * 0.25);
  const farStarY = useTransform(driftY, (v) => v * 0.25);
  const nearStarX = useTransform(driftX, (v) => v * 0.45);
  const nearStarY = useTransform(driftY, (v) => v * 0.45);

  const segmentIndexRef = useRef(0);
  const animXRef = useRef<ReturnType<typeof animate> | null>(null);
  const animYRef = useRef<ReturnType<typeof animate> | null>(null);
  const isPausedRef = useRef(false);

  useEffect(() => { isPausedRef.current = isPaused; }, [isPaused]);

  // Waypoint engine: animate from current position to the next waypoint,
  // then advance and continue. Loops through all waypoints seamlessly.
  const runSegment = useRef<(fromX: number, fromY: number, toIdx: number, duration: number) => void>(() => {});

  useEffect(() => {
    if (prefersReducedMotion) return;

    runSegment.current = (fromX: number, fromY: number, toIdx: number, duration: number) => {
      const target = waypoints[toIdx];
      segmentIndexRef.current = toIdx;

      animXRef.current = animate(fromX, target.x, {
        duration,
        ease: 'linear',
        onUpdate: (v) => driftX.set(v),
        onComplete: () => {
          if (isPausedRef.current) return;
          const nextIdx = (toIdx + 1) % waypoints.length;
          runSegment.current(target.x, target.y, nextIdx, segDur);
        },
      });

      animYRef.current = animate(fromY, target.y, {
        duration,
        ease: 'linear',
        onUpdate: (v) => driftY.set(v),
      });
    };

    // Start the engine: waypoint 0 → waypoint 1
    const start = waypoints[0];
    runSegment.current(start.x, start.y, 1, segDur);

    return () => {
      animXRef.current?.stop();
      animYRef.current?.stop();
    };
  }, [waypoints, segDur, prefersReducedMotion, driftX, driftY]);

  // Pause / resume when overlay opens/closes.
  useEffect(() => {
    if (prefersReducedMotion) return;

    if (isPaused) {
      animXRef.current?.stop();
      animYRef.current?.stop();
    } else {
      // Resume from current position toward the next waypoint.
      const currentX = driftX.get();
      const currentY = driftY.get();
      const idx = segmentIndexRef.current;
      const target = waypoints[(idx + 1) % waypoints.length];
      const from = waypoints[idx];

      const totalMag = Math.abs(target.x - from.x) + Math.abs(target.y - from.y) || 1;
      const remainingMag = Math.abs(target.x - currentX) + Math.abs(target.y - currentY);
      const frac = Math.max(0.02, Math.min(1, remainingMag / totalMag));
      const remainingDuration = segDur * frac;

      runSegment.current(currentX, currentY, (idx + 1) % waypoints.length, remainingDuration);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPaused]);

  // Pause when tab is hidden, resume when visible.
  useEffect(() => {
    function onVisibility() {
      if (document.hidden) {
        animXRef.current?.stop();
        animYRef.current?.stop();
      } else if (!isPaused && !prefersReducedMotion) {
        const currentX = driftX.get();
        const currentY = driftY.get();
        const idx = segmentIndexRef.current;
        const target = waypoints[(idx + 1) % waypoints.length];
        const from = waypoints[idx];
        const totalMag = Math.abs(target.x - from.x) + Math.abs(target.y - from.y) || 1;
        const remainingMag = Math.abs(target.x - currentX) + Math.abs(target.y - currentY);
        const frac = Math.max(0.02, Math.min(1, remainingMag / totalMag));
        const remainingDuration = segDur * frac;

        runSegment.current(currentX, currentY, (idx + 1) % waypoints.length, remainingDuration);
      }
    }
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [isPaused, prefersReducedMotion, waypoints, segDur, driftX, driftY]);

  if (!placedCards.length) return null;

  const layerStyle = {
    width: `${VIRTUAL_WIDTH}%`,
    height: `${VIRTUAL_HEIGHT}%`,
    left: `${-(VIRTUAL_WIDTH - 100) / 2}%`,
    top: `${-(VIRTUAL_HEIGHT - 100) / 2}%`,
  };

  return (
    <div
      className="relative w-full overflow-hidden"
      style={{ height: getCanvasHeight(vp) }}
    >
      {/* Far stars — deepest parallax layer (25% of canvas drift) */}
      <motion.div className="absolute pointer-events-none" style={{ ...layerStyle, x: farStarX, y: farStarY }}>
        {stars.map((s, i) => (
          <motion.div
            key={`fstar-${i}`}
            className="absolute rounded-full bg-white"
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size * 0.7, height: s.size * 0.7 }}
            animate={s.twinkles ? { opacity: [0.03, 0.25, 0.03] } : { opacity: 0.08 }}
            transition={s.twinkles
              ? { duration: s.twinkleDur, repeat: Infinity, delay: s.twinkleDelay, ease: 'easeInOut' }
              : { duration: 0 }
            }
          />
        ))}
      </motion.div>

      {/* Near stars — mid parallax layer (45% of canvas drift) */}
      <motion.div className="absolute pointer-events-none" style={{ ...layerStyle, x: nearStarX, y: nearStarY }}>
        {stars.map((s, i) => (
          <motion.div
            key={`nstar-${i}`}
            className="absolute rounded-full bg-white"
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size }}
            animate={s.twinkles ? { opacity: [0.05, 0.4, 0.05] } : { opacity: 0.12 }}
            transition={s.twinkles
              ? { duration: s.twinkleDur, repeat: Infinity, delay: s.twinkleDelay, ease: 'easeInOut' }
              : { duration: 0 }
            }
          />
        ))}
      </motion.div>

      {/* Virtual canvas layer — drifts as a whole (100% parallax) */}
      <motion.div className="absolute" style={{ ...layerStyle, x: driftX, y: driftY }}>
        {placedCards.map((card, i) => {
          const c = card.config;
          const isCurrentlyOpen = openPostId === c.post.id;
          return (
            <HelpWallFloatingCard
              key={c.instanceId}
              config={c}
              index={i}
              liked={likedIds.has(c.post.id)}
              onLike={() => onLike(c.post.id)}
              onOpen={() => onOpen(c.post, i)}
              isPaused={isPaused || isCurrentlyOpen}
              layoutId={`hw-card-${c.post.id}`}
              onExitComplete={() => {}}
              onProgress={() => {}}
              staticMode
            />
          );
        })}
      </motion.div>
    </div>
  );
}
