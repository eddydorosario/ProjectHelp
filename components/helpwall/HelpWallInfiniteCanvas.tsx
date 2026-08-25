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

// World size — moderately larger than viewport to give camera room to travel.
const WORLD_WIDTH: Record<Viewport, number> = { mobile: 135, tablet: 155, desktop: 165 };
const WORLD_HEIGHT: Record<Viewport, number> = { mobile: 135, tablet: 155, desktop: 165 };

// The world is centered, so it extends (WORLD - 100) / 2 % beyond each edge.
// We clamp waypoint travel so the world edge never becomes visible.
function getMaxTravel(vp: Viewport): { maxX: number; maxY: number } {
  // maxTravel% = (WORLD - 100) / 2 * (viewportPx / 100) in px
  // But we compute in px at runtime since we need viewport dimensions.
  // We use percentages of the world layer and convert at call time.
  // For safety we stay at 80% of the theoretical max.
  const w = WORLD_WIDTH[vp];
  const h = WORLD_HEIGHT[vp];
  const maxPctX = ((w - 100) / 2) * 0.8;
  const maxPctY = ((h - 100) / 2) * 0.8;
  return { maxX: maxPctX, maxY: maxPctY };
}

interface Waypoint { x: number; y: number }

function getWaypoints(vp: Viewport): Waypoint[] {
  const { maxX, maxY } = getMaxTravel(vp);

  if (vp === 'mobile') {
    return [
      { x: 0, y: 0 },
      { x: -maxX * 0.7, y: -maxY * 0.4 },
      { x: -maxX * 0.3, y: -maxY * 0.8 },
      { x: maxX * 0.6, y: -maxY * 0.5 },
      { x: maxX * 0.3, y: maxY * 0.6 },
      { x: -maxX * 0.5, y: maxY * 0.3 },
    ];
  }
  if (vp === 'tablet') {
    return [
      { x: 0, y: 0 },
      { x: -maxX * 0.8, y: -maxY * 0.3 },
      { x: -maxX * 0.2, y: -maxY * 0.7 },
      { x: maxX * 0.7, y: -maxY * 0.5 },
      { x: maxX * 0.2, y: maxY * 0.6 },
      { x: -maxX * 0.6, y: maxY * 0.2 },
    ];
  }
  return [
    { x: 0, y: 0 },
    { x: -maxX * 0.85, y: -maxY * 0.35 },
    { x: -maxX * 0.15, y: -maxY * 0.8 },
    { x: maxX * 0.8, y: -maxY * 0.45 },
    { x: maxX * 0.15, y: maxY * 0.7 },
    { x: -maxX * 0.65, y: maxY * 0.15 },
  ];
}

