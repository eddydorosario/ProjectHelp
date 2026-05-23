'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { EMOTIONS } from './ide-data';
import type { EmotionKey } from './ide-data';
import { useState } from 'react';

interface MessageRevealProps {
  emotionKey: EmotionKey;
  message: string;
  bg: string;
  onViewCard: () => void;
  onReset: () => void;
}

export default function MessageReveal({ emotionKey, message, bg, onViewCard, onReset }: MessageRevealProps) {
  const emotion = EMOTIONS.find(e => e.key === emotionKey)!;
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="ide-screen">
      {/* BG with subtle cinematic zoom */}
      <motion.div
        className="ide-bg-image"
        style={{ backgroundImage: `url(${bg})` }}
        initial={{ scale: 1.06 }}
        animate={{ scale: 1.0 }}
        transition={{ duration: 10, ease: 'easeOut' }}
      />
      <div className="ide-bg-overlay ide-bg-overlay-deep" />

      {/* Pulsing ambient glow */}
      <motion.div
        className="ide-glow-spot"
        style={{ background: `radial-gradient(ellipse 60% 40% at 50% 50%, ${emotion.glow}2a 0%, transparent 70%)` }}
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: [0.6, 1, 0.6], scale: [0.9, 1.1, 0.9] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
      />

      <div className="ide-reveal-inner">
        {/* Emotion badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.7, y: -16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="ide-reveal-emotion-badge"
          style={{ borderColor: `${emotion.glow}66`, boxShadow: `0 0 24px ${emotion.glow}44` }}
        >
          <span className="ide-reveal-emotion-emoji">{emotion.emoji}</span>
          <span className="ide-reveal-emotion-name">{emotion.label}</span>
        </motion.div>

        {/* TAP-TO-REVEAL vs REVEALED card */}
        {!revealed ? (
          /* Tap prompt */
          <motion.button
            key="tap-prompt"
            initial={{ opacity: 0, y: 32, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.88 }}
            transition={{ delay: 0.25, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setRevealed(true)}
            className="ide-tap-card"
            style={{ '--glow': emotion.glow } as React.CSSProperties}
          >
            <motion.div
              className="ide-tap-ring"
              style={{ borderColor: `${emotion.glow}55` }}
              animate={{ scale: [1, 1.15, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.span
              className="ide-tap-emoji"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            >
              ✨
            </motion.span>
            <p className="ide-tap-label">Tik om je bericht te onthullen</p>
          </motion.button>
        ) : (
          /* Revealed message card */
          <motion.div
            key="message-card"
            initial={{ opacity: 0, y: 28, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="ide-glass-card"
            style={{ '--glow': emotion.glow } as React.CSSProperties}
          >
            {/* Pulsing inner glow */}
            <motion.div
              className="ide-card-glow"
              style={{ background: `radial-gradient(ellipse at 50% 0%, ${emotion.glow}20 0%, transparent 70%)` }}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            />

            <motion.div
              className="ide-card-emotion-icon"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              {emotion.emoji}
            </motion.div>

            <motion.p
              className="ide-message-text"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              "{message}"
            </motion.p>

            <motion.div
              className="ide-message-brand"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.55, duration: 0.4 }}
            >
              <Image src="/Logo_ide copy copy.png" alt="IDE" width={80} height={45} className="ide-message-brand-img" />
            </motion.div>
          </motion.div>
        )}

        {/* Action buttons — only shown after reveal */}
        {revealed && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.45 }}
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
        )}
      </div>
    </div>
  );
}
