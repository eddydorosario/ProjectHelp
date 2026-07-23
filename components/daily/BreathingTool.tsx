'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { viewportOnce } from '@/lib/animations';
import { usePublicLocale } from '@/hooks/usePublicLocale';

type Phase = 'idle' | 'inhale' | 'hold' | 'exhale' | 'rest';

interface BreathCycle {
  inhale: number;
  hold: number;
  exhale: number;
  rest: number;
}

const CYCLE: BreathCycle = { inhale: 4, hold: 1, exhale: 6, rest: 2 };

const PHASE_KEYS: Record<Phase, string> = {
  idle:   'breathing.idle',
  inhale: 'breathing.inhale',
  hold:   'breathing.hold',
  exhale: 'breathing.exhale',
  rest:   '...',
};

const PHASE_COLORS: Record<Phase, string> = {
  idle:   'rgba(59,130,246,0.15)',
  inhale: 'rgba(59,130,246,0.25)',
  hold:   'rgba(148,163,184,0.15)',
  exhale: 'rgba(249,115,22,0.18)',
  rest:   'rgba(30,41,59,0.1)',
};

export default function BreathingTool({ autoStart = false }: { autoStart?: boolean }) {
  const { t } = usePublicLocale();
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState<Phase>('idle');
  const [countdown, setCountdown] = useState(0);
  const [cycles, setCycles] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const phaseRef = useRef<Phase>('idle');

  const runCycle = () => {
    const sequence: { phase: Phase; duration: number }[] = [
      { phase: 'inhale', duration: CYCLE.inhale },
      { phase: 'hold',   duration: CYCLE.hold },
      { phase: 'exhale', duration: CYCLE.exhale },
      { phase: 'rest',   duration: CYCLE.rest },
    ];

    let totalMs = 0;
    sequence.forEach(({ phase: p, duration }) => {
      for (let s = duration; s >= 0; s--) {
        const delay = totalMs + (duration - s) * 1000;
        setTimeout(() => {
          if (!phaseRef.current || phaseRef.current === 'idle') return;
          phaseRef.current = p;
          setPhase(p);
          setCountdown(s);
        }, delay);
      }
      totalMs += duration * 1000;
    });

    return totalMs;
  };

  useEffect(() => {
    if (autoStart) {
      setActive(true);
    }
  }, [autoStart]);

  useEffect(() => {
    if (!active) return;

    phaseRef.current = 'inhale';
    setPhase('inhale');

    const loop = () => {
      const cycleDuration = runCycle();
      timerRef.current = setTimeout(() => {
        setCycles((c) => c + 1);
        if (phaseRef.current !== 'idle') loop();
      }, cycleDuration);
    };

    loop();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [active]);

  const handleStart = () => {
    setCycles(0);
    setActive(true);
  };

  const handleStop = () => {
    phaseRef.current = 'idle';
    setActive(false);
    setPhase('idle');
    setCountdown(0);
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  // Circle scale based on phase
  const circleScale = phase === 'inhale' ? 1.55
    : phase === 'hold'   ? 1.55
    : phase === 'exhale' ? 1.0
    : phase === 'rest'   ? 0.95
    : 1.0;

  const circleDuration = phase === 'inhale' ? CYCLE.inhale
    : phase === 'exhale' ? CYCLE.exhale
    : 0.4;

  return (
    <section className="relative py-20 sm:py-28 overflow-hidden">
      {/* Dark cinematic background */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#080a0e] via-[#04060c] to-[#080a0e]" />

      {/* Ambient pulse behind tool */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        animate={{
          background: [
            `radial-gradient(ellipse at 50% 50%, ${PHASE_COLORS[phase]} 0%, transparent 60%)`,
            `radial-gradient(ellipse at 50% 50%, ${PHASE_COLORS[phase]} 0%, transparent 55%)`,
          ],
        }}
        transition={{ duration: 1, ease: 'easeInOut' }}
      />

      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/6 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/6 to-transparent" />

      <div className="relative z-10 max-w-lg mx-auto px-5 sm:px-8 text-center">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.7 }}
          className="mb-12"
        >
          <div className="flex items-center justify-center gap-3 mb-5">
            <div className="h-px w-8 bg-ocean-500/40" />
            <span className="text-xs font-medium tracking-[0.22em] uppercase text-ocean-400/55 font-body">
              {t('breathing.overline')}
            </span>
            <div className="h-px w-8 bg-ocean-500/40" />
          </div>
          <h2
            className="font-heading font-bold text-white mb-3"
            style={{ fontSize: 'clamp(1.5rem, 4vw, 2rem)', letterSpacing: '-0.02em' }}
          >
            {t('breathing.heading')}
          </h2>
          <p className="text-white/35 font-body text-sm">
            {t('breathing.helper')}
          </p>
        </motion.div>

        {/* Breathing circle */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={viewportOnce}
          transition={{ duration: 0.8 }}
          className="relative flex items-center justify-center mb-12"
          style={{ height: '240px' }}
        >
          {/* Outermost soft halo */}
          <motion.div
            className="absolute rounded-full"
            animate={{
              scale: active ? [1, circleScale * 1.15, 1] : 1,
              opacity: active ? [0.06, 0.14, 0.06] : 0.06,
            }}
            transition={{ duration: circleDuration, ease: 'easeInOut' }}
            style={{
              width: 200,
              height: 200,
              background: 'radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)',
            }}
          />

          {/* Middle ring */}
          <motion.div
            className="absolute rounded-full border border-white/6"
            animate={{ scale: active ? circleScale * 1.05 : 1 }}
            transition={{ duration: circleDuration, ease: 'easeInOut' }}
            style={{ width: 160, height: 160 }}
          />

          {/* Main breathing circle */}
          <motion.div
            className="relative rounded-full flex items-center justify-center"
            animate={{
              scale: active ? circleScale : 1,
              boxShadow: active
                ? [`0 0 40px ${PHASE_COLORS[phase]}`, `0 0 60px ${PHASE_COLORS[phase]}`]
                : `0 0 20px rgba(59,130,246,0.1)`,
            }}
            transition={{ duration: circleDuration, ease: 'easeInOut' }}
            style={{
              width: 120,
              height: 120,
              background: 'radial-gradient(circle at 40% 35%, rgba(100,140,220,0.18) 0%, rgba(20,30,60,0.8) 100%)',
              border: '1px solid rgba(100,140,220,0.15)',
            }}
          >
            {/* Phase label inside circle */}
            <AnimatePresence mode="wait">
              <motion.div
                key={phase}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.3 }}
                className="text-center px-3"
              >
                {active && countdown > 0 && (
                  <div className="text-2xl font-heading font-bold text-white/90 leading-none mb-0.5 tabular-nums">
                    {countdown}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </motion.div>

        {/* Phase label */}
        <AnimatePresence mode="wait">
          <motion.p
            key={phase}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="font-heading font-medium text-white/70 text-base mb-8"
          >
            {t(PHASE_KEYS[phase])}
          </motion.p>
        </AnimatePresence>

        {/* Controls */}
        {!active ? (
          <motion.button
            onClick={handleStart}
            className="px-8 py-3.5 rounded-xl text-sm font-semibold text-white border border-ocean-500/30 hover:border-ocean-400/50 transition-all duration-300"
            style={{ background: 'rgba(59,130,246,0.12)' }}
            whileHover={{ scale: 1.04, boxShadow: '0 0 30px rgba(59,130,246,0.2)' }}
            whileTap={{ scale: 0.97 }}
          >
            {t('breathing.start')}
          </motion.button>
        ) : (
          <div className="flex flex-col items-center gap-3">
            {cycles > 0 && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-xs text-white/25 font-body tabular-nums"
              >
                {cycles} {cycles === 1 ? t('breathing.cyclesSingular') : t('breathing.cyclesPlural')} {t('breathing.completed')}
              </motion.p>
            )}
            <button
              onClick={handleStop}
              className="text-xs text-white/25 font-body hover:text-white/50 transition-colors duration-200"
            >
              {t('breathing.stop')}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
