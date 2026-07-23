'use client';

import { motion } from 'framer-motion';
import { viewportOnce, staggerContainer, fadeInUp } from '@/lib/animations';
import { usePublicLocale } from '@/hooks/usePublicLocale';

const MOMENT_KEYS = [
  { quoteKey: 'motivation.quote1', contextKey: 'motivation.context1' },
  { quoteKey: 'motivation.quote2', contextKey: 'motivation.context2' },
  { quoteKey: 'motivation.quote3', contextKey: 'motivation.context3' },
];

export default function MotivationMoment() {
  const { t } = usePublicLocale();
  return (
    <section className="relative py-24 sm:py-32 overflow-hidden">
      {/* Full background shift */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#080a0e] via-[#050810] to-[#080a0e]" />

      {/* Slow dual-glow atmosphere */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        animate={{ opacity: [0.5, 0.9, 0.5] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        style={{ background: 'radial-gradient(ellipse at 30% 50%, rgba(249,115,22,0.05) 0%, transparent 60%)' }}
      />
      <motion.div
        className="absolute inset-0 pointer-events-none"
        animate={{ opacity: [0.4, 0.75, 0.4] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 5 }}
        style={{ background: 'radial-gradient(ellipse at 70% 50%, rgba(59,130,246,0.04) 0%, transparent 55%)' }}
      />

      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/6 to-transparent" />

      <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8">
        {/* Section label */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          className="flex items-center justify-center gap-3 mb-16 sm:mb-20"
        >
          <div className="h-px flex-1 max-w-[80px] bg-gradient-to-r from-transparent to-white/10" />
          <span className="text-xs font-medium tracking-[0.25em] uppercase text-white/25 font-body">
            {t('motivation.overline')}
          </span>
          <div className="h-px flex-1 max-w-[80px] bg-gradient-to-l from-transparent to-white/10" />
        </motion.div>

        {/* Stacked moments */}
        <div className="space-y-20 sm:space-y-28">
          {MOMENT_KEYS.map((moment, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 48, filter: 'blur(6px)' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={viewportOnce}
              transition={{
                duration: 1.1,
                delay: i * 0.1,
                ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
              }}
              className="text-center"
            >
              {/* Context label */}
              <div className="flex items-center justify-center gap-3 mb-6">
                <div className="h-px w-8 bg-ember-500/25" />
                <span className="text-xs font-medium tracking-[0.2em] uppercase text-ember-400/45 font-body">
                  {t(moment.contextKey)}
                </span>
                <div className="h-px w-8 bg-ember-500/25" />
              </div>

              {/* Main quote */}
              <p
                className="font-heading font-bold text-white leading-[1.15] mx-auto"
                style={{
                  fontSize: 'clamp(1.6rem, 5vw, 3rem)',
                  letterSpacing: '-0.025em',
                  maxWidth: '720px',
                  textShadow: '0 0 60px rgba(249,115,22,0.08)',
                }}
              >
                {t(moment.quoteKey)}
              </p>

              {/* Decorative underline */}
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={viewportOnce}
                transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
                className="mt-6 mx-auto h-px max-w-[60px] bg-gradient-to-r from-transparent via-ember-500/30 to-transparent origin-center"
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
