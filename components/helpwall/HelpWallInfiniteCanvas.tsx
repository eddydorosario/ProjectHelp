'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { HelpWallPost } from '@/lib/types';
import { HelpWallFloatingCard, type FloatingCardConfig } from './HelpWallFloatingCard';
import { getCardType, getCardWidth } from './card-types';
import {
  type HelpWallSettings,
  DEFAULT_HELPWALL_SETTINGS,
} from './useHelpWallSettings';

type Viewport = 'mobile' | 'tablet' | 'desktop';

// ── Tile height per viewport (tile width is always 100vw) ──
const TILE_H_CSS: Record<Viewport, string> = {
  mobile: '110vh',
  tablet: '105vh',
  desktop: '100vh',
};

const CANVAS_HEIGHT: Record<Viewport, string> = {
  mobile: '110vh',
  tablet: '105vh',
  desktop: '100vh',
};

// ── Cards per base tile ──
const CARD_COUNT: Record<Viewport, number> = {
  mobile: 5,
  tablet: 7,
  desktop: 9,
};

// ── Deterministic card positions (percentages inside one base tile) ──
const CARD_POSITIONS: Record<Viewport, { x: number; y: number }[]> = {
  mobile: [
    { x: 15, y: 15 },
    { x: 55, y: 12 },
    { x: 20, y: 48 },
    { x: 55, y: 52 },
    { x: 30, y: 82 },
  ],
  tablet: [
    { x: 12, y: 15 },
    { x: 55, y: 12 },
    { x: 80, y: 40 },
    { x: 20, y: 48 },
    { x: 55, y: 55 },
    { x: 25, y: 78 },
    { x: 75, y: 82 },
  ],
  desktop: [
    { x: 10, y: 15 },
    { x: 45, y: 10 },
    { x: 75, y: 18 },
    { x: 15, y: 45 },
    { x: 50, y: 50 },
    { x: 80, y: 55 },
    { x: 25, y: 75 },
    { x: 55, y: 80 },
    { x: 85, y: 85 },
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

function getDriftDuration(settings: HelpWallSettings): string {
  switch (settings.speed) {
    case 'slow':   return '46s';
    case 'fast':   return '24s';
    case 'custom': return `${Math.max(8, Math.min(120, settings.speedCustom))}s`;
    default:       return '34s';
  }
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

function placeCards(posts: HelpWallPost[], vp: Viewport): PlacedCard[] {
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

  const placedCards = useMemo(() => placeCards(posts, vp), [posts, vp]);
  const stars = useMemo(() => generateStars(getStarCount(vp), 7), [vp]);
  const driftDuration = getDriftDuration(settings);

  const [docHidden, setDocHidden] = useState(false);
  useEffect(() => {
    const onVis = () => setDocHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const shouldPause = isPaused || docHidden;

  if (!placedCards.length) return null;

  return (
    <div
      className="relative w-full overflow-hidden"
      style={{ height: CANVAS_HEIGHT[vp] }}
    >
      {/* ── Stars — separate fixed background layer, no world movement ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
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
      </div>

      {/* ── 3×3 tiled world — CSS animation drives ALL world movement ── */}
      {/* This is a plain div, NOT motion.div, so Framer Motion never overwrites its transform. */}
      <div
        className="helpwall-world-wrapper"
        style={{
          '--hw-tile-w': '100vw',
          '--hw-tile-h': TILE_H_CSS[vp],
          '--helpwall-drift-duration': driftDuration,
          animationPlayState:
            prefersReducedMotion || shouldPause ? 'paused' : 'running',
        } as React.CSSProperties}
      >
        {TILES.map(([tx, ty]) => (
          <div
            key={`tile-${tx}-${ty}`}
            className="helpwall-tile"
            style={{
              left: `calc(${tx + 1} * var(--hw-tile-w))`,
              top: `calc(${ty + 1} * var(--hw-tile-h))`,
              width: 'var(--hw-tile-w)',
              height: 'var(--hw-tile-h)',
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
      </div>
    </div>
  );
}


export { HelpWallInfiniteCanvas }