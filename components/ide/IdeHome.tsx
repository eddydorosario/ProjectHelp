'use client';

import { motion } from 'framer-motion';
import { EMOTIONS, BACKGROUNDS, randomFrom } from './ide-data';
import type { EmotionKey } from './ide-data';
import { useRef } from 'react';

interface IdeHomeProps {
  staff: { name: string; city: string; team: string; event: string };
  onEmotion: (key: EmotionKey, bg: string) => void;
}

export default function IdeHome({ staff, onEmotion }: IdeHomeProps) {
  const bgRef = useRef(randomFrom(BACKGROUNDS));

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.07 } },
  };

  const item = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    show:  { opacity: 1, y: 0,  scale: 1,  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as [number,number,number,number] } },
  };

  return (
    <div className="ide-screen">
      {/* Cinematic BG */}
      <div
        className="ide-bg-image"
        style={{ backgroundImage: `url(${bgRef.current})` }}
      />
      <div className="ide-bg-overlay" />
      <div className="ide-orb ide-orb-home-1" />
      <div className="ide-orb ide-orb-home-2" />

      <div className="ide-home-inner">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="ide-home-header"
        >
          <div className="ide-logo-badge">IDE 💙</div>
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
              whileTap={{ scale: 0.93 }}
              whileHover={{ scale: 1.04, boxShadow: `0 0 28px ${emotion.glow}55` }}
              onClick={() => onEmotion(emotion.key, bgRef.current)}
              className="ide-emotion-btn"
              style={{ '--glow': emotion.glow } as React.CSSProperties}
            >
              <span className="ide-emotion-emoji">{emotion.emoji}</span>
              <span className="ide-emotion-label">{emotion.label}</span>
            </motion.button>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
