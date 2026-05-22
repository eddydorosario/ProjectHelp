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
      <div className="ide-bg-image" style={{ backgroundImage: `url(${bg})` }} />
      <div className="ide-bg-overlay ide-bg-overlay-deep" />

      <motion.div
        initial={{ opacity: 0, scale: 0.93 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="ide-share-wrapper"
      >
        {/* Story-format card */}
        <div
          className="ide-share-card"
          style={{ '--glow': emotion.glow } as React.CSSProperties}
        >
          {/* Top bar */}
          <div className="ide-share-topbar">
            <div className="ide-share-logo">IDE 💙</div>
            <div
              className="ide-share-emotion-pill"
              style={{ borderColor: `${emotion.glow}88`, color: emotion.glow }}
            >
              {emotion.emoji} {emotion.label}
            </div>
          </div>

          {/* Quote */}
          <div className="ide-share-quote-area">
            <div className="ide-share-quote-mark">"</div>
            <p className="ide-share-quote-text">{message}</p>
          </div>

          {/* Bottom brand */}
          <div className="ide-share-bottom">
            <div className="ide-share-divider" style={{ background: emotion.glow }} />
            <p className="ide-share-brand-line">by Project HELP</p>
            <p className="ide-share-tagline">projecthelp.nl</p>
          </div>
        </div>

        {/* Action buttons */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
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
