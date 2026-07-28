'use client';

import { motion } from 'framer-motion';
import { Bookmark } from 'lucide-react';

export function HelpWallSaveButton({ saved, onSave, size = 'sm' }: {
  saved: boolean; onSave: () => void; size?: 'sm' | 'md';
}) {
  return (
    <motion.button
      onClick={onSave}
      whileTap={{ scale: 0.85 }}
      aria-label={saved ? 'Remove from saved' : 'Save message'}
      className={`flex items-center gap-1.5 rounded-xl border font-body font-medium transition-all duration-200 ${
        size === 'md' ? 'px-4 py-2 text-sm' : 'px-3 py-1.5 text-xs'
      } ${
        saved
          ? 'bg-help-500/15 border-help-500/35 text-help-400 shadow-[0_0_14px_rgba(255,209,0,0.18)]'
          : 'border-white/[0.08] text-white/40 hover:border-help-500/30 hover:text-help-400 hover:bg-help-500/[0.07]'
      }`}
    >
      <motion.span
        animate={saved ? { scale: [1, 1.35, 1] } : { scale: 1 }}
        transition={{ duration: 0.3, ease: 'backOut' }}
      >
        <Bookmark className={`${size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5'} ${saved ? 'fill-help-400' : ''}`} />
      </motion.span>
      {size === 'md' && <span>{saved ? '' : ''}</span>}
    </motion.button>
  );
}
