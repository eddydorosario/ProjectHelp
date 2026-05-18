'use client';

import { motion } from 'framer-motion';

interface ScrollIndicatorProps {
  label?: string;
  className?: string;
}

export default function ScrollIndicator({ label = 'Scroll', className = '' }: ScrollIndicatorProps) {
  return (
    <motion.div
      className={`flex flex-col items-center gap-2 ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 2, duration: 1 }}
    >
      <span className="text-xs text-white/30 font-body tracking-[0.2em] uppercase">{label}</span>
      <motion.div
        className="w-px h-12 bg-gradient-to-b from-transparent via-ember-500/50 to-transparent"
        animate={{ scaleY: [0.5, 1, 0.5], opacity: [0.4, 0.8, 0.4] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      />
    </motion.div>
  );
}
