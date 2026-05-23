'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { THIS_OR_THAT, BACKGROUNDS, randomFrom } from './ide-data';
import type { EmotionKey } from './ide-data';

interface ThisOrThatProps {
  onResult: (emotionKey: EmotionKey, message: string) => void;
  onBack: () => void;
}

type Step = 'choosing' | 'revealing';

export default function ThisOrThat({ onResult, onBack }: ThisOrThatProps) {
  const bgRef    = useRef(randomFrom(BACKGROUNDS));
  const pair     = useRef(randomFrom(THIS_OR_THAT));
  const [step, setStep]     = useState<Step>('choosing');
  const [chosen, setChosen] = useState<'a' | 'b' | null>(null);

  const p = pair.current;

  function handleChoose(side: 'a' | 'b') {
    if (step !== 'choosing') return;
    setChosen(side);
    setStep('revealing');
  }

  function handleContinue() {
    if (!chosen) return;
    const emotionKey = chosen === 'a' ? p.emotionKeyA : p.emotionKeyB;
    const reveal     = chosen === 'a' ? p.revealA : p.revealB;
    onResult(emotionKey as EmotionKey, reveal);
  }

  const chosenGlow   = chosen === 'a' ? p.glowA : p.glowB;
  const chosenLabel  = chosen === 'a' ? p.a : p.b;
  const chosenReveal = chosen === 'a' ? p.revealA : p.revealB;

  return (
    <div className="ide-screen">
      <motion.div
        className="ide-bg-image"
        style={{ backgroundImage: `url(${bgRef.current})` }}
        initial={{ scale: 1.06 }} animate={{ scale: 1.0 }}
        transition={{ duration: 14, ease: 'easeOut' }}
      />
      <div className="ide-bg-overlay ide-bg-overlay-deep" />

      {chosen && (
        <motion.div
          className="ide-wheel-ambient-glow"
          initial={{ opacity: 0 }} animate={{ opacity: 0.7 }}
          style={{ background: `radial-gradient(ellipse 70% 55% at 50% 50%, ${chosenGlow}25 0%, transparent 70%)` }}
        />
      )}

      <div className="ide-tot-inner">
        <motion.div className="ide-act-mini-header"
          initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <button className="ide-back-btn" onClick={onBack}>‹ Terug</button>
          <span className="ide-act-mini-title">🔥 This or That</span>
        </motion.div>

        <AnimatePresence mode="wait">
          {step === 'choosing' && (
            <motion.div
              key="choosing"
              className="ide-tot-choose-wrap"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.4 }}
            >
              <motion.p className="ide-tot-question"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >Wat kies jij?</motion.p>

              <div className="ide-tot-cards">
                {[
                  { side: 'a' as const, label: p.a,  glow: p.glowA },
                  { side: 'b' as const, label: p.b,  glow: p.glowB },
                ].map(({ side, label, glow }, i) => (
                  <motion.button
                    key={side}
                    className="ide-tot-card"
                    style={{ background: `${glow}10`, borderColor: `${glow}30` }}
                    initial={{ opacity: 0, x: side === 'a' ? -40 : 40, scale: 0.9 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    transition={{ delay: 0.3 + i * 0.1, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    whileHover={{
                      scale: 1.04, y: -6,
                      background: `${glow}20`, borderColor: `${glow}66`,
                      boxShadow: `0 16px 48px ${glow}33`,
                      transition: { duration: 0.2 }
                    }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => handleChoose(side)}
                  >
                    <motion.div
                      className="ide-tot-card-glow"
                      style={{ background: `radial-gradient(ellipse 80% 60% at 50% 0%, ${glow}25 0%, transparent 65%)` }}
                      animate={{ opacity: [0.4, 0.9, 0.4] }}
                      transition={{ duration: 2.5 + i, repeat: Infinity }}
                    />
                    <span className="ide-tot-card-label" style={{ color: glow }}>{label}</span>
                  </motion.button>
                ))}
              </div>

              <motion.div className="ide-tot-or-divider"
                initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 }}
              >OF</motion.div>
            </motion.div>
          )}

          {step === 'revealing' && chosen && (
            <motion.div
              key="revealing"
              className="ide-tot-reveal-wrap"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            >
              {/* Chosen label */}
              <motion.div
                className="ide-tot-chosen-badge"
                style={{ background: `${chosenGlow}18`, borderColor: `${chosenGlow}55`, color: chosenGlow }}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45 }}
              >
                Jij koos: {chosenLabel}
              </motion.div>

              {/* Reveal card */}
              <motion.div
                className="ide-tot-reveal-card"
                style={{
                  borderColor: `${chosenGlow}44`,
                  boxShadow: `0 0 56px ${chosenGlow}28`,
                  background: `radial-gradient(ellipse 80% 50% at 50% 0%, ${chosenGlow}18 0%, #0a0f1a 65%)`,
                }}
                initial={{ opacity: 0, y: 28, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.2, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                <motion.p
                  className="ide-tot-reveal-text"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45 }}
                >"{chosenReveal}"</motion.p>
              </motion.div>

              <motion.button
                className="ide-btn-primary"
                style={{ background: `linear-gradient(135deg, ${chosenGlow}cc, ${chosenGlow})`, color: '#04060a' }}
                whileTap={{ scale: 0.95 }} whileHover={{ scale: 1.03 }}
                onClick={handleContinue}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
              >Ontvang jouw bericht ›</motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
