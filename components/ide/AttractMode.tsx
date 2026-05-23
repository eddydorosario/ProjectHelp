'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';

const ATTRACT_QUOTES = [
  { text: 'Jouw verhaal begint hier.', sub: 'Ontdek jouw IDE Moment' },
  { text: 'Wie ben jij vandaag?',       sub: 'Kies jouw emotie' },
  { text: 'Elke dag een nieuwe kans.',  sub: 'Start met IDE' },
  { text: 'Wat voel jij op dit moment?', sub: 'Tap om te beginnen' },
  { text: 'Jij bent niet alleen.',      sub: 'Project HELP is er voor jou' },
];

const COLORS = ['#FFD700', '#EC4899', '#22D3EE', '#EF4444', '#6B9FD4', '#A78BFA'];

interface AttractModeProps {
  onInteract: () => void;
  staff?: { name: string; city: string; event: string } | null;
}

export default function AttractMode({ onInteract, staff }: AttractModeProps) {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [colorIdx, setColorIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setQuoteIdx(i => (i + 1) % ATTRACT_QUOTES.length);
      setColorIdx(i => (i + 1) % COLORS.length);
    }, 4000);
    return () => clearInterval(t);
  }, []);

  const glow = COLORS[colorIdx];
  const quote = ATTRACT_QUOTES[quoteIdx];

  return (
    <motion.div
      className="ide-attract-root"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
      onClick={onInteract}
      onPointerDown={onInteract}
    >
      {/* Ambient slow-moving gradient */}
      <motion.div
        className="ide-attract-bg"
        animate={{
          background: [
            `radial-gradient(ellipse 80% 70% at 30% 25%, ${glow}18 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 75% 80%, ${glow}10 0%, transparent 55%), #04060a`,
            `radial-gradient(ellipse 80% 70% at 70% 75%, ${glow}18 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 25% 20%, ${glow}10 0%, transparent 55%), #04060a`,
          ],
        }}
        transition={{ duration: 8, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
      />

      {/* Floating orbs */}
      {[0, 1, 2].map(i => (
        <motion.div
          key={i}
          className="ide-attract-orb"
          style={{
            width:  120 + i * 60,
            height: 120 + i * 60,
            left:   `${15 + i * 28}%`,
            top:    `${20 + i * 18}%`,
            background: `radial-gradient(circle, ${glow}22, transparent)`,
          }}
          animate={{
            y:       [0, -30 - i * 12, 0],
            opacity: [0.3, 0.65, 0.3],
            scale:   [0.92, 1.08, 0.92],
          }}
          transition={{
            duration: 6 + i * 2,
            delay:    i * 1.5,
            repeat:   Infinity,
            ease:     'easeInOut',
          }}
        />
      ))}

      {/* Floating activity chips */}
      {(['😊', '🔥', '❤️', '😎', '😔'].map((emoji, i) => (
        <motion.div
          key={emoji}
          className="ide-attract-chip"
          style={{
            left:   `${8 + i * 18}%`,
            bottom: `${26 + (i % 2) * 8}%`,
          }}
          animate={{
            y:       [0, -14, 0],
            opacity: [0.28, 0.55, 0.28],
          }}
          transition={{
            duration: 3.5 + i * 0.6,
            delay:    i * 0.8,
            repeat:   Infinity,
            ease:     'easeInOut',
          }}
        >
          {emoji}
        </motion.div>
      )))}

      {/* Center content */}
      <div className="ide-attract-center">
        {/* IDE Logo */}
        <motion.div
          className="ide-attract-logo"
          animate={{ opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Image
            src="/Logo_ide copy copy.png"
            alt="IDE logo"
            width={200}
            height={113}
            className="ide-attract-logo-img"
          />
        </motion.div>

        {/* Quote rotator */}
        <AnimatePresence mode="wait">
          <motion.div
            key={quoteIdx}
            className="ide-attract-quote-block"
            initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div
              className="ide-attract-glow-line"
              style={{ background: `linear-gradient(90deg, transparent, ${glow}, transparent)` }}
            />
            <p className="ide-attract-quote">{quote.text}</p>
            <p className="ide-attract-sub">{quote.sub}</p>
          </motion.div>
        </AnimatePresence>

        {/* Pulse CTA */}
        <motion.div
          className="ide-attract-cta"
          style={{ borderColor: `${glow}55`, background: `${glow}12`, color: glow }}
          animate={{ scale: [1, 1.04, 1], boxShadow: [`0 0 0 0 ${glow}00`, `0 0 28px ${glow}28`, `0 0 0 0 ${glow}00`] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          Tap om te starten
        </motion.div>
      </div>

      {/* Staff context pill */}
      {staff?.city && (
        <motion.div
          className="ide-attract-staff-pill"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 0.7, y: 0 }}
          transition={{ delay: 1.2 }}
        >
          {staff.event || `IDE · ${staff.city}`}
        </motion.div>
      )}

      {/* Quote dots indicator */}
      <div className="ide-attract-dots">
        {ATTRACT_QUOTES.map((_, i) => (
          <div
            key={i}
            className="ide-attract-dot"
            style={{ background: i === quoteIdx ? glow : 'rgba(255,255,255,0.2)' }}
          />
        ))}
      </div>
    </motion.div>
  );
}
