'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { MotionValue } from 'framer-motion';

export function HelpWallBackground({ starsY }: { starsY: MotionValue<string> }) {
  const layer1 = useMemo(() => Array.from({ length: 160 }, (_, i) => ({
    id: i, x: Math.random() * 100, y: Math.random() * 100,
    size: 0.8 + Math.random() * 0.6,
    dur: 4 + Math.random() * 6,
    delay: Math.random() * 8,
  })), []);

  const layer2 = useMemo(() => Array.from({ length: 60 }, (_, i) => ({
    id: i, x: Math.random() * 100, y: Math.random() * 100,
    size: 1.2 + Math.random() * 1.0,
    dur: 6 + Math.random() * 8,
    delay: Math.random() * 10,
    dx: (Math.random() - 0.5) * 18,
    dy: (Math.random() - 0.5) * 10,
    driftDur: 25 + Math.random() * 30,
  })), []);

  const layer3 = useMemo(() => Array.from({ length: 12 }, (_, i) => ({
    id: i, x: 10 + Math.random() * 80, y: 10 + Math.random() * 80,
    size: 2 + Math.random() * 3,
    dur: 8 + Math.random() * 10,
    delay: Math.random() * 12,
  })), []);

  const dustParticles = useMemo(() => Array.from({ length: 30 }, (_, i) => ({
    id: i, x: Math.random() * 100, y: 15 + Math.random() * 70,
    dur: 40 + Math.random() * 40, delay: Math.random() * 30,
  })), []);

  return (
    <motion.div className="fixed inset-0 z-0 overflow-hidden bg-[#030508]" style={{ y: starsY }}>

      {/* Nebula: amber top-center (main hero glow) */}
      <motion.div
        className="absolute -top-48 left-1/2 -translate-x-1/2 w-[1100px] h-[700px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, rgba(255,209,0,0.048) 0%, rgba(234,108,10,0.022) 38%, transparent 68%)' }}
        animate={{ scale: [1, 1.07, 1], opacity: [0.65, 1, 0.65] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Nebula: deep blue bottom-right */}
      <motion.div
        className="absolute -bottom-32 -right-48 w-[900px] h-[700px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, rgba(30,64,175,0.05) 0%, rgba(59,130,246,0.025) 40%, transparent 68%)' }}
        animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0.85, 0.5] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut', delay: 6 }}
      />

      {/* Nebula: subtle purple mid-right */}
      <motion.div
        className="absolute top-1/3 -right-24 w-[600px] h-[500px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, rgba(88,28,135,0.035) 0%, transparent 60%)' }}
        animate={{ scale: [1, 1.12, 1], opacity: [0.3, 0.65, 0.3] }}
        transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut', delay: 14 }}
      />

      {/* Nebula: warm ember bottom-left */}
      <motion.div
        className="absolute -bottom-16 -left-32 w-[700px] h-[500px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, rgba(249,115,22,0.03) 0%, transparent 62%)' }}
        animate={{ scale: [1, 1.14, 1], opacity: [0.4, 0.75, 0.4] }}
        transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut', delay: 10 }}
      />

      {/* Layer 1 – distant tiny stars */}
      {layer1.map(s => (
        <motion.div
          key={`l1-${s.id}`}
          className="absolute rounded-full bg-white"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size }}
          animate={{ opacity: [0.08, 0.45, 0.08] }}
          transition={{ duration: s.dur, repeat: Infinity, delay: s.delay, ease: 'easeInOut' }}
        />
      ))}

      {/* Layer 2 – medium drifting stars */}
      {layer2.map(s => (
        <motion.div
          key={`l2-${s.id}`}
          className="absolute rounded-full bg-white"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size }}
          animate={{
            opacity: [0.12, 0.7, 0.12],
            x: [0, s.dx, 0],
            y: [0, s.dy, 0],
          }}
          transition={{
            opacity: { duration: s.dur, repeat: Infinity, delay: s.delay, ease: 'easeInOut' },
            x: { duration: s.driftDur, repeat: Infinity, delay: s.delay, ease: 'easeInOut' },
            y: { duration: s.driftDur * 0.75, repeat: Infinity, delay: s.delay * 0.5, ease: 'easeInOut' },
          }}
        />
      ))}

      {/* Layer 3 – foreground blurred glow orbs */}
      {layer3.map(s => (
        <motion.div
          key={`l3-${s.id}`}
          className="absolute rounded-full pointer-events-none"
          style={{
            left: `${s.x}%`, top: `${s.y}%`,
            width: s.size * 3, height: s.size * 3,
            background: 'radial-gradient(circle, rgba(255,255,255,0.12) 0%, transparent 70%)',
            filter: 'blur(3px)',
          }}
          animate={{ opacity: [0.06, 0.22, 0.06], scale: [1, 1.5, 1] }}
          transition={{ duration: s.dur, repeat: Infinity, delay: s.delay, ease: 'easeInOut' }}
        />
      ))}

      {/* Dust particles (tiny horizontal-drifting specs) */}
      {dustParticles.map(p => (
        <motion.div
          key={`dp-${p.id}`}
          className="absolute rounded-full bg-white/20"
          style={{ top: `${p.y}%`, width: 1, height: 1 }}
          animate={{ x: [`${p.x}vw`, `${(p.x + 8) % 100}vw`], opacity: [0, 0.18, 0] }}
          transition={{ duration: p.dur, repeat: Infinity, delay: p.delay, ease: 'linear' }}
        />
      ))}
    </motion.div>
  );
}
