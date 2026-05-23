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

const CARD_BG_GRADIENTS = [
  'linear-gradient(145deg, #0d1f3c 0%, #06122a 100%)',
  'linear-gradient(145deg, #1a0a14 0%, #0d0610 100%)',
  'linear-gradient(145deg, #0a1a0a 0%, #060f06 100%)',
  'linear-gradient(145deg, #1a1200 0%, #0f0b00 100%)',
  'linear-gradient(145deg, #15050d 0%, #0d030a 100%)',
  'linear-gradient(145deg, #001822 0%, #000d14 100%)',
  'linear-gradient(145deg, #1a0f00 0%, #100800 100%)',
  'linear-gradient(145deg, #0a0016 0%, #06000e 100%)',
];
const CARD_SYMBOLS = ['✦', '◆', '●', '▲', '✸', '◉', '⬟', '✤'];

export default function FlipCard({ onResult, onBack }: FlipCardProps) {
  const bgRef = useRef(randomFrom(BACKGROUNDS));
  const [step, setStep]               = useState<Step>('select');
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [flipped, setFlipped]         = useState(false);

  const cards = useRef(
    FLIP_CARDS.map((c, i) => ({
      ...c,
      bgGrad: CARD_BG_GRADIENTS[i % CARD_BG_GRADIENTS.length],
      symbol: CARD_SYMBOLS[i % CARD_SYMBOLS.length],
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
              >Kies een kaart. Vertrouw op je gevoel.</motion.p>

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
                    <motion.span
                      className="ide-flip-mystery-symbol"
                      style={{ color: card.glow }}
                      animate={{ opacity: [0.3, 0.75, 0.3], scale: [1, 1.1, 1] }}
                      transition={{ duration: 2.5 + i * 0.35, repeat: Infinity, ease: 'easeInOut' }}
                    >{card.symbol}</motion.span>
                    <div className="ide-flip-mystery-glow" style={{ background: `radial-gradient(ellipse 80% 60% at 50% 100%, ${card.glow}1e 0%, transparent 65%)` }} />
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
                <motion.span
                  className="ide-flip-mystery-symbol ide-flip-mystery-symbol-lg"
                  style={{ color: chosen.glow }}
                  animate={{ opacity: [0.4, 0.9, 0.4], scale: [1, 1.07, 1] }}
                  transition={{ duration: 1.8, repeat: Infinity }}
                >{chosen.symbol}</motion.span>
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
                <motion.span
                  className="ide-flip-reveal-symbol" style={{ color: chosen.glow }}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: [0, 1.4, 1], opacity: 1 }}
                  transition={{ delay: 0.2, duration: 0.55 }}
                >{chosen.symbol}</motion.span>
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
              >Ontvang jouw bericht ›</motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
