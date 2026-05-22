'use client';

import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EMOTIONS, randomFrom } from './ide-data';
import type { EmotionKey } from './ide-data';

type EmotionEntry = { readonly key: string; readonly label: string; readonly emoji: string; readonly glow: string; };

interface IdeCardProps {
  emotionKey: EmotionKey;
  message: string;
  bg: string;
  onReset: () => void;
}

type CardStyle = 'A' | 'B' | 'C';
type SaveState = 'idle' | 'saving' | 'saved';

/* ─── Share modal ────────────────────────────────────────── */
function ShareModal({ onClose, glowColor }: { onClose: () => void; glowColor: string }) {
  const options = [
    { icon: '💬', label: 'WhatsApp', sub: 'Stuur naar contacten' },
    { icon: '📸', label: 'Instagram Story', sub: 'Deel als Story' },
    { icon: '📡', label: 'AirDrop', sub: 'Deel met iemand dichtbij' },
    { icon: '🔗', label: 'Kopieer link', sub: 'Kopieer naar klembord' },
  ];

  return (
    <motion.div
      className="ide-modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
    >
      <motion.div
        className="ide-modal-sheet"
        initial={{ y: '100%', opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: '100%', opacity: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        onClick={e => e.stopPropagation()}
      >
        <div className="ide-modal-handle" />
        <h3 className="ide-modal-title">Deel jouw IDE moment</h3>
        <p className="ide-modal-sub">Kies hoe je wilt delen</p>

        <div className="ide-share-options">
          {options.map(opt => (
            <motion.button
              key={opt.label}
              className="ide-share-option"
              whileTap={{ scale: 0.96 }}
              whileHover={{ background: 'rgba(255,255,255,0.1)', borderColor: `${glowColor}44` }}
              onClick={onClose}
              style={{ '--glow': glowColor } as React.CSSProperties}
            >
              <span className="ide-share-option-icon">{opt.icon}</span>
              <div className="ide-share-option-text">
                <span className="ide-share-option-label">{opt.label}</span>
                <span className="ide-share-option-sub">{opt.sub}</span>
              </div>
              <span className="ide-share-option-arrow">›</span>
            </motion.button>
          ))}
        </div>

        <motion.button
          className="ide-btn-ghost ide-modal-cancel"
          whileTap={{ scale: 0.97 }}
          onClick={onClose}
        >
          Annuleer
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

/* ─── Card layout styles ─────────────────────────────────── */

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

      {/* Floating particles */}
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
        {/* Top: branding */}
        <motion.div
          className="ide-story-brand"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <span className="ide-story-logo">IDE 💙</span>
          <span className="ide-story-by">by Project HELP</span>
        </motion.div>

        {/* Center: emotion + quote */}
        <motion.div
          className="ide-story-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div
            className="ide-story-emotion-large"
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            {emotion.emoji}
          </motion.div>
          <div className="ide-story-divider-dot" style={{ background: emotion.glow }} />
          <p className="ide-story-quote-a">"{message}"</p>
        </motion.div>

        {/* Bottom: emotion label */}
        <motion.div
          className="ide-story-footer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.4 }}
          style={{ borderColor: `${emotion.glow}44` }}
        >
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
        {/* Huge quote mark as design element */}
        <motion.div
          className="ide-story-giant-quote"
          style={{ color: `${emotion.glow}30` }}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          "
        </motion.div>

        <motion.div
          className="ide-story-b-main"
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="ide-story-quote-b">{message}</p>
          <div className="ide-story-b-rule" style={{ background: `linear-gradient(90deg, ${emotion.glow}, transparent)` }} />
          <div className="ide-story-b-meta">
            <span className="ide-story-b-emotion">{emotion.emoji} {emotion.label}</span>
          </div>
        </motion.div>

        <motion.div
          className="ide-story-b-brand"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
        >
          <span className="ide-story-logo ide-story-logo-sm">IDE 💙</span>
          <span className="ide-story-by">projecthelp.nl</span>
        </motion.div>
      </div>

      {/* Side glow strip */}
      <motion.div
        className="ide-story-b-strip"
        style={{ background: `linear-gradient(180deg, transparent, ${emotion.glow}55, transparent)` }}
        animate={{ opacity: [0.4, 0.9, 0.4] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
}

function CardStyleC({ emotion, message, bg }: { emotion: EmotionEntry; message: string; bg: string }) {
  return (
    <div className="ide-story-card ide-story-card-c">
      <div className="ide-story-bg" style={{ backgroundImage: `url(${bg})`, filter: 'blur(4px) brightness(0.35) saturate(1.4)' }} />

      {/* Color wash */}
      <motion.div
        className="ide-story-c-wash"
        style={{ background: `radial-gradient(ellipse 100% 80% at 50% 50%, ${emotion.glow}22 0%, transparent 70%)` }}
        animate={{ opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      />
      <div className="ide-story-overlay-c" />

      <div className="ide-story-content ide-story-content-c">
        {/* Centered pill */}
        <motion.div
          className="ide-story-c-pill"
          style={{ borderColor: `${emotion.glow}55`, background: `${emotion.glow}14`, color: emotion.glow }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          {emotion.emoji} {emotion.label}
        </motion.div>

        {/* Quote block */}
        <motion.div
          className="ide-story-c-quote-block"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Decorative line */}
          <div className="ide-story-c-line" style={{ background: emotion.glow }} />
          <p className="ide-story-quote-c">"{message}"</p>
          <div className="ide-story-c-line" style={{ background: emotion.glow }} />
        </motion.div>

        {/* Brand */}
        <motion.div
          className="ide-story-c-footer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.75 }}
        >
          <div
            className="ide-story-c-badge"
            style={{ borderColor: `${emotion.glow}44`, background: `${emotion.glow}12` }}
          >
            <span className="ide-story-logo ide-story-logo-sm">IDE 💙</span>
            <span className="ide-story-by">by Project HELP</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

const CARD_STYLES: CardStyle[] = ['A', 'B', 'C'];

/* ─── Main component ─────────────────────────────────────── */
export default function IdeCard({ emotionKey, message, bg, onReset }: IdeCardProps) {
  const emotion = EMOTIONS.find(e => e.key === emotionKey)!;
  const [cardStyle] = useState<CardStyle>(() => randomFrom(CARD_STYLES));
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [showShareModal, setShowShareModal] = useState(false);
  const [audioOn, setAudioOn] = useState(false);

  const handleSave = useCallback(() => {
    if (saveState !== 'idle') return;
    setSaveState('saving');
    setTimeout(() => setSaveState('saved'), 900);
    setTimeout(() => setSaveState('idle'), 3200);
  }, [saveState]);

  const CardComponent = cardStyle === 'A' ? CardStyleA : cardStyle === 'B' ? CardStyleB : CardStyleC;

  return (
    <div className="ide-screen">
      {/* Ambient bg bleed */}
      <motion.div
        className="ide-bg-image"
        style={{ backgroundImage: `url(${bg})` }}
        initial={{ scale: 1.06 }}
        animate={{ scale: 1.0 }}
        transition={{ duration: 12, ease: 'easeOut' }}
      />
      <div className="ide-bg-overlay ide-bg-overlay-deep" />

      {/* Edge chromatic glow */}
      <motion.div
        className="ide-card-edge-glow"
        style={{ boxShadow: `inset 0 0 120px ${emotion.glow}18` }}
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Audio UI (future) */}
      <motion.button
        className="ide-audio-btn"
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
        {/* Story card */}
        <div className="ide-card-frame">
          <CardComponent emotion={emotion} message={message} bg={bg} />
        </div>

        {/* Style indicator dots */}
        <div className="ide-style-dots">
          {CARD_STYLES.map(s => (
            <div
              key={s}
              className="ide-style-dot"
              style={{ background: s === cardStyle ? emotion.glow : 'rgba(168,196,255,0.25)' }}
            />
          ))}
        </div>

        {/* Action buttons */}
        <motion.div
          className="ide-card-actions"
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
            onClick={() => setShowShareModal(true)}
          >
            <span className="ide-action-icon">📲</span>
            <span className="ide-action-label">Deel</span>
          </motion.button>

          {/* Save */}
          <motion.button
            className="ide-action-btn ide-action-save"
            whileTap={{ scale: 0.93 }}
            whileHover={{ scale: 1.04 }}
            onClick={handleSave}
          >
            <AnimatePresence mode="wait">
              {saveState === 'idle' && (
                <motion.span key="idle" className="ide-action-icon" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>💾</motion.span>
              )}
              {saveState === 'saving' && (
                <motion.span key="saving" className="ide-action-icon ide-spin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>⏳</motion.span>
              )}
              {saveState === 'saved' && (
                <motion.span key="saved" className="ide-action-icon" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}>✨</motion.span>
              )}
            </AnimatePresence>
            <span className="ide-action-label">
              {saveState === 'saved' ? 'Opgeslagen' : 'Opslaan'}
            </span>
          </motion.button>

          {/* Reset */}
          <motion.button
            className="ide-action-btn ide-action-reset"
            whileTap={{ scale: 0.93 }}
            whileHover={{ scale: 1.04 }}
            onClick={onReset}
          >
            <span className="ide-action-icon">🔄</span>
            <span className="ide-action-label">Nieuw</span>
          </motion.button>
        </motion.div>
      </motion.div>

      {/* Save toast */}
      <AnimatePresence>
        {saveState === 'saved' && (
          <motion.div
            className="ide-save-toast"
            initial={{ opacity: 0, y: 24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.95 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <span>✨</span>
            <span>IDE Moment opgeslagen</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Share modal */}
      <AnimatePresence>
        {showShareModal && (
          <ShareModal
            onClose={() => setShowShareModal(false)}
            glowColor={emotion.glow}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
