'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EMOTIONS, randomFrom } from './ide-data';
import type { EmotionKey } from './ide-data';
import { useExport } from './useExport';
import ExportCard from './ExportCard';

type EmotionEntry = { readonly key: string; readonly label: string; readonly emoji: string; readonly glow: string; };

interface IdeCardProps {
  emotionKey: EmotionKey;
  message: string;
  bg: string;
  onReset: () => void;
  onOpenCamera?: () => void;
}

type CardStyle = 'A' | 'B' | 'C';

/* ─────────────────────────────────────────────────────────
   GENERATING OVERLAY
   ───────────────────────────────────────────────────────── */
function GeneratingOverlay({ glow }: { glow: string }) {
  return (
    <motion.div
      className="ide-export-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <motion.div
        className="ide-export-overlay-glow"
        style={{ background: `radial-gradient(ellipse 60% 40% at 50% 50%, ${glow}22 0%, transparent 70%)` }}
        animate={{ scale: [0.9, 1.1, 0.9], opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="ide-export-overlay-card"
        initial={{ scale: 0.88, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.span
          className="ide-export-spinner"
          animate={{ rotate: 360 }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
        >
          ✦
        </motion.span>
        <span className="ide-export-overlay-text">Jouw IDE Moment wordt gemaakt…</span>
      </motion.div>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────────────────
   SUCCESS CELEBRATION
   ───────────────────────────────────────────────────────── */
function SuccessCelebration({ glow, label, onDone }: { glow: string; label: string; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2600);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <motion.div
      className="ide-success-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      {[0, 1, 2].map(i => (
        <motion.div
          key={i}
          className="ide-success-ring"
          style={{ borderColor: glow }}
          initial={{ scale: 0.3, opacity: 0.8 }}
          animate={{ scale: 3.5 + i * 0.8, opacity: 0 }}
          transition={{ duration: 1.4, delay: i * 0.2, ease: 'easeOut' }}
        />
      ))}
      <motion.div
        className="ide-success-content"
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div
          className="ide-success-icon"
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.3, 1] }}
          transition={{ delay: 0.1, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          💙
        </motion.div>
        <span className="ide-success-label">{label}</span>
      </motion.div>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────────────────
   CARD LAYOUT STYLES (unchanged)
   ───────────────────────────────────────────────────────── */
function CardStyleA({ emotion, message, bg }: { emotion: EmotionEntry; message: string; bg: string }) {
  return (
    <div className="ide-story-card ide-story-card-a">
      <div className="ide-story-bg" style={{ backgroundImage: `url(${bg})` }} />
      <div className="ide-story-overlay-a" />
      <motion.div
        className="ide-story-glow-a"
        style={{ background: `radial-gradient(ellipse 70% 50% at 50% 60%, ${emotion.glow}30 0%, transparent 70%)` }}
        animate={{ opacity: [0.5, 1, 0.5], scale: [0.95, 1.05, 0.95] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />
      <div className="ide-story-particles" aria-hidden>
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="ide-story-particle"
            style={{ left: `${10 + i * 11}%`, width: 2 + (i % 3), height: 2 + (i % 3), background: emotion.glow }}
            initial={{ y: '110%', opacity: 0 }}
            animate={{ y: '-20%', opacity: [0, 0.6, 0] }}
            transition={{ duration: 5 + i * 0.8, delay: i * 0.7, repeat: Infinity, ease: 'linear' }}
          />
        ))}
      </div>
      <div className="ide-story-content ide-story-content-a">
        <motion.div className="ide-story-brand" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.5 }}>
          <span className="ide-story-logo">IDE 💙</span>
          <span className="ide-story-by">by Project HELP</span>
        </motion.div>
        <motion.div className="ide-story-center" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}>
          <motion.div className="ide-story-emotion-large" animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>
            {emotion.emoji}
          </motion.div>
          <div className="ide-story-divider-dot" style={{ background: emotion.glow }} />
          <p className="ide-story-quote-a">"{message}"</p>
        </motion.div>
        <motion.div className="ide-story-footer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8, duration: 0.4 }} style={{ borderColor: `${emotion.glow}44` }}>
          <span style={{ color: emotion.glow }}>{emotion.emoji}</span>
          <span className="ide-story-footer-label">{emotion.label}</span>
          <span className="ide-story-footer-tag">projecthelp.nl</span>
        </motion.div>
      </div>
    </div>
  );
}

