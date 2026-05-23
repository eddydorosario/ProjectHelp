'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FLIP_CARDS, BACKGROUNDS, randomFrom } from './ide-data';
import type { EmotionKey } from './ide-data';

interface FlipCardProps {
  onResult: (emotionKey: EmotionKey, message: string) => void;
  onBack: () => void;
}

type Step = 'select' | 'zooming' | 'flipping' | 'revealed';

// ── Youth activity SVG icons — no casino / poker / gambling ──────────────────
// Each returns a self-contained SVG element sized to fill its container
const ACTIVITY_ICONS = [
  // 0 — Headphones / Music
  (glow: string) => (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="28" r="16" stroke={glow} strokeWidth="3" fill="none" opacity="0.5"/>
      <path d="M16 28c0-8.8 7.2-16 16-16s16 7.2 16 16" stroke={glow} strokeWidth="3.5" strokeLinecap="round" fill="none"/>
      <rect x="12" y="28" width="8" height="13" rx="4" fill={glow} opacity="0.9"/>
      <rect x="44" y="28" width="8" height="13" rx="4" fill={glow} opacity="0.9"/>
      <circle cx="32" cy="44" r="3" fill={glow} opacity="0.6"/>
      <line x1="32" y1="41" x2="32" y2="47" stroke={glow} strokeWidth="2" opacity="0.6"/>
    </svg>
  ),
  // 1 — Basketball
  (glow: string) => (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="32" r="20" stroke={glow} strokeWidth="3" fill="none" opacity="0.5"/>
      <path d="M32 12v40M12 32h40" stroke={glow} strokeWidth="2.5" opacity="0.6"/>
      <path d="M18 18c4 4 4 10 0 16" stroke={glow} strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.8"/>
      <path d="M46 18c-4 4-4 10 0 16" stroke={glow} strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.8"/>
      <path d="M18 46c4-4 4-10 0-16" stroke={glow} strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.55"/>
      <path d="M46 46c-4-4-4-10 0-16" stroke={glow} strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.55"/>
    </svg>
  ),
  // 2 — Skateboarding figure
  (glow: string) => (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Body */}
      <circle cx="36" cy="14" r="5" fill={glow} opacity="0.9"/>
      <path d="M36 19 L30 34 L22 42" stroke={glow} strokeWidth="3" strokeLinecap="round" fill="none"/>
      <path d="M36 19 L42 26 L46 34" stroke={glow} strokeWidth="3" strokeLinecap="round" fill="none"/>
      <path d="M30 34 L40 34" stroke={glow} strokeWidth="3" strokeLinecap="round"/>
      {/* Board */}
      <rect x="16" y="46" width="32" height="5" rx="2.5" fill={glow} opacity="0.7"/>
      <circle cx="22" cy="53" r="3" fill={glow} opacity="0.55"/>
      <circle cx="42" cy="53" r="3" fill={glow} opacity="0.55"/>
    </svg>
  ),
  // 3 — Bicycle
  (glow: string) => (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="16" cy="40" r="12" stroke={glow} strokeWidth="3" fill="none" opacity="0.7"/>
      <circle cx="48" cy="40" r="12" stroke={glow} strokeWidth="3" fill="none" opacity="0.7"/>
      <circle cx="16" cy="40" r="3" fill={glow} opacity="0.8"/>
      <circle cx="48" cy="40" r="3" fill={glow} opacity="0.8"/>
      <path d="M16 40 L32 20 L48 40" stroke={glow} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      <path d="M32 20 L32 28" stroke={glow} strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M28 28 L36 28" stroke={glow} strokeWidth="3" strokeLinecap="round"/>
      <path d="M32 20 L22 16" stroke={glow} strokeWidth="2.5" strokeLinecap="round"/>
    </svg>
  ),
  // 4 — Dance / movement figure
  (glow: string) => (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="10" r="6" fill={glow} opacity="0.9"/>
      {/* Torso */}
      <path d="M32 16 L28 32 L20 44" stroke={glow} strokeWidth="3" strokeLinecap="round" fill="none"/>
      <path d="M32 16 L34 30 L44 40" stroke={glow} strokeWidth="3" strokeLinecap="round" fill="none"/>
      {/* Arms raised */}
      <path d="M29 22 L16 14" stroke={glow} strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M33 21 L46 16" stroke={glow} strokeWidth="2.5" strokeLinecap="round"/>
      {/* Feet */}
      <circle cx="20" cy="46" r="3" fill={glow} opacity="0.65"/>
      <circle cx="44" cy="42" r="3" fill={glow} opacity="0.65"/>
    </svg>
  ),
  // 5 — Fitness / dumbbell
  (glow: string) => (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="29" width="48" height="6" rx="3" fill={glow} opacity="0.7"/>
      <rect x="4" y="22" width="10" height="20" rx="4" fill={glow} opacity="0.85"/>
      <rect x="50" y="22" width="10" height="20" rx="4" fill={glow} opacity="0.85"/>
      <rect x="10" y="25" width="6" height="14" rx="3" fill={glow} opacity="0.5"/>
      <rect x="48" y="25" width="6" height="14" rx="3" fill={glow} opacity="0.5"/>
    </svg>
  ),
  // 6 — Teamwork / high five hands
  (glow: string) => (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Left hand */}
      <path d="M10 40 L10 24 Q10 20 14 20 Q16 20 16 23 L16 18 Q16 15 20 15 Q22 15 22 18 L22 22 Q22 18 26 18 Q28 18 28 22 L28 38" stroke={glow} strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.9"/>
      {/* Right hand mirror */}
      <path d="M54 40 L54 24 Q54 20 50 20 Q48 20 48 23 L48 18 Q48 15 44 15 Q42 15 42 18 L42 22 Q42 18 38 18 Q36 18 36 22 L36 38" stroke={glow} strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.9"/>
      {/* Stars / impact */}
      <circle cx="32" cy="20" r="3" fill={glow} opacity="0.8"/>
      <path d="M24 12 L28 16M32 10 L32 15M40 12 L36 16" stroke={glow} strokeWidth="2" strokeLinecap="round" opacity="0.6"/>
    </svg>
  ),
  // 7 — Urban creative / spray paint star
  (glow: string) => (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Spray can */}
      <rect x="22" y="28" width="14" height="22" rx="4" fill={glow} opacity="0.7"/>
      <rect x="25" y="22" width="8" height="8" rx="3" fill={glow} opacity="0.9"/>
      <rect x="28" y="18" width="4" height="5" rx="2" fill={glow} opacity="0.8"/>
      {/* Spray dots */}
      {[[-12, -10], [-16, -4], [-14, 2], [-8, -14], [-6, -6]].map(([dx, dy], i) => (
        <circle key={i} cx={46 + dx} cy={26 + dy} r={1.5 + (i % 2)} fill={glow} opacity={0.4 + i * 0.1}/>
      ))}
      {/* Star shape from spray */}
      <path d="M44 14 L46 10 L48 14 L52 12 L50 16 L54 18 L50 20 L52 24 L48 22 L46 26 L44 22 L40 24 L42 20 L38 18 L42 16 L40 12Z" fill={glow} opacity="0.55"/>
    </svg>
  ),
];

