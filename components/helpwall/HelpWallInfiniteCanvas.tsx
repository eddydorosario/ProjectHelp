'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import {
  motion,
  useMotionValue,
  useTransform,
  useReducedMotion,
  useAnimationFrame,
} from 'framer-motion';
import type { HelpWallPost } from '@/lib/types';
import { HelpWallFloatingCard, type FloatingCardConfig } from './HelpWallFloatingCard';
import { getCardType, getCardWidth } from './card-types';
import {
  type HelpWallSettings,
  DEFAULT_HELPWALL_SETTINGS,
} from './useHelpWallSettings';

type Viewport = 'mobile' | 'tablet' | 'desktop';

// ── Tile dimensions (vw / vh) ──
const TILE_W: Record<Viewport, number> = { mobile: 140, tablet: 135, desktop: 130 };
const TILE_H: Record<Viewport, number> = { mobile: 140, tablet: 135, desktop: 130 };

// ── Cards per base tile ──
const CARD_COUNT: Record<Viewport, number> = { mobile: 5, tablet: 7, desktop: 10 };

// ── Camera velocity (px / sec) — world drifts left & down ──
const VEL_X: Record<Viewport, number> = { mobile: 4, tablet: 6, desktop: 8 };
const VEL_Y: Record<Viewport, number> = { mobile: -8, tablet: -10, desktop: -13 };

// ── Deterministic card positions (percentages inside one base tile) ──
const CARD_POSITIONS: Record<Viewport, { x: number; y: number }[]> = {
  mobile: [
    { x: 12, y: 15 },
    { x: 55, y: 12 },
    { x: 20, y: 48 },
    { x: 60, y: 52 },
    { x: 30, y: 82 },
  ],
  tablet: [
    { x: 10, y: 14 },
    { x: 50, y: 10 },
    { x: 78, y: 38 },
    { x: 20, y: 46 },
    { x: 58, y: 58 },
    { x: 30, y: 80 },
    { x: 75, y: 82 },
  ],
  desktop: [
    { x: 8, y: 12 },
    { x: 36, y: 8 },
    { x: 68, y: 17 },
    { x: 84, y: 42 },
    { x: 14, y: 48 },
    { x: 46, y: 40 },
    { x: 70, y: 65 },
    { x: 25, y: 78 },
    { x: 54, y: 82 },
    { x: 88, y: 88 },
  ],
};

// 3×3 tile offsets: NW, N, NE, W, C, E, SW, S, SE
const TILES = [
  [-1, -1], [0, -1], [1, -1],
  [-1, 0], [0, 0], [1, 0],
  [-1, 1], [0, 1], [1, 1],
] as const;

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

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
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

function getCanvasHeight(vp: Viewport): string {
  if (vp === 'mobile') return '110vh';
  if (vp === 'tablet') return '105vh';
  return '105vh';
}