function CardStyleB({ emotion, message, bg }: { emotion: EmotionEntry; message: string; bg: string }) {
  return (
    <div className="ide-story-card ide-story-card-b">
      <div className="ide-story-bg" style={{ backgroundImage: `url(${bg})` }} />
      <div className="ide-story-overlay-b" style={{ background: `linear-gradient(180deg, rgba(4,6,10,0.85) 0%, rgba(4,6,10,0.3) 35%, ${emotion.glow}18 65%, rgba(4,6,10,0.9) 100%)` }} />
      <div className="ide-story-content ide-story-content-b">
        <motion.div className="ide-story-giant-quote" style={{ color: `${emotion.glow}30` }} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2, duration: 0.6 }}>"</motion.div>
        <motion.div className="ide-story-b-main" initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}>
          <p className="ide-story-quote-b">{message}</p>
          <div className="ide-story-b-rule" style={{ background: `linear-gradient(90deg, ${emotion.glow}, transparent)` }} />
          <div className="ide-story-b-meta"><span className="ide-story-b-emotion">{emotion.emoji} {emotion.label}</span></div>
        </motion.div>
        <motion.div className="ide-story-b-brand" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
          <span className="ide-story-logo ide-story-logo-sm">IDE 💙</span>
          <span className="ide-story-by">projecthelp.nl</span>
        </motion.div>
      </div>
      <motion.div className="ide-story-b-strip" style={{ background: `linear-gradient(180deg, transparent, ${emotion.glow}55, transparent)` }} animate={{ opacity: [0.4, 0.9, 0.4] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }} />
    </div>
  );
}

