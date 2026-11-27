'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';

// Minimal GET REAL top bar: back to Project HELP + module label.
// Deliberately simpler than the main site navbar (immersive experience).

interface GetRealBarProps {
  moduleTitle?: string;
}

export default function GetRealBar({ moduleTitle }: GetRealBarProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-40 glass-strong border-b border-white/8"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Project HELP</span>
          <span className="sm:hidden">HELP</span>
        </Link>
        <div className="flex items-center gap-2.5 min-w-0">
          {moduleTitle && (
            <span className="text-white/70 text-sm font-heading font-semibold truncate">{moduleTitle}</span>
          )}
          <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-ember-400 shrink-0">
            GET REAL
          </span>
        </div>
      </div>
    </motion.div>
  );
}
