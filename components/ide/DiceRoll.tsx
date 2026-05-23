'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DICE_FACES, BACKGROUNDS, randomFrom } from './ide-data';
import type { EmotionKey } from './ide-data';

interface DiceRollProps {
  onResult: (emotionKey: EmotionKey, message: string) => void;
  onBack: () => void;
}

const EMOTION_GLOWS: Record<string, string> = {
  blijdschap: '#FFD700', moe: '#6B9FD4', stress: '#F97316',
  hoop: '#EC4899', motivatie: '#EF4444', zelfvertrouwen: '#22D3EE', alleen: '#A78BFA',
};

const DOT_POSITIONS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[28, 28], [50, 50], [72, 72]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
  6: [[28, 22], [72, 22], [28, 50], [72, 50], [28, 78], [72, 78]],
};

function DiceFace({ value, glow }: { value: number; glow: string }) {
  const dots = DOT_POSITIONS[value] ?? [];
  return (
    <div className="ide-dice-face" style={{ boxShadow: `0 0 40px ${glow}55, 0 0 80px ${glow}22, inset 0 1px 0 rgba(255,255,255,0.08)` }}>
      {dots.map(([x, y], i) => (
        <div key={i} className="ide-dice-dot"
          style={{ left: `${x}%`, top: `${y}%`, background: glow, boxShadow: `0 0 8px ${glow}` }}
        />
      ))}
    </div>
  );
}

type Step = 'idle' | 'rolling' | 'slowing' | 'challenge' | 'done';

