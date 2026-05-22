'use client';

import { motion } from 'framer-motion';
import { EMOTIONS } from './ide-data';
import type { EmotionKey } from './ide-data';

interface MessageRevealProps {
  emotionKey: EmotionKey;
  message: string;
  bg: string;
  onViewCard: () => void;
  onReset: () => void;
}

export default function MessageReveal({ emotionKey, message, bg, onViewCard, onReset }: MessageRevealProps) {
  const emotion = EMOTIONS.find(e => e.key === emotionKey)!;

  return (
    <div className="ide-screen">
      {/* BG */}
      <div className="ide-bg-image" style={{ backgroundImage: `url(${bg})` }} />
      <div className="ide-bg-overlay ide-bg-overlay-deep" />
      <motion.div
        className="ide-glow-spot"
        style={{ background: `radial-gradient(ellipse at center, ${emotion.glow}33 0%, transparent 70%)` }}
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
      />

      <div className="ide-reveal-inner">
        {/* Emotion badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="ide-reveal-emotion-badge"
          style={{ borderColor: `${emotion.glow}66`, boxShadow: `0 0 24px ${emotion.glow}44` }}
        >
          <span className="ide-reveal-emotion-emoji">{emotion.emoji}</span>
          <span className="ide-reveal-emotion-name">{emotion.label}</span>
        </motion.div>

        {/* Message card */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.25, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="ide-glass-card"
        >
          <p className="ide-message-text">"{message}"</p>
          <p className="ide-message-brand">IDE 💙 by Project HELP</p>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="ide-reveal-actions"
        >
          <motion.button
            whileTap={{ scale: 0.95 }}
            whileHover={{ scale: 1.03 }}
            onClick={onViewCard}
            className="ide-btn-primary"
          >
            Bekijk kaart
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.95 }}
            whileHover={{ scale: 1.03 }}
            onClick={onReset}
            className="ide-btn-ghost"
          >
            Nieuwe persoon
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