function getStarCount(vp: Viewport): number {
  if (vp === 'mobile') return 30;
  if (vp === 'tablet') return 50;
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

interface PlacedCard {
  config: FloatingCardConfig;
  post: HelpWallPost;
  cardIndex: number;
}

function placeCards(
  posts: HelpWallPost[],
  vp: Viewport,
  _settings: HelpWallSettings,
): PlacedCard[] {
  if (!posts.length) return [];

  const count = Math.min(CARD_COUNT[vp], posts.length);
  if (!count) return [];

  const rng = mulberry32(42);
  const positions = CARD_POSITIONS[vp];

  const placed: PlacedCard[] = [];
  for (let i = 0; i < count; i++) {
    const post = posts[i % posts.length];
    const base = positions[i % positions.length];

    const jitterX = (rng() - 0.5) * 6;
    const jitterY = (rng() - 0.5) * 6;

    const xPct = base.x + jitterX;
    const yPct = base.y + jitterY;

    const type = getCardType(post, i);
    const width = getCardWidth(type, vp);
    const rotation = (rng() - 0.5) * 2;
    const drift = (rng() - 0.5) * 6;
    const instanceId = `tile-${post.id}-${i}`;

    placed.push({
      post,
      cardIndex: i,
      config: {
        post,
        x: xPct,
        startY: yPct,
        endY: yPct,
        rotation,
        duration: 8,
        drift,
        type,
        width,
        instanceId,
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
    [posts, vp, settings],
  );
  const stars = useMemo(() => generateStars(getStarCount(vp), 7), [vp]);

  // ── Tile dimensions in pixels ──
  const dimsRef = useRef({ tileW: 0, tileH: 0, vpW: 0, vpH: 0 });
  const [dims, setDims] = useState({ tileW: 0, tileH: 0, vpW: 0, vpH: 0 });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    function compute() {
      const vpW = window.innerWidth;
      const vpH = window.innerHeight;
      const tileW = (TILE_W[vp] / 100) * vpW;
      const tileH = (TILE_H[vp] / 100) * vpH;
      dimsRef.current = { tileW, tileH, vpW, vpH };
      setDims({ tileW, tileH, vpW, vpH });
      setReady(true);
    }
    compute();
    window.addEventListener('resize', compute);
    return () => window.removeEventListener('resize', compute);
  }, [vp]);

  // ── Camera MotionValues (accumulate, never reset) ──
  const cameraX = useMotionValue(0);
  const cameraY = useMotionValue(0);

  // ── World transform (wrapped each frame) ──
  const worldX = useMotionValue(0);
  const worldY = useMotionValue(0);

  // Star parallax — 20% of world movement
  const starX = useTransform(worldX, (v) => v * 0.2);
  const starY = useTransform(worldY, (v) => v * 0.2);

  // Initialize camera so center of tile (0,0) is at viewport center
  useEffect(() => {
    if (dims.tileW === 0) return;
    const initX = (dims.tileW - dims.vpW) / 2;
    const initY = (dims.tileH - dims.vpH) / 2;
    cameraX.set(initX);
    cameraY.set(initY);
    worldX.set(-mod(initX, dims.tileW));
    worldY.set(-mod(initY, dims.tileH));
  }, [dims, cameraX, cameraY, worldX, worldY]);

  // ── Pause state ref ──
  const pausedRef = useRef(false);
  useEffect(() => { pausedRef.current = isPaused; }, [isPaused]);

  // ── Viewport ref for velocity lookup inside animation frame ──
  const vpRef = useRef(vp);
  useEffect(() => { vpRef.current = vp; }, [vp]);

  const reducedRef = useRef(prefersReducedMotion);
  useEffect(() => { reducedRef.current = prefersReducedMotion; }, [prefersReducedMotion]);

  // ── Single authoritative movement engine ──
  useAnimationFrame((_time, delta) => {
    const { tileW, tileH } = dimsRef.current;
    if (tileW <= 0 || tileH <= 0) return;

    if (!reducedRef.current && !pausedRef.current && !document.hidden) {
      const dt = Math.min(delta, 50) / 1000;
      cameraX.set(cameraX.get() + VEL_X[vpRef.current] * dt);
      cameraY.set(cameraY.get() + VEL_Y[vpRef.current] * dt);
    }

    worldX.set(-mod(cameraX.get(), tileW));
    worldY.set(-mod(cameraY.get(), tileH));
  });

  if (!placedCards.length) return null;

  return (
    <div
      className="relative w-full overflow-hidden"
      style={{ height: getCanvasHeight(vp) }}
    >
      {/* ── Star background — separate full-viewport layer ── */}
      <motion.div
        className="absolute pointer-events-none"
        style={{
          left: '-15%',
          top: '-15%',
          width: '130%',
          height: '130%',
          x: starX,
          y: starY,
        }}
      >
        {stars.map((s, i) => (
          <motion.div
            key={`star-${i}`}
            className="absolute rounded-full bg-white"
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size }}
            animate={s.twinkles ? { opacity: [0.03, 0.25, 0.03] } : { opacity: 0.08 }}
            transition={s.twinkles
              ? { duration: s.twinkleDur, repeat: Infinity, delay: s.twinkleDelay, ease: 'easeInOut' }
              : { duration: 0 }
            }
          />
        ))}
      </motion.div>

      {/* ── 3×3 tiled world ── */}
      {ready && dims.tileW > 0 && (
        <motion.div
          className="absolute"
          style={{
            left: -dims.tileW,
            top: -dims.tileH,
            width: dims.tileW * 3,
            height: dims.tileH * 3,
            x: worldX,
            y: worldY,
          }}
        >
          {TILES.map(([tx, ty]) => (
            <div
              key={`tile-${tx}-${ty}`}
              className="absolute"
              style={{
                left: (tx + 1) * dims.tileW,
                top: (ty + 1) * dims.tileH,
                width: dims.tileW,
                height: dims.tileH,
              }}
            >
              {placedCards.map((card) => {
                const c = card.config;
                const isCurrentlyOpen = openPostId === c.post.id;
                return (
                  <HelpWallFloatingCard
                    key={`${c.post.id}-${tx}-${ty}-${card.cardIndex}`}
                    config={c}
                    index={card.cardIndex}
                    liked={likedIds.has(c.post.id)}
                    onLike={() => onLike(c.post.id)}
                    onOpen={() => onOpen(c.post, card.cardIndex)}
                    isPaused={isPaused || isCurrentlyOpen}
                    layoutId={`hw-clone-${c.post.id}-${tx}-${ty}`}
                    onExitComplete={() => {}}
                    onProgress={() => {}}
                    staticMode
                  />
                );
              })}
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
}


export { HelpWallInfiniteCanvas }