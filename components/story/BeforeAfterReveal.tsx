'use client';

import { motion } from 'framer-motion';
import { viewportOnce } from '@/lib/animations';
import { usePublicLocale } from '@/hooks/usePublicLocale';

interface BeforeAfterRevealProps {
  beforeText: string;
  afterText: string;
}

export default function BeforeAfterReveal({ beforeText, afterText }: BeforeAfterRevealProps) {
  const { t } = usePublicLocale();
  return (
    <div className="relative py-20 sm:py-28 overflow-hidden">
      {/* Background — slightly different shade to signal a new chapter */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#080a0e] via-[#07090e] to-[#080a0e]" />

      {/* Dual colour glow: cool on left, warm on right */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 20% 50%, rgba(59,130,246,0.06) 0%, transparent 55%), radial-gradient(ellipse at 80% 50%, rgba(249,115,22,0.07) 0%, transparent 55%)',
        }}
      />

      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/8 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/8 to-transparent" />

      <div className="relative z-10 max-w-5xl mx-auto px-5 sm:px-10">

        {/* Chapter label */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.7 }}
          className="flex items-center justify-center gap-4 mb-14"
        >
          <div className="h-px flex-1 max-w-[100px] bg-gradient-to-r from-transparent to-ocean-500/30" />
          <span className="text-xs font-medium tracking-[0.25em] uppercase text-white/30 font-body">
            {t('beforeAfter.label')}
          </span>
          <div className="h-px flex-1 max-w-[100px] bg-gradient-to-l from-transparent to-ember-500/30" />
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">

          {/* ─── Before card ──────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, x: -40, filter: 'blur(8px)' }}
            whileInView={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
            viewport={viewportOnce}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
          >
            <div className="relative rounded-2xl overflow-hidden h-full" style={{ background: 'rgba(10,15,28,0.8)', border: '1px solid rgba(59,130,246,0.12)' }}>
              {/* Cool top edge accent */}
              <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-ocean-500/30 to-transparent" />

              <div className="p-7 sm:p-8 h-full flex flex-col">
                {/* Label */}
                <div className="flex items-center gap-2.5 mb-6">
                  <div className="w-6 h-6 rounded-lg bg-ocean-500/10 border border-ocean-500/20 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-ocean-400/60" />
                  </div>
                  <span className="text-xs font-medium tracking-[0.2em] uppercase text-ocean-400/55 font-body">
                    {t('beforeAfter.before')}
                  </span>
                </div>

                <p className="font-body text-white/45 leading-relaxed flex-1 italic" style={{ fontSize: 'clamp(0.9rem, 2vw, 1rem)' }}>
                  &ldquo;{beforeText}&rdquo;
                </p>
              </div>
            </div>
          </motion.div>

          {/* ─── After card ───────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, x: 40, filter: 'blur(8px)' }}
            whileInView={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
            viewport={viewportOnce}
            transition={{ duration: 1, delay: 0.18, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
          >
            <div className="relative rounded-2xl overflow-hidden h-full" style={{ background: 'rgba(18,12,8,0.9)', border: '1px solid rgba(249,115,22,0.15)' }}>
              {/* Warm ambient glow inside card */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{ background: 'radial-gradient(ellipse at 30% 20%, rgba(249,115,22,0.1) 0%, transparent 65%)' }}
              />
              {/* Warm top edge */}
              <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-ember-500/50 to-transparent" />

              <div className="relative z-10 p-7 sm:p-8 h-full flex flex-col">
                {/* Label */}
                <div className="flex items-center gap-2.5 mb-6">
                  <div className="w-6 h-6 rounded-lg bg-ember-500/12 border border-ember-500/25 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-ember-400" />
                  </div>
                  <span className="text-xs font-medium tracking-[0.2em] uppercase text-ember-400/65 font-body">
                    {t('beforeAfter.now')}
                  </span>
                </div>

                <p className="font-body text-white/80 leading-relaxed flex-1 italic" style={{ fontSize: 'clamp(0.9rem, 2vw, 1rem)' }}>
                  &ldquo;{afterText}&rdquo;
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
