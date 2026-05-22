'use client';

import { motion, AnimatePresence } from 'framer-motion';

interface IdleCountdownProps {
  secondsLeft: number;
  onCancel: () => void;
}

export default function IdleCountdown({ secondsLeft, onCancel }: IdleCountdownProps) {
  const progress = secondsLeft / 20; // fraction remaining (assumes 20s countdown)

  return (
    <motion.div
      className="ide-countdown-root"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="ide-countdown-bar-track">
        <motion.div
          className="ide-countdown-bar-fill"
          initial={{ scaleX: 1 }}
          animate={{ scaleX: progress }}
          transition={{ duration: 1, ease: 'linear' }}
          style={{ transformOrigin: 'left' }}
        />
      </div>
      <div className="ide-countdown-row">
        <span className="ide-countdown-text">
          Nieuwe deelnemer over <strong>{secondsLeft}s</strong>
        </span>
        <button className="ide-countdown-cancel" onClick={onCancel}>
          Blijf hier
        </button>
      </div>
    </motion.div>
  );
}
