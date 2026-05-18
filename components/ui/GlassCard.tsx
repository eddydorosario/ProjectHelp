'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { hoverLift } from '@/lib/animations';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  glow?: 'ember' | 'ocean' | 'dusk' | 'none';
  onClick?: () => void;
}

const glowClasses = {
  ember: 'hover:shadow-[0_0_40px_rgba(249,115,22,0.15)]',
  ocean: 'hover:shadow-[0_0_40px_rgba(59,130,246,0.12)]',
  dusk: 'hover:shadow-[0_0_40px_rgba(139,92,246,0.1)]',
  none: '',
};

export default function GlassCard({
  children,
  className = '',
  hover = true,
  glow = 'none',
  onClick,
}: GlassCardProps) {
  return (
    <motion.div
      className={`
        glass rounded-2xl border border-white/6 transition-all duration-300
        ${hover ? 'cursor-pointer' : ''}
        ${glowClasses[glow]}
        ${className}
      `}
      whileHover={hover ? hoverLift : undefined}
      onClick={onClick}
    >
      {children}
    </motion.div>
  );
}
