'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DICE_FACES, BACKGROUNDS, randomFrom } from './ide-data';
import type { EmotionKey } from './ide-data';

interface DiceRollProps {
  onResult: (emotionKey: EmotionKey, message: string) => void;
  onBack: () => void;
}

// Dot positions per face value
const DOT_POSITIONS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[25, 25], [75, 75]],
  3: [[25, 25], [50, 50], [75, 75]],
  4: [[25, 25], [75, 25], [25, 75], [75, 75]],
  5: [[25, 25], [75, 25], [50, 50], [25, 75], [75, 75]],
  6: [[25, 22], [75, 22], [25, 50], [75, 50], [25, 78], [75, 78]],
};

function DiceFace({ value, glow }: { value: number; glow: string }) {
  const dots = DOT_POSITIONS[value] ?? [];
  return (
    <div className="ide-dice-face" style={{ boxShadow: `0 0 40px ${glow}55, 0 0 80px ${glow}22, inset 0 1px 0 rgba(255,255,255,0.1)` }}>
      {dots.map(([x, y], i) => (
        <div
          key={i}
          className="ide-dice-dot"
          style={{ left: `${x}%`, top: `${y}%`, background: glow, boxShadow: `0 0 8px ${glow}` }}
        />
      ))}
    </div>
  );
}

export default function DiceRoll({ onResult, onBack }: DiceRollProps) {
  const bgRef = useRef(randomFrom(BACKGROUNDS));
  const [rolling, setRolling] = useState(false);
  const [result, setResult] = useState<typeof DICE_FACES[number] | null>(null);
  const [displayValue, setDisplayValue] = useState(1);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function handleRoll() {
    if (rolling || result) return;
    setRolling(true);
    setResult(null);

    const face = randomFrom(DICE_FACES);
    let ticks = 0;
    const totalTicks = 18 + Math.floor(Math.random() * 8);

    tickRef.current = setInterval(() => {
      ticks++;
      setDisplayValue(Math.floor(Math.random() * 6) + 1);
      if (ticks >= totalTicks) {
        clearInterval(tickRef.current!);
        setDisplayValue(face.value);
        setRolling(false);
        setResult(face);
      }
    }, 80 + ticks * 4);
  }

  const glowColor = result
    ? (DICE_FACES.find(f => f.value === result.value)?.emotionKey === 'blijdschap' ? '#FFD700'
      : result.emotionKey === 'moe' ? '#6B9FD4'
      : result.emotionKey === 'stress' ? '#F97316'
      : result.emotionKey === 'hoop' ? '#EC4899'
      : result.emotionKey === 'motivatie' ? '#EF4444'
      : result.emotionKey === 'zelfvertrouwen' ? '#22D3EE'
      : '#A78BFA')
    : '#4a90d9';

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

      <div className="ide-dice-inner">
        {/* Header */}
        <motion.div
          className="ide-act-mini-header"
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <button className="ide-back-btn" onClick={onBack}>‹ Terug</button>
          <span className="ide-act-mini-title">🎲 Dobbelsteen</span>
        </motion.div>

        {/* Prompt */}
        <motion.p
          className="ide-dice-prompt"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          {result ? 'Jouw uitdaging van vandaag:' : 'Tik om te gooien'}
        </motion.p>

        {/* Dice */}
        <motion.div
          className="ide-dice-wrap"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          onClick={handleRoll}
          style={{ cursor: rolling || result ? 'default' : 'pointer' }}
        >
          <motion.div
            animate={rolling
              ? { rotate: [0, -15, 20, -10, 15, -5, 8, 0], scale: [1, 1.08, 0.95, 1.05, 0.98, 1.03, 1] }
              : result
              ? { scale: [1, 1.06, 1] }
              : { scale: [1, 1.02, 1] }
            }
            transition={rolling
              ? { duration: 0.4, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 2.5, repeat: Infinity, ease: 'easeInOut' }
            }
          >
            <DiceFace value={displayValue} glow={glowColor} />
          </motion.div>

          {!rolling && !result && (
            <motion.div
              className="ide-dice-tap-hint"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.8, repeat: Infinity }}
            >
              Tik!
            </motion.div>
          )}
        </motion.div>

        {/* Result */}
        <AnimatePresence>
          {result && (
            <motion.div
              className="ide-dice-result"
              initial={{ opacity: 0, y: 24, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <div
                className="ide-dice-result-card"
                style={{ borderColor: `${glowColor}44`, boxShadow: `0 0 32px ${glowColor}22` }}
              >
                <p className="ide-dice-message">"{result.message}"</p>
              </div>

              <motion.button
                className="ide-btn-primary"
                whileTap={{ scale: 0.95 }}
                whileHover={{ scale: 1.03 }}
                onClick={() => onResult(result.emotionKey, result.message)}
              >
                Ga verder
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
