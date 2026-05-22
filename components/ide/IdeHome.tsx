'use client';

import { motion, useAnimationFrame } from 'framer-motion';
import { EMOTIONS, BACKGROUNDS, randomFrom } from './ide-data';
import type { EmotionKey } from './ide-data';
import { useRef, useState, useEffect } from 'react';

interface IdeHomeProps {
  staff: { name: string; city: string; team: string; event: string };
  onEmotion: (key: EmotionKey, bg: string) => void;
}

// Lightweight ambient particles — pure CSS + Framer Motion, no canvas
interface Particle { id: number; x: number; size: number; delay: number; duration: number; }

function AmbientParticles() {
  const [particles] = useState<Particle[]>(() =>
    Array.from({ length: 18 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      size: 2 + Math.random() * 3,
      delay: Math.random() * 6,
      duration: 7 + Math.random() * 8,
    }))
  );

  return (
    <div className="ide-particles" aria-hidden>
      {particles.map(p => (
        <motion.div
          key={p.id}
          className="ide-particle"
          style={{ left: `${p.x}%`, width: p.size, height: p.size }}
          initial={{ y: '110vh', opacity: 0 }}
          animate={{ y: '-10vh', opacity: [0, 0.55, 0.55, 0] }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      ))}
    </div>
  );
}

export default function IdeHome({ staff, onEmotion }: IdeHomeProps) {
  const bgRef = useRef(randomFrom(BACKGROUNDS));

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.06 } },
  };

  const item = {
    hidden: { opacity: 0, y: 24, scale: 0.93 },
    show: {
      opacity: 1, y: 0, scale: 1,
      transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as [number,number,number,number] },
    },
  };

  return (
    <div className="ide-screen">
      {/* Cinematic BG with slow scale animation */}
      <motion.div
        className="ide-bg-image"
        style={{ backgroundImage: `url(${bgRef.current})` }}
        initial={{ scale: 1.08 }}
        animate={{ scale: 1.0 }}
        transition={{ duration: 14, ease: 'easeOut' }}
      />
      <div className="ide-bg-overlay" />

      {/* Ambient floating gradient orbs */}
      <motion.div
        className="ide-orb ide-orb-home-1"
        animate={{ x: [0, 30, 0], y: [0, -20, 0], scale: [1, 1.1, 1] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="ide-orb ide-orb-home-2"
        animate={{ x: [0, -20, 0], y: [0, 25, 0], scale: [1, 1.08, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
      />
      <motion.div
        className="ide-orb ide-orb-home-3"
        animate={{ x: [0, 15, 0], y: [0, -30, 0], scale: [1, 1.12, 1] }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut', delay: 5 }}
      />

      {/* Floating particles */}
      <AmbientParticles />

      <div className="ide-home-inner">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="ide-home-header"
        >
          <motion.div
            className="ide-logo-badge"
            animate={{ textShadow: ['0 0 20px rgba(100,160,255,0.3)', '0 0 40px rgba(100,160,255,0.6)', '0 0 20px rgba(100,160,255,0.3)'] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            IDE 💙
          </motion.div>
          <p className="ide-home-subtitle">Kies wat vandaag bij jou past.</p>
          <p className="ide-home-staff">{staff.name} · {staff.city}</p>
        </motion.div>

        {/* Emotion grid */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="ide-emotion-grid"
        >
          {EMOTIONS.map(emotion => (
            <motion.button
              key={emotion.key}
              variants={item}
              whileTap={{ scale: 0.91, transition: { duration: 0.1 } }}
              whileHover={{
                scale: 1.05,
                borderColor: `${emotion.glow}66`,
                boxShadow: `0 0 0 1px ${emotion.glow}33, 0 8px 32px ${emotion.glow}44`,
                background: `rgba(255,255,255,0.1)`,
                transition: { duration: 0.2 },
              }}
              onClick={() => onEmotion(emotion.key, bgRef.current)}
              className="ide-emotion-btn"
              style={{ '--glow': emotion.glow } as React.CSSProperties}
            >
              <motion.span
                className="ide-emotion-emoji"
                whileHover={{ scale: 1.15, rotate: [-2, 2, 0] }}
                transition={{ duration: 0.3 }}
              >
                {emotion.emoji}
              </motion.span>
              <span className="ide-emotion-label">{emotion.label}</span>
            </motion.button>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
