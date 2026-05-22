'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FLIP_CARDS, BACKGROUNDS, EMOTIONS, randomFrom } from './ide-data';
import type { EmotionKey } from './ide-data';

interface FlipCardProps {
  onResult: (emotionKey: EmotionKey, message: string) => void;
  onBack: () => void;
}

export default function FlipCard({ onResult, onBack }: FlipCardProps) {
  const bgRef = useRef(randomFrom(BACKGROUNDS));
  const cardData = useRef(randomFrom(FLIP_CARDS));
  const [flipped, setFlipped] = useState(false);
  const emotion = EMOTIONS.find(e => e.key === cardData.current.emotionKey)!;

  function handleFlip() {
    if (!flipped) setFlipped(true);
  }

  return (
    <div className="ide-screen">
      <motion.div
        className="ide-bg-image"
        style={{ backgroundImage: `url(${bgRef.current})` }}
        initial={{ scale: 1.06 }}
        animate={{ scale: 1.0 }}
        transition={{ duration: 12, ease: 'easeOut' }}
      />
      <div className="ide-bg-overlay ide-bg-overlay-deep" />

      {/* Ambient glow pulse when flipped */}
      <AnimatePresence>
        {flipped && (
          <motion.div
            className="ide-glow-spot"
            style={{ background: `radial-gradient(ellipse 60% 40% at 50% 50%, ${emotion.glow}28 0%, transparent 70%)` }}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: [0.5, 1, 0.5], scale: [0.9, 1.1, 0.9] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
      </AnimatePresence>

      <div className="ide-flip-inner">
        {/* Header */}
        <motion.div
          className="ide-act-mini-header"
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <button className="ide-back-btn" onClick={onBack}>‹ Terug</button>
          <span className="ide-act-mini-title">🃏 Mysterie kaart</span>
        </motion.div>

        {/* Prompt */}
        <motion.p
          className="ide-flip-prompt"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          {flipped ? 'Jouw boodschap:' : 'Tik op de kaart om te onthullen'}
        </motion.p>

        {/* 3D flip card */}
        <motion.div
          className="ide-flip-scene"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          onClick={handleFlip}
          style={{ cursor: flipped ? 'default' : 'pointer' }}
        >
          <motion.div
            className="ide-flip-card-3d"
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Front (face down) */}
            <div
              className="ide-flip-face ide-flip-front"
              style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
            >
              <motion.div
                className="ide-flip-front-glow"
                animate={{ opacity: [0.3, 0.7, 0.3] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
              />
              <div className="ide-flip-front-content">
                <motion.span
                  className="ide-flip-mystery-icon"
                  animate={{ scale: [1, 1.08, 1], rotate: [0, 2, -2, 0] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                >
                  🃏
                </motion.span>
                <span className="ide-flip-tap-hint">Tik om te onthullen</span>

                {/* Decorative dots pattern */}
                <div className="ide-flip-dots" aria-hidden>
                  {[...Array(12)].map((_, i) => (
                    <div key={i} className="ide-flip-dot-sm" />
                  ))}
                </div>
              </div>
            </div>

            {/* Back (revealed) */}
            <div
              className="ide-flip-face ide-flip-back"
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
                borderColor: `${emotion.glow}55`,
                boxShadow: `0 0 48px ${emotion.glow}33`,
              }}
            >
              <motion.div
                className="ide-flip-back-glow"
                style={{ background: `radial-gradient(ellipse at 50% 0%, ${emotion.glow}22 0%, transparent 70%)` }}
                animate={{ opacity: [0.4, 0.9, 0.4] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              />
              <div className="ide-flip-back-content">
                <span className="ide-flip-back-emoji">{emotion.emoji}</span>
                <p className="ide-flip-back-quote">"{cardData.current.quote}"</p>
                <span className="ide-flip-back-brand">IDE 💙 by Project HELP</span>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* CTA after reveal */}
        <AnimatePresence>
          {flipped && (
            <motion.button
              className="ide-btn-primary"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.5, duration: 0.45 }}
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: 1.03 }}
              onClick={() => onResult(cardData.current.emotionKey, cardData.current.quote)}
            >
              Bewaar dit moment
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