function CardStyleC({ emotion, message, bg }: { emotion: EmotionEntry; message: string; bg: string }) {
  return (
    <div className="ide-story-card ide-story-card-c">
      <div className="ide-story-bg" style={{ backgroundImage: `url(${bg})`, filter: 'blur(4px) brightness(0.35) saturate(1.4)' }} />
      <motion.div className="ide-story-c-wash" style={{ background: `radial-gradient(ellipse 100% 80% at 50% 50%, ${emotion.glow}22 0%, transparent 70%)` }} animate={{ opacity: [0.6, 1, 0.6] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }} />
      <div className="ide-story-overlay-c" />
      <div className="ide-story-content ide-story-content-c">
        <motion.div className="ide-story-c-pill" style={{ borderColor: `${emotion.glow}55`, background: `${emotion.glow}14`, color: emotion.glow }} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
          {emotion.emoji} {emotion.label}
        </motion.div>
        <motion.div className="ide-story-c-quote-block" initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
          <div className="ide-story-c-line" style={{ background: emotion.glow }} />
          <p className="ide-story-quote-c">"{message}"</p>
          <div className="ide-story-c-line" style={{ background: emotion.glow }} />
        </motion.div>
        <motion.div className="ide-story-c-footer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.75 }}>
          <div className="ide-story-c-badge" style={{ borderColor: `${emotion.glow}44`, background: `${emotion.glow}12` }}>
            <span className="ide-story-logo ide-story-logo-sm">IDE 💙</span>
            <span className="ide-story-by">by Project HELP</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

const CARD_STYLES: CardStyle[] = ['A', 'B', 'C'];

/* ─────────────────────────────────────────────────────────
   MAIN COMPONENT
   ───────────────────────────────────────────────────────── */
export default function IdeCard({ emotionKey, message, bg, onReset, onOpenCamera }: IdeCardProps) {
  const emotion = EMOTIONS.find(e => e.key === emotionKey)!;
  const [cardStyle] = useState<CardStyle>(() => randomFrom(CARD_STYLES));
  const [audioOn, setAudioOn] = useState(false);
  const [successLabel, setSuccessLabel] = useState('');

  const exportCardRef = useRef<HTMLDivElement>(null);
  const { exportState, download, share, reset: resetExport } = useExport();

  const isGenerating = exportState === 'generating';
  const showSuccess  = exportState === 'success';

  async function handleSave() {
    if (!exportCardRef.current || isGenerating) return;
    const el = exportCardRef.current;
    el.style.visibility = 'visible';
    await download(el, `IDE-Moment-${emotion.label}.png`);
    el.style.visibility = 'hidden';
    setSuccessLabel('IDE Moment opgeslagen');
  }

  async function handleShare() {
    if (!exportCardRef.current || isGenerating) return;
    const el = exportCardRef.current;
    el.style.visibility = 'visible';
    await share(el, `Mijn IDE Moment — ${emotion.label}`);
    el.style.visibility = 'hidden';
    setSuccessLabel('Moment gedeeld');
  }

  const CardComponent = cardStyle === 'A' ? CardStyleA : cardStyle === 'B' ? CardStyleB : CardStyleC;

  return (
    <div className="ide-screen">
      {/* Hidden static export target — lives off-screen, captured by html2canvas */}
      <ExportCard ref={exportCardRef} emotionKey={emotionKey} message={message} bg={bg} />

      {/* Ambient bg */}
      <motion.div className="ide-bg-image" style={{ backgroundImage: `url(${bg})` }} initial={{ scale: 1.06 }} animate={{ scale: 1.0 }} transition={{ duration: 12, ease: 'easeOut' }} />
      <div className="ide-bg-overlay ide-bg-overlay-deep" />

      <motion.div
        className="ide-card-edge-glow"
        style={{ boxShadow: `inset 0 0 120px ${emotion.glow}18` }}
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.button
        className="ide-audio-btn ide-capture-ignore"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setAudioOn(v => !v)}
        aria-label="Audio toggle"
      >
        <span className="ide-audio-icon">{audioOn ? '🔊' : '🔇'}</span>
        <span className="ide-audio-label">{audioOn ? 'Aan' : 'Stil'}</span>
      </motion.button>

      {/* Card area */}
      <motion.div
        className="ide-card-screen-inner"
        initial={{ opacity: 0, scale: 0.93, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="ide-card-frame">
          <CardComponent emotion={emotion} message={message} bg={bg} />
        </div>

        <div className="ide-style-dots">
          {CARD_STYLES.map(s => (
            <div key={s} className="ide-style-dot" style={{ background: s === cardStyle ? emotion.glow : 'rgba(168,196,255,0.25)' }} />
          ))}
        </div>

        {/* Action buttons */}
        <motion.div
          className="ide-card-actions ide-capture-ignore"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.45 }}
        >
          {/* Share */}
          <motion.button
            className="ide-action-btn ide-action-share"
            style={{ '--glow': emotion.glow } as React.CSSProperties}
            whileTap={{ scale: 0.93 }}
            whileHover={{ scale: 1.04, boxShadow: `0 0 28px ${emotion.glow}44` }}
            onClick={handleShare}
            disabled={isGenerating}
          >
            <AnimatePresence mode="wait">
              {isGenerating ? (
                <motion.span key="spin" className="ide-action-icon" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <motion.span style={{ display: 'inline-block' }} animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>✦</motion.span>
                </motion.span>
              ) : (
                <motion.span key="icon" className="ide-action-icon" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>📲</motion.span>
              )}
            </AnimatePresence>
            <span className="ide-action-label">Deel</span>
          </motion.button>

          {/* Download */}
          <motion.button
            className="ide-action-btn ide-action-save"
            whileTap={{ scale: 0.93 }}
            whileHover={{ scale: 1.04 }}
            onClick={handleSave}
            disabled={isGenerating}
          >
            <AnimatePresence mode="wait">
              {isGenerating ? (
                <motion.span key="spin" className="ide-action-icon" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <motion.span style={{ display: 'inline-block' }} animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>✦</motion.span>
                </motion.span>
              ) : (
                <motion.span key="icon" className="ide-action-icon" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>💾</motion.span>
              )}
            </AnimatePresence>
            <span className="ide-action-label">Opslaan</span>
          </motion.button>

          {/* Camera */}
          {onOpenCamera && (
            <motion.button
              className="ide-action-btn ide-action-camera"
              style={{ '--glow': emotion.glow } as React.CSSProperties}
              whileTap={{ scale: 0.93 }}
              whileHover={{ scale: 1.04, boxShadow: `0 0 28px ${emotion.glow}44` }}
              onClick={onOpenCamera}
              disabled={isGenerating}
            >
              <span className="ide-action-icon">📸</span>
              <span className="ide-action-label">Maak Moment</span>
            </motion.button>
          )}

          {/* Reset */}
          <motion.button
            className="ide-action-btn ide-action-reset"
            whileTap={{ scale: 0.93 }}
            whileHover={{ scale: 1.04 }}
            onClick={onReset}
            disabled={isGenerating}
          >
            <span className="ide-action-icon">🔄</span>
            <span className="ide-action-label">Nieuw</span>
          </motion.button>
        </motion.div>
      </motion.div>

      {/* Generating overlay */}
      <AnimatePresence>
        {isGenerating && <GeneratingOverlay key="gen" glow={emotion.glow} />}
      </AnimatePresence>

      {/* Success celebration */}
      <AnimatePresence>
        {showSuccess && (
          <SuccessCelebration
            key="success"
            glow={emotion.glow}
            label={successLabel}
            onDone={resetExport}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
