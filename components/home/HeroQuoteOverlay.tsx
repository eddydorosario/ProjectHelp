'use client';

import { motion } from 'framer-motion';
import { useInView } from 'framer-motion';
import { useRef } from 'react';
import { cinematicReveal, viewportOnce } from '@/lib/animations';

interface HeroQuoteOverlayProps {
  quote: string;
  author?: string;
  accentColor?: 'ember' | 'ocean';
}

export default function HeroQuoteOverlay({
  quote,
  author,
  accentColor = 'ember',
}: HeroQuoteOverlayProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, viewportOnce);

  const accentClass = accentColor === 'ember' ? 'from-ember-500 to-ember-400' : 'from-ocean-500 to-ocean-400';
  const glowClass = accentColor === 'ember' ? 'text-glow-ember' : 'text-glow-ocean';

  return (
    <div ref={ref} className="relative py-2">
      {/* Leading quote mark */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={isInView ? { opacity: 1, scale: 1 } : {}}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={`text-8xl sm:text-9xl font-heading font-black leading-none mb-4 bg-gradient-to-r ${accentClass} bg-clip-text text-transparent opacity-20`}
        aria-hidden
      >
        &ldquo;
      </motion.div>

      <motion.blockquote
        variants={cinematicReveal}
        initial="hidden"
        animate={isInView ? 'visible' : 'hidden'}
        className={`font-heading font-bold text-display-lg text-white leading-tight ${glowClass}`}
      >
        {quote}
      </motion.blockquote>

      {author && (
        <motion.cite
          initial={{ opacity: 0, y: 12 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="not-italic mt-4 block text-sm text-white/40 font-body tracking-wide"
        >
          — {author}
        </motion.cite>
      )}
    </div>
  );
}
