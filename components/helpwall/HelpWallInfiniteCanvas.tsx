'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion, animate } from 'framer-motion';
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

// Deterministic pseudo-random generator (mulberry32) so card positions are
// stable across renders — no Math.random() during render.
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

// Virtual canvas is larger than the viewport. Cards live inside this space
// and the whole space drifts slowly. We wrap coordinates so the drift loops
// seamlessly without any visible snap.
const VIRTUAL_WIDTH = 160;  // % of viewport width
const VIRTUAL_HEIGHT = 180; // % of viewport height

// Drift distance in px — how far the canvas translates before wrapping.
const DRIFT_DISTANCE_X = 32; // px
const DRIFT_DISTANCE_Y = 28; // px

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

/**
 * Place cards deterministically across the virtual canvas using a
 * stratified grid with jitter. This avoids clusters and empty zones
 * while keeping positions stable across re-renders.
 */
function placeCards(
  posts: HelpWallPost[],
  vp: Viewport,
  settings: HelpWallSettings,
): PlacedCard[] {
  if (!posts.length) return [];

  const count = Math.min(getCardCount(vp, settings), posts.length);
  if (!count) return [];

  const rng = mulberry32(42); // fixed seed for deterministic placement
  const [minDur, maxDur] = speedToDurationRange(settings.speed, settings.speedCustom);

  // Stratified grid: divide canvas into cells, place one card per cell with jitter.
  // Grid adapts to count so we always use the whole canvas.
  const cols = vp === 'mobile' ? 2 : vp === 'tablet' ? 3 : 4;
  const rows = Math.ceil(count / cols);

  const cellW = VIRTUAL_WIDTH / cols;
  const cellH = VIRTUAL_HEIGHT / rows;

  const placed: PlacedCard[] = [];

  for (let i = 0; i < count; i++) {
    const post = posts[i % posts.length];
    const col = i % cols;
    const row = Math.floor(i / cols);

    // Jitter within each cell (deterministic via rng)
    const jitterX = rng() * 0.6 + 0.2; // 0.2–0.8 of cell width
    const jitterY = rng() * 0.6 + 0.2;

    const xPct = col * cellW + cellW * jitterX;
    const yPct = row * cellH + cellH * jitterY;

    const type = getCardType(post, i);
    const width = getCardWidth(type, vp);
    const rotation = (rng() - 0.5) * 3; // -1.5 to +1.5 deg
    const duration = minDur + rng() * (maxDur - minDur);
    const drift = (rng() - 0.5) * 8; // tiny local float

    // Convert percentage-based virtual coords to pixel offsets within the virtual layer.
    // The virtual layer is sized as VIRTUAL_WIDTH% x VIRTUAL_HEIGHT% of the viewport.
    // We store x/y as percentages of the virtual layer dimensions.
    const instanceId = `inf-${post.id}-${i}`;

    const config: FloatingCardConfig = {
      post,
      x: xPct,
      startY: yPct,
      endY: yPct, // no vertical stream travel — canvas drifts instead
      rotation,
      duration,
      drift,
      type,
      width,
      instanceId,
    };

    placed.push({ config });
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

  // Stable card placement — only recompute when posts or viewport change.
  const placedCards = useMemo(
    () => placeCards(posts, vp, settings),
    [posts, vp, settings.density, settings.speed, settings.speedCustom],
  );

  const stars = useMemo(() => generateStars(getStarCount(vp), 7), [vp]);

  // Canvas drift via motion values — no React state updates per frame.
  // We animate a value from 0 to DRIFT_DISTANCE, then loop seamlessly by
  // using a repeating linear animation. The virtual layer is larger than
  // the viewport so the wrap is invisible.
  const driftX = useMotionValue(0);
  const driftY = useMotionValue(0);
  const smoothDriftX = useSpring(driftX, { stiffness: 8, damping: 20 });
  const smoothDriftY = useSpring(driftY, { stiffness: 8, damping: 20 });

  const animRef = useRef<ReturnType<typeof animate> | null>(null);
  const animYRef = useRef<ReturnType<typeof animate> | null>(null);
  const pausedXRef = useRef<number>(0);
  const pausedYRef = useRef<number>(0);

  // Drift duration: 20–35 seconds for one cycle, derived from speed setting.
  const driftDuration = useMemo(() => {
    const [minDur] = speedToDurationRange(settings.speed, settings.speedCustom);
    // Map card duration to drift: slower cards → slower drift
    return Math.max(20, Math.min(35, minDur));
  }, [settings.speed, settings.speedCustom]);

  useEffect(() => {
    if (prefersReducedMotion) return;

    // Animate drift in a seamless loop: 0 → DRIFT_DISTANCE → 0 (ping-pong).
    // Because the virtual canvas is much larger than the viewport and cards
    // are spread across it, the ping-pong motion is imperceptible as a reset.
    animRef.current = animate(0, DRIFT_DISTANCE_X, {
      duration: driftDuration,
      ease: 'easeInOut',
      repeat: Infinity,
      repeatType: 'reverse',
      onUpdate: (v) => driftX.set(v),
    });

    animYRef.current = animate(0, DRIFT_DISTANCE_Y, {
      duration: driftDuration * 1.3, // slightly different period so X/Y don't sync
      ease: 'easeInOut',
      repeat: Infinity,
      repeatType: 'reverse',
      onUpdate: (v) => driftY.set(v),
    });

    return () => {
      animRef.current?.stop();
      animYRef.current?.stop();
    };
  }, [driftDuration, prefersReducedMotion, driftX, driftY]);

  // Pause / resume drift when overlay opens or tab hides.
  useEffect(() => {
    if (!animRef.current || !animYRef.current) return;

    if (isPaused) {
      pausedXRef.current = driftX.get();
      pausedYRef.current = driftY.get();
      animRef.current.stop();
      animYRef.current.stop();
    } else {
      // Resume from current position — no reset.
      const resumeX = pausedXRef.current;
      const resumeY = pausedYRef.current;
      const remainingFracX = 1 - resumeX / DRIFT_DISTANCE_X;
      const remainingFracY = 1 - resumeY / DRIFT_DISTANCE_Y;

      animRef.current = animate(resumeX, DRIFT_DISTANCE_X, {
        duration: driftDuration * remainingFracX,
        ease: 'easeInOut',
        repeat: Infinity,
        repeatType: 'reverse',
        onUpdate: (v) => driftX.set(v),
      });

      animYRef.current = animate(resumeY, DRIFT_DISTANCE_Y, {
        duration: driftDuration * 1.3 * remainingFracY,
        ease: 'easeInOut',
        repeat: Infinity,
        repeatType: 'reverse',
        onUpdate: (v) => driftY.set(v),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPaused]);

  // Pause when tab is hidden.
  useEffect(() => {
    function onVisibility() {
      if (document.hidden) {
        animRef.current?.stop();
        animYRef.current?.stop();
      } else if (!isPaused && !prefersReducedMotion) {
        // Resume from wherever we left off.
        const resumeX = driftX.get();
        const resumeY = driftY.get();
        const remainingFracX = Math.max(0.01, 1 - resumeX / DRIFT_DISTANCE_X);
        const remainingFracY = Math.max(0.01, 1 - resumeY / DRIFT_DISTANCE_Y);

        animRef.current = animate(resumeX, DRIFT_DISTANCE_X, {
          duration: driftDuration * remainingFracX,
          ease: 'easeInOut',
          repeat: Infinity,
          repeatType: 'reverse',
          onUpdate: (v) => driftX.set(v),
        });

        animYRef.current = animate(resumeY, DRIFT_DISTANCE_Y, {
          duration: driftDuration * 1.3 * remainingFracY,
          ease: 'easeInOut',
          repeat: Infinity,
          repeatType: 'reverse',
          onUpdate: (v) => driftY.set(v),
        });
      }
    }
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [isPaused, prefersReducedMotion, driftDuration, driftX, driftY]);

  if (!placedCards.length) return null;

  return (
    <div
      className="relative w-full overflow-hidden"
      style={{ height: getCanvasHeight(vp) }}
    >
      {/* Stars layer — inside the drifting virtual space so they parallax subtly */}
      <motion.div
        className="absolute pointer-events-none"
        style={{
          width: `${VIRTUAL_WIDTH}%`,
          height: `${VIRTUAL_HEIGHT}%`,
          x: smoothDriftX,
          y: smoothDriftY,
          left: `${-(VIRTUAL_WIDTH - 100) / 2}%`,
          top: `${-(VIRTUAL_HEIGHT - 100) / 2}%`,
        }}
      >
        {stars.map((s, i) => (
          <motion.div
            key={`star-${i}`}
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

      {/* Virtual canvas layer — drifts as a whole */}
      <motion.div
        className="absolute"
        style={{
          width: `${VIRTUAL_WIDTH}%`,
          height: `${VIRTUAL_HEIGHT}%`,
          x: smoothDriftX,
          y: smoothDriftY,
          left: `${-(VIRTUAL_WIDTH - 100) / 2}%`,
          top: `${-(VIRTUAL_HEIGHT - 100) / 2}%`,
        }}
      >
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