export default function DiceRoll({ onResult, onBack }: DiceRollProps) {
  const bgRef = useRef(randomFrom(BACKGROUNDS));
  const [step, setStep]         = useState<Step>('idle');
  const [displayVal, setDisplay] = useState(1);
  const [result, setResult]     = useState<typeof DICE_FACES[number] | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const glow = result ? (EMOTION_GLOWS[result.emotionKey] ?? '#62acff') : '#4a90d9';

  function handleRoll() {
    if (step !== 'idle') return;
    setStep('rolling');
    setResult(null);

    const face = randomFrom(DICE_FACES);
    let ticks = 0;
    const totalTicks = 22 + Math.floor(Math.random() * 8);

    intervalRef.current = setInterval(() => {
      ticks++;
      // Slow down interval progressively
      const delay = 60 + ticks * 5;
      clearInterval(intervalRef.current!);

      if (ticks >= totalTicks) {
        setDisplay(face.value);
        setStep('slowing');
        setTimeout(() => { setResult(face); setStep('challenge'); }, 900);
      } else {
        setDisplay(Math.floor(Math.random() * 6) + 1);
        if (ticks > totalTicks * 0.7) setStep('slowing');
        intervalRef.current = setInterval(() => {}, delay);
        // Re-trigger via setTimeout for variable speed
        setTimeout(() => {
          ticks++;
          setDisplay(prev => {
            if (ticks >= totalTicks) {
              setDisplay(face.value);
              setStep('slowing');
              setTimeout(() => { setResult(face); setStep('challenge'); }, 900);
              return face.value;
            }
            return Math.floor(Math.random() * 6) + 1;
          });
        }, delay);
      }
    }, 60);
  }

  // Cleaner rolling via recursive setTimeout
  function startRoll() {
    if (step !== 'idle') return;
    setStep('rolling');
    setResult(null);
    const face = randomFrom(DICE_FACES);
    let ticks = 0;
    const totalTicks = 20 + Math.floor(Math.random() * 6);

    function tick() {
      ticks++;
      const baseDelay = 55;
      const slowFactor = ticks > totalTicks * 0.65 ? Math.pow(1.08, ticks - Math.floor(totalTicks * 0.65)) : 1;
      const delay = baseDelay * slowFactor;

      if (ticks >= totalTicks) {
        setDisplay(face.value);
        if (ticks === totalTicks) setStep('slowing');
        if (ticks >= totalTicks + 2) {
          setResult(face);
          setStep('challenge');
          return;
        }
      } else {
        setDisplay(Math.floor(Math.random() * 6) + 1);
      }
      setTimeout(tick, Math.min(delay, 300));
    }
    setTimeout(tick, 60);
  }

  return (
    <div className="ide-screen">
      <motion.div
        className="ide-bg-image"
        style={{ backgroundImage: `url(${bgRef.current})` }}
        initial={{ scale: 1.06 }} animate={{ scale: 1.0 }}
        transition={{ duration: 12, ease: 'easeOut' }}
      />
      <div className="ide-bg-overlay ide-bg-overlay-deep" />

      {/* Glow intensifies when result is in */}
      <motion.div
        className="ide-wheel-ambient-glow"
        animate={{ opacity: step === 'challenge' ? 0.8 : step === 'rolling' ? 0.25 : 0.1 }}
        style={{ background: `radial-gradient(ellipse 60% 50% at 50% 50%, ${glow}28 0%, transparent 70%)` }}
      />

      <div className="ide-dice-inner">
        <motion.div className="ide-act-mini-header"
          initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <button className="ide-back-btn" onClick={onBack}>‹ Terug</button>
          <span className="ide-act-mini-title">🎲 Challenge dobbelaar</span>
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.p key={step} className="ide-dice-prompt"
            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {step === 'idle'      && 'Tik om te gooien'}
            {step === 'rolling'   && 'Gooien…'}
            {step === 'slowing'   && 'Bijna…'}
            {step === 'challenge' && result && `Jouw challenge voor vandaag:`}
            {step === 'done'      && 'Klaar!'}
          </motion.p>
        </AnimatePresence>

        {/* Dice */}
        <motion.div
          className="ide-dice-wrap"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          onClick={startRoll}
          style={{ cursor: step === 'idle' ? 'pointer' : 'default' }}
        >
          <motion.div
            animate={
              step === 'rolling'
                ? { rotate: [0, -18, 22, -12, 18, -8, 12, 0], scale: [1, 1.1, 0.94, 1.07, 0.97, 1.04, 1] }
                : step === 'slowing'
                ? { rotate: [0, -8, 8, -4, 4, 0], scale: [1, 1.06, 1] }
                : step === 'challenge'
                ? { scale: [1, 1.06, 1] }
                : { scale: [1, 1.02, 1] }
            }
            transition={
              step === 'rolling'
                ? { duration: 0.32, repeat: Infinity, ease: 'easeInOut' }
                : step === 'slowing'
                ? { duration: 0.55, repeat: 2 }
                : { duration: 3, repeat: Infinity, ease: 'easeInOut' }
            }
          >
            <DiceFace value={displayVal} glow={glow} />
          </motion.div>

          {step === 'idle' && (
            <motion.div className="ide-dice-tap-hint"
              animate={{ opacity: [0.45, 1, 0.45] }}
              transition={{ duration: 1.8, repeat: Infinity }}
            >Tik!</motion.div>
          )}
        </motion.div>

        {/* Challenge reveal */}
        <AnimatePresence>
          {step === 'challenge' && result && (
            <motion.div
              className="ide-dice-challenge-wrap"
              initial={{ opacity: 0, y: 28, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Challenge card */}
              <div className="ide-dice-challenge-card"
                style={{ borderColor: `${glow}44`, boxShadow: `0 0 40px ${glow}22`, background: `${glow}0c` }}
              >
                <motion.span
                  className="ide-dice-challenge-icon"
                  initial={{ scale: 0 }} animate={{ scale: [0, 1.3, 1] }}
                  transition={{ delay: 0.15, duration: 0.5 }}
                >{result.icon}</motion.span>
                <motion.p
                  className="ide-dice-challenge-text"
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                >{result.challenge}</motion.p>
                <motion.p
                  className="ide-dice-challenge-sub"
                  style={{ color: glow }}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  transition={{ delay: 0.55 }}
                >"{result.message}"</motion.p>
              </div>

              <motion.button
                className="ide-btn-primary"
                whileTap={{ scale: 0.95 }} whileHover={{ scale: 1.03 }}
                onClick={() => onResult(result.emotionKey as EmotionKey, result.message)}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
              >Ga verder ›</motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