const CARD_BG_GRADIENTS = [
  'linear-gradient(145deg, #0d1f3c 0%, #06122a 100%)',
  'linear-gradient(145deg, #1a0800 0%, #0d0400 100%)',
  'linear-gradient(145deg, #071a07 0%, #030f03 100%)',
  'linear-gradient(145deg, #1a1000 0%, #0f0800 100%)',
  'linear-gradient(145deg, #060018 0%, #03000e 100%)',
  'linear-gradient(145deg, #001220 0%, #000912 100%)',
  'linear-gradient(145deg, #1a0010 0%, #100008 100%)',
  'linear-gradient(145deg, #0c1800 0%, #081000 100%)',
];

// Activity label shown on the back of each card (no casino language)
const CARD_ACTIVITY_LABELS = [
  'Muziek', 'Basketball', 'Skaten', 'Fietsen',
  'Dansen', 'Fitness', 'Teamwork', 'Creativiteit',
];

export default function FlipCard({ onResult, onBack }: FlipCardProps) {
  const bgRef = useRef(randomFrom(BACKGROUNDS));
  const [step, setStep]               = useState<Step>('select');
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [flipped, setFlipped]         = useState(false);

  const cards = useRef(
    FLIP_CARDS.map((c, i) => ({
      ...c,
      bgGrad: CARD_BG_GRADIENTS[i % CARD_BG_GRADIENTS.length],
      activityLabel: CARD_ACTIVITY_LABELS[i % CARD_ACTIVITY_LABELS.length],
      iconIndex: i % ACTIVITY_ICONS.length,
    }))
  );

  const chosen = selectedIdx !== null ? cards.current[selectedIdx] : null;

  function handleSelect(idx: number) {
    if (step !== 'select') return;
    setSelectedIdx(idx);
    setStep('zooming');
    setTimeout(() => setStep('flipping'), 750);
  }

  function handleFlip() {
    if (step !== 'flipping' || flipped) return;
    setFlipped(true);
    setTimeout(() => setStep('revealed'), 620);
  }

  function handleContinue() {
    if (!chosen) return;
    onResult(chosen.emotionKey as EmotionKey, chosen.quote);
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

      {chosen && (
        <motion.div
          className="ide-wheel-ambient-glow"
          initial={{ opacity: 0 }}
          animate={{ opacity: step === 'revealed' ? 1 : 0.4 }}
          style={{ background: `radial-gradient(ellipse 60% 50% at 50% 50%, ${chosen.glow}28 0%, transparent 70%)` }}
        />
      )}

      <div className="ide-flip-inner">
        <motion.div
          className="ide-act-mini-header"
          initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <button className="ide-back-btn" onClick={onBack}>‹ Terug</button>
          <span className="ide-act-mini-title">🃏 Kies jouw kaart</span>
        </motion.div>

        <AnimatePresence mode="wait">
          {step === 'select' && (
            <motion.div
              key="select"
              className="ide-flip-select-wrap"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4 }}
            >
              <motion.p className="ide-flip-prompt"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                transition={{ delay: 0.25 }}
              >Welke kaart trekt jouw aandacht?</motion.p>

              <div className="ide-flip-card-grid">
                {cards.current.map((card, i) => (
                  <motion.button
                    key={i}
                    className="ide-flip-mystery-card"
                    initial={{ opacity: 0, y: 30, scale: 0.88 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: 0.08 + i * 0.07, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    whileHover={{ scale: 1.07, y: -10, boxShadow: `0 20px 52px ${card.glow}44, 0 0 0 1px ${card.glow}33`, transition: { duration: 0.2 } }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => handleSelect(i)}
                    style={{ background: card.bgGrad }}
                  >
                    <div className="ide-flip-mystery-border" style={{ borderColor: `${card.glow}33` }} />
                    <motion.div
                      className="ide-flip-mystery-icon"
                      animate={{ opacity: [0.55, 0.95, 0.55], scale: [1, 1.06, 1] }}
                      transition={{ duration: 2.5 + i * 0.35, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      {ACTIVITY_ICONS[card.iconIndex](card.glow)}
                    </motion.div>
                    <div className="ide-flip-mystery-glow" style={{ background: `radial-gradient(ellipse 80% 60% at 50% 100%, ${card.glow}1e 0%, transparent 65%)` }} />
                    <span className="ide-flip-card-activity-label" style={{ color: `${card.glow}cc` }}>
                      {card.activityLabel}
                    </span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {(step === 'zooming' || step === 'flipping') && !flipped && chosen && (
            <motion.div
              key="zoom"
              className="ide-flip-zoom-wrap"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            >
              {step === 'flipping' && (
                <motion.p className="ide-flip-prompt"
                  initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >Tik om de kaart om te draaien…</motion.p>
              )}

              <motion.button
                className="ide-flip-center-card"
                initial={{ scale: 0.55, y: 50, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                whileHover={step === 'flipping' ? { scale: 1.04 } : {}}
                whileTap={step === 'flipping' ? { scale: 0.95 } : {}}
                onClick={handleFlip}
                disabled={step !== 'flipping'}
                style={{ background: chosen.bgGrad, cursor: step === 'flipping' ? 'pointer' : 'default', borderColor: `${chosen.glow}44` }}
              >
                <div className="ide-flip-mystery-border" style={{ borderColor: `${chosen.glow}44` }} />
                <motion.div
                  className="ide-flip-mystery-icon ide-flip-mystery-icon-lg"
                  animate={{ opacity: [0.5, 0.95, 0.5], scale: [1, 1.07, 1] }}
                  transition={{ duration: 1.8, repeat: Infinity }}
                >
                  {ACTIVITY_ICONS[chosen.iconIndex](chosen.glow)}
                </motion.div>
                <div className="ide-flip-mystery-glow" style={{ background: `radial-gradient(ellipse 80% 60% at 50% 100%, ${chosen.glow}25 0%, transparent 65%)` }} />
                {step === 'flipping' && (
                  <motion.div className="ide-flip-tap-hint"
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >Tik!</motion.div>
                )}
              </motion.button>

              {step === 'flipping' && (
                <motion.div className="ide-flip-orbit" style={{ borderColor: `${chosen.glow}33` }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}
                />
              )}
            </motion.div>
          )}

          {step === 'revealed' && chosen && (
            <motion.div
              key="revealed"
              className="ide-flip-reveal-wrap"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            >
              <motion.div
                className="ide-flip-reveal-card"
                style={{
                  borderColor: `${chosen.glow}55`,
                  boxShadow: `0 0 60px ${chosen.glow}33, 0 0 120px ${chosen.glow}14`,
                  background: `radial-gradient(ellipse 80% 60% at 50% 30%, ${chosen.glow}18 0%, #0a0f1a 60%)`,
                }}
                initial={{ scale: 0.7, rotateY: -90 }}
                animate={{ scale: 1, rotateY: 0 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              >
                <motion.div
                  className="ide-flip-reveal-burst"
                  style={{ background: `radial-gradient(ellipse 60% 50% at 50% 50%, ${chosen.glow}35 0%, transparent 70%)` }}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: [0, 1, 0.3], scale: [0.5, 1.8, 1.2] }}
                  transition={{ duration: 0.7 }}
                />
                <motion.div
                  className="ide-flip-reveal-activity-icon"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: [0, 1.2, 1], opacity: 1 }}
                  transition={{ delay: 0.2, duration: 0.55 }}
                  style={{ color: chosen.glow }}
                >
                  {ACTIVITY_ICONS[chosen.iconIndex](chosen.glow)}
                </motion.div>
                <span className="ide-flip-reveal-activity-label" style={{ color: chosen.glow }}>
                  {chosen.activityLabel}
                </span>
                <motion.p
                  className="ide-flip-reveal-quote"
                  initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.55 }}
                >"{chosen.quote}"</motion.p>
              </motion.div>

              <motion.button
                className="ide-btn-primary"
                whileTap={{ scale: 0.95 }} whileHover={{ scale: 1.03 }}
                onClick={handleContinue}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
                style={{ background: `linear-gradient(135deg, ${chosen.glow}cc, ${chosen.glow})`, color: '#04060a' }}
              >Neem dit mee ›</motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
