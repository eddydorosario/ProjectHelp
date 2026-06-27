'use client';

import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import SectionContainer from '@/components/layout/SectionContainer';
import { staggerContainer, fadeInUp, viewportOnce } from '@/lib/animations';
import { usePublicLocale } from '@/hooks/usePublicLocale';

export default function EmotionalIntro() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, viewportOnce);
  const { t } = usePublicLocale();

  const lines = [
    t('home.emotional.line1'),
    t('home.emotional.line2'),
    t('home.emotional.line3'),
  ];

  return (
    <SectionContainer className="relative overflow-hidden" padding="lg">
      {/* Background glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, rgba(255,209,0,0.04) 0%, transparent 70%)' }}
      />

      <div ref={ref} className="max-w-3xl mx-auto text-center">
        {/* Label */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="flex items-center justify-center gap-3 mb-10"
        >
          <div className="h-px w-12 bg-gradient-to-r from-transparent to-help-500/50" />
          <span className="text-xs font-medium tracking-[0.2em] uppercase text-help-500/70 font-body">
            {t('home.emotional.label')}
          </span>
          <div className="h-px w-12 bg-gradient-to-l from-transparent to-help-500/50" />
        </motion.div>

        {/* Emotional lines */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="space-y-3 mb-12"
        >
          {lines.map((line, i) => (
            <motion.p
              key={i}
              variants={fadeInUp}
              className={`
                font-heading font-semibold leading-snug
                ${i === 1 ? 'text-display-md text-white/90' : 'text-display-md text-white/55'}
              `}
            >
              {i === 1 ? (
                <span className="gradient-text-help-warm">{line}</span>
              ) : line}
            </motion.p>
          ))}
        </motion.div>

        {/* Body copy */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="space-y-4"
        >
          <motion.p variants={fadeInUp} className="text-white/55 font-body text-base sm:text-lg leading-relaxed">
            {t('home.emotional.body1')}
          </motion.p>
          <motion.p variants={fadeInUp} className="text-white/40 font-body text-sm sm:text-base leading-relaxed">
            {t('home.emotional.body2')}
          </motion.p>
        </motion.div>
      </div>
    </SectionContainer>
  );
}
