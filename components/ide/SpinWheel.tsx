'use client';

import { useState, useRef } from 'react';
import { motion, useAnimation, AnimatePresence } from 'framer-motion';
import { WHEEL_SEGMENTS, BACKGROUNDS, randomFrom } from './ide-data';
import type { EmotionKey } from './ide-data';

interface SpinWheelProps {
  onResult: (emotionKey: EmotionKey, message: string) => void;
  onBack: () => void;
}

const SEGMENT_COUNT = WHEEL_SEGMENTS.length;
const SEGMENT_ANGLE = 360 / SEGMENT_COUNT;

// Steps: idle → spinning → suspense → unlocking → result
type Step = 'idle' | 'spinning' | 'suspense' | 'unlocking' | 'result';

export default function SpinWheel({ onResult, onBack }: SpinWheelProps) {
  const bgRef   = useRef(randomFrom(BACKGROUNDS));
  const controls = useAnimation();
  const glowControls = useAnimation();
  const [step, setStep]   = useState<Step>('idle');
  const [landed, setLanded] = useState<number | null>(null);
  const totalRotation = useRef(0);

  const seg = landed !== null ? WHEEL_SEGMENTS[landed] : null;

  async function handleSpin() {
    if (step !== 'idle') return;
    setStep('spinning');

    // Ramp up glow as wheel spins
    glowControls.start({ opacity: [0.1, 0.4, 0.8], scale: [0.9, 1.1, 1.3] }, { duration: 3, ease: 'easeIn' });

    const extraSpins  = 6 + Math.floor(Math.random() * 3);
    const targetIndex = Math.floor(Math.random() * SEGMENT_COUNT);
    const targetAngle = targetIndex * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
    const spinTo = extraSpins * 360 + (360 - targetAngle);
    totalRotation.current += spinTo;

    await controls.start({
      rotate: totalRotation.current,
      transition: { duration: 5 + Math.random() * 1.5, ease: [0.17, 0.67, 0.08, 1.0] },
    });

    setLanded(targetIndex);
    setStep('suspense');
    glowControls.start({ opacity: 1, scale: 1.4 }, { duration: 0.4 });
  }

  function handleUnlock() {
    setStep('unlocking');
    glowControls.start({ scale: [1.4, 2.2, 0], opacity: [1, 0.8, 0] }, { duration: 0.6 });
    setTimeout(() => setStep('result'), 650);
  }

  function handleContinue() {
    if (!seg) return;
    onResult(seg.emotionKey, seg.mood);
  }

  return (
    <div className="ide-screen">
      <motion.div
        className="ide-bg-image"
        style={{ backgroundImage: `url(${bgRef.current})` }}
        initial={{ scale: 1.06 }}
        animate={{ scale: 1.0 }}
        transition={{ duration: 14, ease: 'easeOut' }}
      />
      <div className="ide-bg-overlay ide-bg-overlay-deep" />

      {/* Ambient glow that intensifies during spin */}
      <motion.div
        className="ide-wheel-ambient-glow"
        animate={glowControls}
        initial={{ opacity: 0, scale: 0.8 }}
        style={{ background: seg ? `radial-gradient(ellipse 60% 50% at 50% 50%, ${seg.color}30 0%, transparent 70%)` : 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(98,172,255,0.15) 0%, transparent 70%)' }}
      />

      <div className="ide-wheel-inner">
        {/* Header */}
        <motion.div
          className="ide-act-mini-header"
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <button className="ide-back-btn" onClick={onBack}>‹ Terug</button>
          <span className="ide-act-mini-title">🎡 Draai het rad</span>
        </motion.div>

        {/* Status label */}
        <AnimatePresence mode="wait">
          {step === 'idle' && (
            <motion.p key="s-idle" className="ide-wheel-status"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            >Tik om het rad te draaien</motion.p>
          )}
          {step === 'spinning' && (
            <motion.p key="s-spin" className="ide-wheel-status ide-wheel-status-glow"
              initial={{ opacity: 0 }} animate={{ opacity: [0.5, 1, 0.5] }} exit={{ opacity: 0 }}
              transition={{ duration: 1.2, repeat: Infinity }}
            >Draaien…</motion.p>
          )}
          {step === 'suspense' && (
            <motion.p key="s-sus" className="ide-wheel-status ide-wheel-status-suspense"
              initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >Bijna…</motion.p>
          )}
          {step === 'unlocking' && (
            <motion.p key="s-unlock" className="ide-wheel-status ide-wheel-status-glow"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            >Ontgrendelen…</motion.p>
          )}
          {step === 'result' && seg && (
            <motion.p key="s-result" className="ide-wheel-status"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            >Jouw thema:</motion.p>
          )}
        </AnimatePresence>

        {/* Wheel */}
        <AnimatePresence mode="wait">
          {step !== 'result' ? (
            <motion.div
              key="wheel"
              className="ide-wheel-wrap"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, y: -40 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Pointer */}
              <motion.div
                className="ide-wheel-pointer"
                animate={step === 'suspense' ? { scale: [1, 1.3, 1], color: [seg?.color ?? '#fff', '#fff'] } : {}}
                transition={{ duration: 0.5, repeat: step === 'suspense' ? Infinity : 0 }}
              >▼</motion.div>

              <motion.div className="ide-wheel-disc-wrap" animate={controls}>
                <svg viewBox="0 0 300 300" width="280" height="280" className="ide-wheel-svg">
                  <defs>
                    <filter id="wheel-glow">
                      <feGaussianBlur stdDeviation="5" result="blur" />
                      <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                    </filter>
                  </defs>
                  {WHEEL_SEGMENTS.map((s, i) => {
                    const startAngle = (i * SEGMENT_ANGLE - 90) * (Math.PI / 180);
                    const endAngle   = ((i + 1) * SEGMENT_ANGLE - 90) * (Math.PI / 180);
                    const r = 138; const cx = 150; const cy = 150;
                    const x1 = cx + r * Math.cos(startAngle);
                    const y1 = cy + r * Math.sin(startAngle);
                    const x2 = cx + r * Math.cos(endAngle);
                    const y2 = cy + r * Math.sin(endAngle);
                    const midAngle = ((i + 0.5) * SEGMENT_ANGLE - 90) * (Math.PI / 180);
                    const tr = 92;
                    const tx = cx + tr * Math.cos(midAngle);
                    const ty = cy + tr * Math.sin(midAngle);
                    const textAngle = (i + 0.5) * SEGMENT_ANGLE;
                    const isLanded = landed === i;
                    return (
                      <g key={i}>
                        <path
                          d={`M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`}
                          fill={s.color}
                          opacity={isLanded && step === 'suspense' ? 0.38 : 0.16}
                          stroke={s.color}
                          strokeWidth="1"
                        />
                        <path
                          d={`M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`}
                          fill="none" stroke={s.color}
                          strokeWidth={isLanded && step === 'suspense' ? 2.5 : 1.5}
                          opacity={isLanded && step === 'suspense' ? 1 : 0.45}
                        />
                        <text
                          x={tx} y={ty} textAnchor="middle" dominantBaseline="middle"
                          fontSize="11" fontWeight="700" fill={s.color}
                          transform={`rotate(${textAngle}, ${tx}, ${ty})`}
                          style={{ fontFamily: '-apple-system, Inter, sans-serif' }}
                        >
                          {s.emoji} {s.label.length > 10 ? s.label.slice(0, 10) + '…' : s.label}
                        </text>
                      </g>
                    );
                  })}
                  <circle cx="150" cy="150" r="22" fill="#0d1525" stroke="rgba(168,196,255,0.3)" strokeWidth="2" />
                  <circle cx="150" cy="150" r="8" fill="rgba(168,196,255,0.5)" />
                  <circle cx="150" cy="150" r="138" fill="none" stroke="rgba(168,196,255,0.18)" strokeWidth="1.5" />
                </svg>
                <div className="ide-wheel-ring" />
              </motion.div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Action buttons / result */}
        <AnimatePresence mode="wait">
          {step === 'idle' && (
            <motion.button
              key="btn-spin"
              className="ide-btn-primary ide-wheel-spin-btn"
              whileTap={{ scale: 0.95 }} whileHover={{ scale: 1.03 }}
              onClick={handleSpin}
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: 0.3 }}
            >
              🎡 Draai het rad
            </motion.button>
          )}

          {step === 'suspense' && seg && (
            <motion.div
              key="btn-unlock"
              className="ide-wheel-suspense-wrap"
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45 }}
            >
              {/* Pulsing result peek */}
              <motion.div
                className="ide-wheel-peek"
                style={{ borderColor: `${seg.color}66`, boxShadow: `0 0 28px ${seg.color}33` }}
                animate={{ boxShadow: [`0 0 20px ${seg.color}22`, `0 0 48px ${seg.color}55`, `0 0 20px ${seg.color}22`] }}
                transition={{ duration: 1.4, repeat: Infinity }}
              >
                <motion.span
                  className="ide-wheel-peek-emoji"
                  animate={{ scale: [1, 1.12, 1] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                >{seg.emoji}</motion.span>
                <span className="ide-wheel-peek-label" style={{ color: seg.color }}>{seg.label}</span>
              </motion.div>

              <motion.button
                className="ide-btn-primary ide-wheel-unlock-btn"
                style={{ background: `linear-gradient(135deg, ${seg.color}cc, ${seg.color})`, color: '#04060a' }}
                whileTap={{ scale: 0.95 }} whileHover={{ scale: 1.03 }}
                onClick={handleUnlock}
                animate={{ boxShadow: [`0 4px 24px ${seg.color}44`, `0 4px 40px ${seg.color}88`, `0 4px 24px ${seg.color}44`] }}
                transition={{ duration: 1.6, repeat: Infinity }}
              >
                Tik om te ontgrendelen ✦
              </motion.button>
            </motion.div>
          )}

          {step === 'result' && seg && (
            <motion.div
              key="result-card"
              className="ide-wheel-result-full"
              initial={{ opacity: 0, scale: 0.88, y: 32 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Category reveal */}
              <motion.div
                className="ide-wheel-result-category"
                style={{ background: `${seg.color}18`, borderColor: `${seg.color}44` }}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <motion.span
                  className="ide-wheel-result-emoji-big"
                  initial={{ scale: 0 }}
                  animate={{ scale: [0, 1.3, 1] }}
                  transition={{ delay: 0.2, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >{seg.emoji}</motion.span>
                <motion.span
                  className="ide-wheel-result-cat-label"
                  style={{ color: seg.color }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.35 }}
                >{seg.label}</motion.span>
              </motion.div>

              {/* Mood quote */}
              <motion.p
                className="ide-wheel-result-mood"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.5 }}
              >"{seg.mood}"</motion.p>

              <motion.button
                className="ide-btn-primary"
                whileTap={{ scale: 0.95 }} whileHover={{ scale: 1.03 }}
                onClick={handleContinue}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.75 }}
              >
                Ontvang jouw bericht ›
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
