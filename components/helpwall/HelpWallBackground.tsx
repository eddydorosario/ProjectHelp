'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { MotionValue } from 'framer-motion';
import type { HelpWallStars } from './useHelpWallSettings';

export function HelpWallBackground({
  starsY,
  starsMode = 'subtle',
}: {
  starsY: MotionValue<string>;
  starsMode?: HelpWallStars;
}) {
  // Star count depends on mode + screen size (fewer on mobile)
  const starCount = useMemo(() => {
    if (starsMode === 'off') return 0;
    if (typeof window !== 'undefined' && window.innerWidth < 640) {
      return starsMode === 'visible' ? 25 : 15;
    }
    return starsMode === 'visible' ? 70 : 45;
  }, [starsMode]);

  const stars = useMemo(() => Array.from({ length: starCount }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: 0.6 + Math.random() * 0.8,
    dur: 5 + Math.random() * 8,
    delay: Math.random() * 10,
    twinkles: Math.random() < 0.3, // only ~30% of stars twinkle
  })), [starCount]);

  // Drifters and orbs stay very subtle regardless of mode
  const drifterCount = starsMode === 'off' ? 0 : starsMode === 'visible' ? 8 : 6;
  const orbCount = starsMode === 'off' ? 0 : 3;

  const drifters = useMemo(() => Array.from({ length: drifterCount }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: 1 + Math.random() * 1.2,
    dur: 30 + Math.random() * 30,
    delay: Math.random() * 20,
    dx: (Math.random() - 0.5) * 12,
    dy: (Math.random() - 0.5) * 8,
  })), [drifterCount]);

  const orbs = useMemo(() => Array.from({ length: orbCount }, (_, i) => ({
    id: i,
    x: 15 + Math.random() * 70,
    y: 10 + Math.random() * 80,
    size: 3 + Math.random() * 4,
    dur: 12 + Math.random() * 10,
    delay: Math.random() * 14,
  })), [orbCount]);

  const baseOpacity = starsMode === 'visible' ? 0.5 : 0.35;
  const twinkleMax = starsMode === 'visible' ? 0.55 : 0.35;

  return (
    <motion.div className="fixed inset-0 z-0 overflow-hidden bg-[#030508]" style={{ y: starsY }}>
      {/* Warm amber glow — top center, very soft */}
      <motion.div
        className="absolute -top-40 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, rgba(255,209,0,0.035) 0%, rgba(234,108,10,0.015) 40%, transparent 70%)' }}
        animate={{ scale: [1, 1.06, 1], opacity: [0.6, 0.95, 0.6] }}
        transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Deep blue — bottom right */}
      <motion.div
        className="absolute -bottom-40 -right-40 w-[800px] h-[600px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, rgba(30,64,175,0.03) 0%, transparent 65%)' }}
        animate={{ scale: [1, 1.08, 1], opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut', delay: 8 }}
      />

      {/* Warm ember — bottom left */}
      <motion.div
        className="absolute -bottom-20 -left-32 w-[600px] h-[450px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, rgba(249,115,22,0.022) 0%, transparent 60%)' }}
        animate={{ scale: [1, 1.1, 1], opacity: [0.35, 0.65, 0.35] }}
        transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut', delay: 12 }}
      />

      {/* Tiny distant stars — barely visible, gentle twinkle */}
      {stars.map(s => (
        <motion.div
          key={`s-${s.id}`}
          className="absolute rounded-full bg-white"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size }}
          animate={s.twinkles ? { opacity: [0.05, twinkleMax, 0.05] } : { opacity: baseOpacity * 0.3 }}
          transition={s.twinkles
            ? { duration: s.dur, repeat: Infinity, delay: s.delay, ease: 'easeInOut' }
            : { duration: 0 }
          }
        />
      ))}

      {/* Slow drifting particles — like dust in light */}
      {drifters.map(d => (
        <motion.div
          key={`d-${d.id}`}
          className="absolute rounded-full bg-white"
          style={{ left: `${d.x}%`, top: `${d.y}%`, width: d.size, height: d.size }}
          animate={{
            opacity: [0.08, 0.5, 0.08],
            x: [0, d.dx, 0],
            y: [0, d.dy, 0],
          }}
          transition={{
            opacity: { duration: d.dur * 0.3, repeat: Infinity, delay: d.delay, ease: 'easeInOut' },
            x: { duration: d.dur, repeat: Infinity, delay: d.delay, ease: 'easeInOut' },
            y: { duration: d.dur * 0.8, repeat: Infinity, delay: d.delay * 0.5, ease: 'easeInOut' },
          }}
        />
      ))}

      {/* Soft glow orbs — very subtle, blurred */}
      {orbs.map(o => (
        <motion.div
          key={`o-${o.id}`}
          className="absolute rounded-full pointer-events-none"
          style={{
            left: `${o.x}%`, top: `${o.y}%`,
            width: o.size * 4, height: o.size * 4,
            background: 'radial-gradient(circle, rgba(255,255,255,0.08) 0%, transparent 70%)',
          }}
          animate={{ opacity: [0.04, 0.14, 0.04], scale: [1, 1.4, 1] }}
          transition={{ duration: o.dur, repeat: Infinity, delay: o.delay, ease: 'easeInOut' }}
        />
      ))}
    </motion.div>
  );
}
