'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';

function HeartParticles({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 7 }, (_, i) => (
        <motion.div
          key={i}
          className="absolute bottom-4 text-rose-400/80 text-xs select-none"
          style={{ left: `${30 + Math.random() * 40}%` }}
          initial={{ opacity: 1, y: 0, scale: 0.5 }}
          animate={{ opacity: 0, y: -55, scale: 1.1 + Math.random() * 0.4, x: (Math.random() - 0.5) * 40 }}
          transition={{ duration: 0.85, delay: i * 0.065, ease: 'easeOut' }}
        >
          ❤
        </motion.div>
      ))}
    </div>
  );
}

export function HelpWallLikeButton({ count, liked, onLike, size = 'sm' }: {
  count: number; liked: boolean; onLike: () => void; size?: 'sm' | 'md';
}) {
  const [burst, setBurst] = useState(false);

  function handleClick() {
    if (!liked) { setBurst(true); setTimeout(() => setBurst(false), 1000); }
    onLike();
  }

  return (
    <div className="relative">
      <HeartParticles active={burst} />
      <motion.button
        onClick={handleClick}
        whileTap={{ scale: 0.85 }}
        className={`relative flex items-center gap-1.5 rounded-xl border font-body font-medium transition-all duration-200 ${
          size === 'md' ? 'px-4 py-2 text-sm' : 'px-3 py-1.5 text-xs'
        } ${
          liked
            ? 'bg-rose-500/15 border-rose-500/35 text-rose-400 shadow-[0_0_14px_rgba(244,63,94,0.18)]'
            : 'border-white/[0.08] text-white/40 hover:border-rose-500/30 hover:text-rose-400 hover:bg-rose-500/[0.07]'
        }`}
      >
        <motion.span
          animate={liked ? { scale: [1, 1.45, 1] } : { scale: 1 }}
          transition={{ duration: 0.35, ease: 'backOut' }}
        >
          <Heart className={`${size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5'} ${liked ? 'fill-rose-400' : ''}`} />
        </motion.span>
        <span>{count}</span>
      </motion.button>
    </div>
  );
}
