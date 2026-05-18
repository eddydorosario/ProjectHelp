'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface AdminCardProps {
  children: ReactNode;
  className?: string;
  glow?: boolean;
}

export default function AdminCard({ children, className = '', glow = false }: AdminCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={`
        rounded-2xl border border-white/7 bg-white/[0.025] p-6
        ${glow ? 'shadow-[0_0_40px_rgba(249,115,22,0.05)]' : ''}
        ${className}
      `}
    >
      {children}
    </motion.div>
  );
}

export function AdminCardSection({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <div className="space-y-4">
      {title && (
        <h3 className="text-xs font-medium tracking-[0.2em] uppercase text-white/28 font-body border-b border-white/6 pb-2">
          {title}
        </h3>
      )}
      {children}
    </div>
  );
}
