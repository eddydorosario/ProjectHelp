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

export default function SpinWheel({ onResult, onBack }: SpinWheelProps) {
  const bgRef = useRef(randomFrom(BACKGROUNDS));
  const controls = useAnimation();
  const [spinning, setSpinning] = useState(false);
  const [landed, setLanded] = useState<number | null>(null);
  const totalRotation = useRef(0);

  async function handleSpin() {
    if (spinning || landed !== null) return;
    setSpinning(true);

    const extraSpins = 5 + Math.floor(Math.random() * 4); // 5–8 full spins
    const targetIndex = Math.floor(Math.random() * SEGMENT_COUNT);
    // We want the pointer (top/0°) to land on targetIndex
    // segment[i] centre = i * SEGMENT_ANGLE + SEGMENT_ANGLE/2
    const targetAngle = targetIndex * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
    const spinTo = extraSpins * 360 + (360 - targetAngle);
    totalRotation.current += spinTo;

    await controls.start({
      rotate: totalRotation.current,
      transition: {
        duration: 4.5 + Math.random() * 1.5,
        ease: [0.17, 0.67, 0.3, 1.0],
      },
    });

    setSpinning(false);
    setLanded(targetIndex);
  }

  const seg = landed !== null ? WHEEL_SEGMENTS[landed] : null;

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

        {/* Wheel */}
        <motion.div
          className="ide-wheel-wrap"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Pointer */}
          <div className="ide-wheel-pointer">▼</div>

          {/* SVG wheel */}
          <motion.div className="ide-wheel-disc-wrap" animate={controls}>
            <svg
              viewBox="0 0 300 300"
              width="280"
              height="280"
              className="ide-wheel-svg"
            >
              <defs>
                <filter id="wheel-glow">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
              </defs>
              {WHEEL_SEGMENTS.map((seg, i) => {
                const startAngle = (i * SEGMENT_ANGLE - 90) * (Math.PI / 180);
                const endAngle = ((i + 1) * SEGMENT_ANGLE - 90) * (Math.PI / 180);
                const r = 138;
                const cx = 150; const cy = 150;
                const x1 = cx + r * Math.cos(startAngle);
                const y1 = cy + r * Math.sin(startAngle);
                const x2 = cx + r * Math.cos(endAngle);
                const y2 = cy + r * Math.sin(endAngle);
                const midAngle = ((i + 0.5) * SEGMENT_ANGLE - 90) * (Math.PI / 180);
                const tr = 95;
                const tx = cx + tr * Math.cos(midAngle);
                const ty = cy + tr * Math.sin(midAngle);
                const textAngle = (i + 0.5) * SEGMENT_ANGLE;

                return (
                  <g key={i}>
                    <path
                      d={`M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`}
                      fill={seg.color}
                      opacity={0.18}
                      stroke={seg.color}
                      strokeWidth="1"
                    />
                    <path
                      d={`M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="1.5"
                      opacity={0.5}
                    />
                    <text
                      x={tx} y={ty}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill={seg.color}
                      transform={`rotate(${textAngle}, ${tx}, ${ty})`}
                      style={{ fontFamily: '-apple-system, Inter, sans-serif' }}
                    >
                      {seg.emoji} {seg.label.length > 10 ? seg.label.slice(0, 10) + '…' : seg.label}
                    </text>
                  </g>
                );
              })}
              {/* Center hub */}
              <circle cx="150" cy="150" r="22" fill="#0d1525" stroke="rgba(168,196,255,0.3)" strokeWidth="2" />
              <circle cx="150" cy="150" r="8" fill="rgba(168,196,255,0.5)" />
              {/* Outer ring */}
              <circle cx="150" cy="150" r="138" fill="none" stroke="rgba(168,196,255,0.2)" strokeWidth="1.5" />
            </svg>

            {/* Outer glow ring */}
            <div className="ide-wheel-ring" />
          </motion.div>
        </motion.div>

        {/* Spin button or result */}
        <AnimatePresence mode="wait">
          {landed === null ? (
            <motion.button
              key="spin-btn"
              className="ide-btn-primary ide-wheel-spin-btn"
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: 1.03 }}
              onClick={handleSpin}
              disabled={spinning}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: 0.3, duration: 0.4 }}
            >
              {spinning ? 'Draaien...' : '🎡 Draai!'}
            </motion.button>
          ) : seg ? (
            <motion.div
              key="spin-result"
              className="ide-wheel-result"
              initial={{ opacity: 0, scale: 0.88, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              style={{ borderColor: `${seg.color}55`, boxShadow: `0 0 32px ${seg.color}33` }}
            >
              <span className="ide-wheel-result-emoji">{seg.emoji}</span>
              <span className="ide-wheel-result-label" style={{ color: seg.color }}>{seg.label}</span>
              <motion.button
                className="ide-btn-primary"
                whileTap={{ scale: 0.95 }}
                whileHover={{ scale: 1.03 }}
                onClick={() => onResult(seg.emotionKey, `Je hebt "${seg.label}" gedraaid. ${seg.emoji}`)}
              >
                Ontvang jouw bericht
              </motion.button>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
