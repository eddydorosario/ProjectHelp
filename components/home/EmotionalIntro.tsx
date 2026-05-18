'use client';

import { motion } from 'framer-motion';
import { useInView } from 'framer-motion';
import { useRef } from 'react';
import SectionContainer from '@/components/layout/SectionContainer';
import { staggerContainer, fadeInUp, viewportOnce } from '@/lib/animations';

export default function EmotionalIntro() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, viewportOnce);

  const lines = [
    'Je hoeft het niet alleen te dragen.',
    'Je hoeft niet sterk te zijn.',
    'Je mag gewoon zijn wie je bent.',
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
            Voor jou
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
                ${i === 1 ? '' : ''}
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
            Project HELP is een veilige, oordeelvrije plek voor jongeren die worstelen met dingen die van buiten
            misschien onzichtbaar lijken — angst, eenzaamheid, identiteit, thuis, de toekomst.
          </motion.p>
          <motion.p variants={fadeInUp} className="text-white/40 font-body text-sm sm:text-base leading-relaxed">
            Hier vind je verhalen van anderen, tools om jezelf beter te begrijpen, en mensen die er echt voor je zijn.
          </motion.p>
        </motion.div>
      </div>
    </SectionContainer>
  );
}
