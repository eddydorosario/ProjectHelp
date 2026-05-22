'use client';

import { motion } from 'framer-motion';
import { EMOTIONS } from './ide-data';
import type { EmotionKey } from './ide-data';

interface ShareCardProps {
  emotionKey: EmotionKey;
  message: string;
  bg: string;
  onBack: () => void;
  onReset: () => void;
}

export default function ShareCard({ emotionKey, message, bg, onBack, onReset }: ShareCardProps) {
  const emotion = EMOTIONS.find(e => e.key === emotionKey)!;

  return (
    <div className="ide-screen">
      {/* Cinematic BG */}
      <motion.div
        className="ide-bg-image"
        style={{ backgroundImage: `url(${bg})` }}
        initial={{ scale: 1.05 }}
        animate={{ scale: 1.0 }}
        transition={{ duration: 8, ease: 'easeOut' }}
      />
      <div className="ide-bg-overlay ide-bg-overlay-deep" />

      {/* Edge glow matching emotion */}
      <motion.div
        className="ide-share-edge-glow"
        style={{ background: `radial-gradient(ellipse 80% 50% at 50% 100%, ${emotion.glow}22 0%, transparent 70%)` }}
        animate={{ opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="ide-share-wrapper"
      >
        {/* Story-format card */}
        <div
          className="ide-share-card"
          style={{
            '--glow': emotion.glow,
            boxShadow: `0 0 0 1px ${emotion.glow}28, 0 24px 64px rgba(0,0,0,0.55), 0 0 80px ${emotion.glow}18`,
          } as React.CSSProperties}
        >
          {/* Layered card background */}
          <div className="ide-share-card-bg" style={{ backgroundImage: `url(${bg})` }} />
          <div className="ide-share-card-overlay" style={{ background: `linear-gradient(160deg, rgba(4,6,10,0.7) 0%, rgba(4,6,10,0.5) 40%, rgba(4,6,10,0.82) 100%)` }} />
          <motion.div
            className="ide-share-card-glow"
            style={{ background: `radial-gradient(ellipse 70% 40% at 50% 80%, ${emotion.glow}28 0%, transparent 70%)` }}
            animate={{ opacity: [0.5, 0.9, 0.5] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* Card content */}
          <div className="ide-share-card-content">
            {/* Top bar */}
            <motion.div
              className="ide-share-topbar"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.45 }}
            >
              <div className="ide-share-logo">IDE 💙</div>
              <div
                className="ide-share-emotion-pill"
                style={{ borderColor: `${emotion.glow}88`, color: emotion.glow, background: `${emotion.glow}18` }}
              >
                {emotion.emoji} {emotion.label}
              </div>
            </motion.div>

            {/* Quote center */}
            <motion.div
              className="ide-share-quote-area"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="ide-share-quote-mark" style={{ color: `${emotion.glow}44` }}>"</div>
              <p className="ide-share-quote-text">{message}</p>
              <div className="ide-share-quote-mark ide-share-quote-mark-close" style={{ color: `${emotion.glow}44` }}>"</div>
            </motion.div>

            {/* Bottom brand */}
            <motion.div
              className="ide-share-bottom"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.55, duration: 0.4 }}
            >
              <div className="ide-share-divider" style={{ background: `linear-gradient(90deg, transparent, ${emotion.glow}, transparent)` }} />
              <p className="ide-share-brand-line">by Project HELP</p>
              <p className="ide-share-tagline">projecthelp.nl</p>
            </motion.div>
          </div>
        </div>

        {/* Action buttons */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.4 }}
          className="ide-share-actions"
        >
          <motion.button
            whileTap={{ scale: 0.95 }}
            whileHover={{ scale: 1.03 }}
            onClick={onBack}
            className="ide-btn-ghost"
          >
            Terug
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.95 }}
            whileHover={{ scale: 1.03 }}
            onClick={onReset}
            className="ide-btn-primary"
          >
            Nieuwe persoon
          </motion.button>
        </motion.div>
      </motion.div>
    </div>
  );
}
