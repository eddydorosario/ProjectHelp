'use client';

import { motion } from 'framer-motion';
import { viewportOnce } from '@/lib/animations';
import { usePublicLocale } from '@/hooks/usePublicLocale';

interface ReflectionBlockProps {
  content: string;
}

export default function ReflectionBlock({ content }: ReflectionBlockProps) {
  const { t } = usePublicLocale();
  return (
    <div className="relative py-16 sm:py-22 overflow-hidden">
      {/* Very subtle ocean atmosphere */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        animate={{ opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        style={{ background: 'radial-gradient(ellipse at 50% 60%, rgba(59,130,246,0.05) 0%, transparent 65%)' }}
      />

      <div className="relative z-10 max-w-[600px] mx-auto px-6 sm:px-10">
        {/* Label with side line */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.7 }}
          className="flex items-center gap-3 mb-7"
        >
          <div className="h-px w-8 bg-gradient-to-r from-ocean-500/60 to-ocean-500/20" />
          <span className="text-xs font-medium tracking-[0.22em] uppercase text-ocean-400/50 font-body">
            {t('reflection.label')}
          </span>
        </motion.div>

        {/* Content — intimate, slightly pulled back opacity */}
        <motion.p
          initial={{ opacity: 0, y: 24, filter: 'blur(4px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={viewportOnce}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
          className="font-body text-white/55 leading-[1.95]"
          style={{ fontSize: 'clamp(0.95rem, 2vw, 1.05rem)' }}
        >
          {content}
        </motion.p>
      </div>
    </div>
  );
}
