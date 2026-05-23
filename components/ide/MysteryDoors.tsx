'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MYSTERY_DOORS, BACKGROUNDS, randomFrom } from './ide-data';
import type { EmotionKey } from './ide-data';

interface MysteryDoorsProps {
  onResult: (emotionKey: EmotionKey, message: string) => void;
  onBack: () => void;
}

type Step = 'select' | 'opening' | 'revealed';

export default function MysteryDoors({ onResult, onBack }: MysteryDoorsProps) {
  const bgRef    = useRef(randomFrom(BACKGROUNDS));
  const [step, setStep]     = useState<Step>('select');
  const [chosen, setChosen] = useState<number | null>(null);

  const door = chosen !== null ? MYSTERY_DOORS[chosen] : null;

  function handleSelect(idx: number) {
    if (step !== 'select') return;
    setChosen(idx);
    setStep('opening');
    setTimeout(() => setStep('revealed'), 1100);
  }

  function handleContinue() {
    if (!door) return;
    onResult(door.emotionKey as EmotionKey, door.reveal);
  }

  return (
    <div className="ide-screen">
      <motion.div
        className="ide-bg-image"
        style={{ backgroundImage: `url(${bgRef.current})` }}
        initial={{ scale: 1.06 }} animate={{ scale: 1.0 }}
        transition={{ duration: 14, ease: 'easeOut' }}
      />
      <div className="ide-bg-overlay ide-bg-overlay-deep" />

      {door && step !== 'select' && (
        <motion.div
          className="ide-wheel-ambient-glow"
          initial={{ opacity: 0 }} animate={{ opacity: step === 'revealed' ? 0.9 : 0.4 }}
          transition={{ duration: 0.8 }}
          style={{ background: `radial-gradient(ellipse 70% 55% at 50% 50%, ${door.glow}30 0%, transparent 70%)` }}
        />
      )}

      <div className="ide-doors-inner">
        <motion.div className="ide-act-mini-header"
          initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <button className="ide-back-btn" onClick={onBack}>‹ Terug</button>
          <span className="ide-act-mini-title">🚪 Mystery Deuren</span>
        </motion.div>

        <AnimatePresence mode="wait">
          {step === 'select' && (
            <motion.div
              key="select"
              className="ide-doors-select-wrap"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.4 }}
            >
              <motion.p className="ide-doors-prompt"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >Kies een deur. Elke deur draagt een andere energie.</motion.p>

              <div className="ide-doors-grid">
                {MYSTERY_DOORS.map((d, i) => (
                  <motion.button
                    key={d.id}
                    className="ide-door-card"
                    style={{ background: d.gradient }}
                    initial={{ opacity: 0, y: 40, scale: 0.88 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: 0.15 + i * 0.12, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    whileHover={{
                      scale: 1.04, y: -8,
                      boxShadow: `0 20px 56px ${d.glow}44, 0 0 0 1px ${d.glow}44`,
                      transition: { duration: 0.2 }
                    }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => handleSelect(i)}
                  >
                    {/* Door frame */}
                    <div className="ide-door-frame" style={{ borderColor: `${d.glow}55` }}>
                      {/* Door top arc */}
                      <div className="ide-door-arch" style={{ background: `${d.glow}22`, borderColor: `${d.glow}44` }} />
                      {/* Door knob */}
                      <motion.div
                        className="ide-door-knob"
                        style={{ background: d.glow, boxShadow: `0 0 12px ${d.glow}88` }}
                        animate={{ scale: [1, 1.12, 1] }}
                        transition={{ duration: 2 + i * 0.5, repeat: Infinity }}
                      />
                    </div>

                    <motion.div
                      className="ide-door-glow-ring"
                      style={{ background: `radial-gradient(ellipse 80% 50% at 50% 100%, ${d.glow}22 0%, transparent 70%)` }}
                      animate={{ opacity: [0.4, 0.9, 0.4] }}
                      transition={{ duration: 2.5 + i * 0.4, repeat: Infinity }}
                    />

                    <div className="ide-door-label">
                      <div className="ide-door-name" style={{ color: d.glow }}>{d.label}</div>
                      <div className="ide-door-energy">{d.energy}</div>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 'opening' && door && (
            <motion.div
              key="opening"
              className="ide-doors-opening-wrap"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            >
              {/* Opening animation — single door expanding */}
              <motion.div
                className="ide-door-opening"
                style={{ background: door.gradient, borderColor: `${door.glow}55` }}
                initial={{ scaleX: 0.4, scaleY: 0.7, opacity: 0.6 }}
                animate={{ scaleX: 1, scaleY: 1, opacity: 1 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              >
                <motion.div
                  className="ide-door-opening-light"
                  style={{ background: `radial-gradient(ellipse 60% 80% at 50% 50%, ${door.glow}55 0%, transparent 70%)` }}
                  initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0.6] }}
                  transition={{ duration: 0.7 }}
                />
                <motion.div
                  className="ide-door-opening-knob"
                  style={{ background: door.glow, boxShadow: `0 0 20px ${door.glow}` }}
                  animate={{ scale: [1, 1.4, 0], opacity: [1, 1, 0] }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                />
              </motion.div>
            </motion.div>
          )}

          {step === 'revealed' && door && (
            <motion.div
              key="revealed"
              className="ide-doors-reveal-wrap"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            >
              <motion.div
                className="ide-doors-reveal-card"
                style={{
                  borderColor: `${door.glow}55`,
                  boxShadow: `0 0 64px ${door.glow}33, 0 0 120px ${door.glow}14`,
                  background: `radial-gradient(ellipse 80% 50% at 50% 0%, ${door.glow}20 0%, #090d18 65%)`,
                }}
                initial={{ opacity: 0, scale: 0.85, y: 24 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* Glow burst */}
                <motion.div
                  className="ide-flip-reveal-burst"
                  style={{ background: `radial-gradient(ellipse 60% 50% at 50% 50%, ${door.glow}40 0%, transparent 70%)` }}
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{ opacity: [0, 1, 0.2], scale: [0.4, 2, 1.4] }}
                  transition={{ duration: 0.75 }}
                />

                <motion.div
                  className="ide-doors-reveal-label" style={{ color: door.glow }}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >{door.label}</motion.div>

                <motion.p
                  className="ide-doors-reveal-text"
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45 }}
                >"{door.reveal}"</motion.p>
              </motion.div>

              <motion.button
                className="ide-btn-primary"
                style={{ background: `linear-gradient(135deg, ${door.glow}cc, ${door.glow})`, color: '#04060a' }}
                whileTap={{ scale: 0.95 }} whileHover={{ scale: 1.03 }}
                onClick={handleContinue}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.85 }}
              >Ontvang jouw bericht ›</motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
