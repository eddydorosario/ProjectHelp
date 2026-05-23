'use client';

import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { MOOD_STOPS, BACKGROUNDS, randomFrom } from './ide-data';
import type { EmotionKey } from './ide-data';

interface MoodMeterProps {
  onResult: (emotionKey: EmotionKey, message: string) => void;
  onBack: () => void;
}

type Step = 'sliding' | 'confirming' | 'revealed';

function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }

function closestStop(value: number) {
  return MOOD_STOPS.reduce((prev, curr) =>
    Math.abs(curr.position - value) < Math.abs(prev.position - value) ? curr : prev
  );
}

export default function MoodMeter({ onResult, onBack }: MoodMeterProps) {
  const bgRef = useRef(randomFrom(BACKGROUNDS));
  const [step,    setStep]    = useState<Step>('sliding');
  const [sliderVal, setSliderVal] = useState(50);
  const [confirmed, setConfirmed] = useState<typeof MOOD_STOPS[number] | null>(null);

  const activeStop = closestStop(sliderVal);
  const glow       = activeStop.glow;

  function handleConfirm() {
    setConfirmed(activeStop);
    setStep('confirming');
    setTimeout(() => setStep('revealed'), 700);
  }

  function handleContinue() {
    if (!confirmed) return;
    onResult(confirmed.key as EmotionKey, confirmed.reveal);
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

      {/* Dynamic ambient glow that follows active mood */}
      <motion.div
        className="ide-wheel-ambient-glow"
        animate={{ opacity: step === 'revealed' ? 0.9 : 0.5 }}
        style={{ background: `radial-gradient(ellipse 70% 55% at 50% 50%, ${glow}28 0%, transparent 70%)`, transition: 'background 0.4s ease' }}
      />

      <div className="ide-mood-inner">
        <motion.div className="ide-act-mini-header"
          initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <button className="ide-back-btn" onClick={onBack}>‹ Terug</button>
          <span className="ide-act-mini-title">❤️ Mood Meter</span>
        </motion.div>

        <AnimatePresence mode="wait">
          {(step === 'sliding' || step === 'confirming') && (
            <motion.div
              key="slider"
              className="ide-mood-slider-wrap"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.45 }}
            >
              <motion.p className="ide-mood-question"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >Hoe voel jij je vandaag?</motion.p>

              {/* Active mood display */}
              <motion.div
                className="ide-mood-active-display"
                key={activeStop.key}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                <motion.span
                  className="ide-mood-active-emoji"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >{activeStop.emoji}</motion.span>
                <span className="ide-mood-active-label" style={{ color: glow }}>{activeStop.label}</span>
              </motion.div>

              {/* Slider track */}
              <div className="ide-mood-track-wrap">
                {/* Gradient track */}
                <div
                  className="ide-mood-track"
                  style={{
                    background: `linear-gradient(90deg, ${MOOD_STOPS.map(s => s.glow).join(', ')})`
                  }}
                />

                {/* Stop labels */}
                <div className="ide-mood-stops">
                  {MOOD_STOPS.map((s, i) => (
                    <button
                      key={s.key}
                      className="ide-mood-stop"
                      style={{ left: `${s.position}%` }}
                      onClick={() => setSliderVal(s.position)}
                      title={s.label}
                    >
                      <motion.div
                        className="ide-mood-stop-dot"
                        style={{ background: s.glow }}
                        animate={{ scale: activeStop.key === s.key ? [1, 1.4, 1.2] : 1 }}
                        transition={{ duration: 0.4 }}
                      />
                      <span
                        className="ide-mood-stop-label"
                        style={{ color: activeStop.key === s.key ? s.glow : 'rgba(168,196,255,0.3)', opacity: activeStop.key === s.key ? 1 : 0.5 }}
                      >{s.emoji}</span>
                    </button>
                  ))}
                </div>

                {/* Draggable orb */}
                <motion.div
                  className="ide-mood-orb"
                  style={{
                    left: `${sliderVal}%`,
                    background: glow,
                    boxShadow: `0 0 24px ${glow}99, 0 0 48px ${glow}44`,
                  }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0}
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  onDrag={(_, info) => {
                    const track = document.querySelector('.ide-mood-track') as HTMLElement;
                    if (!track) return;
                    const rect = track.getBoundingClientRect();
                    const raw  = ((info.point.x - rect.left) / rect.width) * 100;
                    setSliderVal(Math.max(0, Math.min(100, raw)));
                  }}
                />

                {/* HTML range as accessible fallback / primary input */}
                <input
                  type="range"
                  min={0} max={100} step={1}
                  value={sliderVal}
                  onChange={e => setSliderVal(Number(e.target.value))}
                  className="ide-mood-range"
                  style={{ '--range-color': glow } as React.CSSProperties}
                />
              </div>

              <motion.button
                className="ide-btn-primary"
                style={{ background: `linear-gradient(135deg, ${glow}cc, ${glow})`, color: '#04060a', marginTop: 24 }}
                whileTap={{ scale: 0.95 }} whileHover={{ scale: 1.03 }}
                onClick={handleConfirm}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                Dit is hoe ik me voel ›
              </motion.button>
            </motion.div>
          )}

          {step === 'revealed' && confirmed && (
            <motion.div
              key="revealed"
              className="ide-mood-reveal-wrap"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            >
              <motion.div
                className="ide-mood-reveal-card"
                style={{
                  borderColor: `${confirmed.glow}55`,
                  boxShadow: `0 0 64px ${confirmed.glow}33`,
                  background: `radial-gradient(ellipse 80% 50% at 50% 0%, ${confirmed.glow}1e 0%, #0a0f1a 65%)`,
                }}
                initial={{ opacity: 0, scale: 0.88, y: 24 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              >
                <motion.div
                  className="ide-flip-reveal-burst"
                  style={{ background: `radial-gradient(ellipse 60% 50% at 50% 50%, ${confirmed.glow}38 0%, transparent 70%)` }}
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{ opacity: [0, 1, 0.2], scale: [0.4, 1.8, 1.2] }}
                  transition={{ duration: 0.7 }}
                />

                <motion.span
                  className="ide-mood-reveal-emoji"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: [0, 1.35, 1], opacity: 1 }}
                  transition={{ delay: 0.15, duration: 0.55 }}
                >{confirmed.emoji}</motion.span>

                <motion.div
                  className="ide-mood-reveal-label" style={{ color: confirmed.glow }}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >{confirmed.label}</motion.div>

                <motion.p
                  className="ide-mood-reveal-text"
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >"{confirmed.reveal}"</motion.p>
              </motion.div>

              <motion.button
                className="ide-btn-primary"
                style={{ background: `linear-gradient(135deg, ${confirmed.glow}cc, ${confirmed.glow})`, color: '#04060a' }}
                whileTap={{ scale: 0.95 }} whileHover={{ scale: 1.03 }}
                onClick={handleContinue}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
              >Ontvang jouw bericht ›</motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