function getSegmentDuration(vp: Viewport, settings: HelpWallSettings): number {
  const [minDur] = speedToDurationRange(settings.speed, settings.speedCustom);
  if (vp === 'mobile') return Math.max(22, Math.min(32, minDur));
  if (vp === 'tablet') return Math.max(20, Math.min(30, minDur));
  return Math.max(18, Math.min(28, minDur));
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

// Deterministic visible-area positions (percentages of the viewport-sized
// camera window). These guarantee cards are spread across the visible area
// on initial load, not clustered in one corner or off-screen.
const VISIBLE_POSITIONS: Record<Viewport, { x: number; y: number }[]> = {
  mobile: [
    { x: 8, y: 12 },
    { x: 55, y: 8 },
    { x: 20, y: 45 },
    { x: 60, y: 52 },
    { x: 12, y: 78 },
    { x: 55, y: 82 },
  ],
  tablet: [
    { x: 6, y: 10 },
    { x: 38, y: 6 },
    { x: 68, y: 14 },
    { x: 14, y: 40 },
    { x: 48, y: 46 },
    { x: 76, y: 50 },
    { x: 22, y: 72 },
    { x: 58, y: 78 },
    { x: 8, y: 88 },
    { x: 82, y: 85 },
  ],
  desktop: [
    { x: 8, y: 15 },
    { x: 38, y: 8 },
    { x: 68, y: 20 },
    { x: 18, y: 45 },
    { x: 52, y: 52 },
    { x: 78, y: 48 },
    { x: 30, y: 75 },
    { x: 65, y: 78 },
    { x: 10, y: 88 },
    { x: 88, y: 82 },
    { x: 45, y: 28 },
    { x: 72, y: 65 },
    { x: 25, y: 58 },
    { x: 58, y: 88 },
  ],
};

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
  const positions = VISIBLE_POSITIONS[vp];

  const placed: PlacedCard[] = [];

  for (let i = 0; i < count; i++) {
    const post = posts[i % posts.length];
    const base = positions[i % positions.length];

    // Small controlled jitter so cards don't look grid-aligned.
    const jitterX = (rng() - 0.5) * 6; // ±3%
    const jitterY = (rng() - 0.5) * 6;

    // Position as percentage of the world layer.
    // The world layer is WORLD_WIDTH% of the viewport, centered.
    // A card at viewport position V% maps to world position:
    //   worldX% = V% + (WORLD_WIDTH - 100) / 2
    const offsetX = (WORLD_WIDTH[vp] - 100) / 2;
    const offsetY = (WORLD_HEIGHT[vp] - 100) / 2;

    const xPct = base.x + jitterX + offsetX;
    const yPct = base.y + jitterY + offsetY;

    const type = getCardType(post, i);
    const width = getCardWidth(type, vp);
    const rotation = (rng() - 0.5) * 2; // ±1 deg
    const duration = minDur + rng() * (maxDur - minDur);
    const drift = (rng() - 0.5) * 6;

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
  const segDur = useMemo(() => getSegmentDuration(vp, settings), [vp, settings.speed, settings.speedCustom]);

  const worldW = WORLD_WIDTH[vp];
  const worldH = WORLD_HEIGHT[vp];

  // Canvas drift — the single source of truth for camera position.
  const driftX = useMotionValue(0);
  const driftY = useMotionValue(0);

  // Parallax star layers.
  const farStarX = useTransform(driftX, (v) => v * 0.25);
  const farStarY = useTransform(driftY, (v) => v * 0.25);
  const nearStarX = useTransform(driftX, (v) => v * 0.45);
  const nearStarY = useTransform(driftY, (v) => v * 0.45);

  // Single waypoint engine. Only ONE engine animates driftX/driftY at a time.
  const segmentIndexRef = useRef(0);
  const animXRef = useRef<ReturnType<typeof animate> | null>(null);
  const animYRef = useRef<ReturnType<typeof animate> | null>(null);
  const isPausedRef = useRef(false);
  const startedRef = useRef(false);
  const runSegmentRef = useRef<(fromX: number, fromY: number, toIdx: number, duration: number) => void>(() => {});

  useEffect(() => { isPausedRef.current = isPaused; }, [isPaused]);

  // ── Main waypoint engine ──
  // Defines runSegment and stores it in a ref so pause/resume can call it.
  // Starts on mount, runs continuously via recursive onComplete calls.
  useEffect(() => {
    if (prefersReducedMotion) return;

    function runSegment(fromX: number, fromY: number, toIdx: number, duration: number) {
      const target = waypoints[toIdx];
      segmentIndexRef.current = toIdx;

      animXRef.current?.stop();
      animYRef.current?.stop();

      animXRef.current = animate(fromX, target.x, {
        duration,
        ease: 'linear',
        onUpdate: (v) => driftX.set(v),
        onComplete: () => {
          if (isPausedRef.current) return;
          const nextIdx = (toIdx + 1) % waypoints.length;
          runSegment(target.x, target.y, nextIdx, segDur);
        },
      });

      animYRef.current = animate(fromY, target.y, {
        duration,
        ease: 'linear',
        onUpdate: (v) => driftY.set(v),
      });
    }

    runSegmentRef.current = runSegment;

    if (!startedRef.current) {
      startedRef.current = true;
      runSegment(waypoints[0].x, waypoints[0].y, 1, segDur);
    }

    return () => {
      animXRef.current?.stop();
      animYRef.current?.stop();
      startedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waypoints, segDur, prefersReducedMotion]);

  // ── Pause / resume ──
  // Calls the same runSegment function from the ref — no competing engine.
  useEffect(() => {
    if (prefersReducedMotion) return;
    if (!startedRef.current) return;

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

      runSegmentRef.current(currentX, currentY, (idx + 1) % waypoints.length, remainingDuration);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPaused]);

  // ── Tab visibility ──
  useEffect(() => {
    function onVisibility() {
      if (document.hidden) {
        animXRef.current?.stop();
        animYRef.current?.stop();
      } else if (!isPausedRef.current && !prefersReducedMotion && startedRef.current) {
        const currentX = driftX.get();
        const currentY = driftY.get();
        const idx = segmentIndexRef.current;
        const target = waypoints[(idx + 1) % waypoints.length];
        const from = waypoints[idx];

        const totalMag = Math.abs(target.x - from.x) + Math.abs(target.y - from.y) || 1;
        const remainingMag = Math.abs(target.x - currentX) + Math.abs(target.y - currentY);
        const frac = Math.max(0.02, Math.min(1, remainingMag / totalMag));
        const remainingDuration = segDur * frac;

        runSegmentRef.current(currentX, currentY, (idx + 1) % waypoints.length, remainingDuration);
      }
    }
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [prefersReducedMotion, waypoints, segDur, driftX, driftY]);

  if (!placedCards.length) return null;

  const layerStyle = {
    width: `${worldW}%`,
    height: `${worldH}%`,
    left: `${-(worldW - 100) / 2}%`,
    top: `${-(worldH - 100) / 2}%`,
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


export { HelpWallInfiniteCanvas }