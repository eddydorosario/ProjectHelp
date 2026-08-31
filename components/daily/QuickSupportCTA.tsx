'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { viewportOnce, staggerContainer, fadeInUp } from '@/lib/animations';
import SupportModal from '@/components/support/SupportModal';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { localePath } from '@/lib/i18n/config';

type EntryColor = 'ember' | 'ocean' | 'emerald';

const ENTRY_KEYS: {
  icon: string;
  labelKey: string;
  subKey: string;
  action: 'modal' | string;
  color: EntryColor;
  glow: string;
}[] = [
  {
    icon: '💬',
    labelKey: 'quickSupport.entry1Label',
    subKey: 'quickSupport.entry1Sub',
    action: 'modal',
    color: 'ember',
    glow: 'rgba(249,115,22,0.08)',
  },
  {
    icon: '🤝',
    labelKey: 'quickSupport.entry2Label',
    subKey: 'quickSupport.entry2Sub',
    action: '/verborgen-gevechten',
    color: 'ocean',
    glow: 'rgba(59,130,246,0.07)',
  },
  {
    icon: '🌿',
    labelKey: 'quickSupport.entry3Label',
    subKey: 'quickSupport.entry3Sub',
    action: '#ademhaling',
    color: 'emerald',
    glow: 'rgba(16,185,129,0.07)',
  },
];

const colorBorder: Record<EntryColor, string> = {
  ember:   'border-ember-500/15 hover:border-ember-400/35',
  ocean:   'border-ocean-500/15 hover:border-ocean-400/35',
  emerald: 'border-emerald-500/15 hover:border-emerald-400/30',
};

export default function QuickSupportCTA() {
  const { t, locale } = usePublicLocale();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <section className="relative py-20 sm:py-24 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#060810] to-[#080a0e]" />
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/6 to-transparent" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="text-center mb-12"
          >
            <motion.div variants={fadeInUp} className="flex items-center justify-center gap-3 mb-5">
              <div className="h-px w-8 bg-white/15" />
              <span className="text-xs font-medium tracking-[0.22em] uppercase text-white/25 font-body">
                {t('quickSupport.overline')}
              </span>
              <div className="h-px w-8 bg-white/15" />
            </motion.div>
            <motion.h2
              variants={fadeInUp}
              className="font-heading font-bold text-white mb-3"
              style={{ fontSize: 'clamp(1.5rem, 4vw, 2rem)', letterSpacing: '-0.02em' }}
            >
              {t('quickSupport.heading')}
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-white/35 font-body text-sm">
              {t('quickSupport.helper')}
            </motion.p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="grid grid-cols-1 sm:grid-cols-3 gap-4"
          >
            {ENTRY_KEYS.map((entry) => {
              const inner = (
                <div
                  className={`relative rounded-2xl border px-6 py-7 h-full transition-all duration-300 overflow-hidden ${colorBorder[entry.color]}`}
                  style={{ background: 'rgba(10,12,18,0.7)' }}
                >
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-400 pointer-events-none rounded-2xl"
                    style={{ background: `radial-gradient(ellipse at 50% 100%, ${entry.glow} 0%, transparent 65%)` }}
                  />
                  <div className="relative z-10">
                    <div className="text-2xl mb-4 leading-none">{entry.icon}</div>
                    <div className="font-heading font-semibold text-white text-sm leading-snug mb-1.5">
                      {t(entry.labelKey)}
                    </div>
                    <div className="text-white/35 font-body text-xs leading-relaxed group-hover:text-white/50 transition-colors duration-200">
                      {t(entry.subKey)}
                    </div>
                  </div>
                </div>
              );

              return (
                <motion.div key={entry.labelKey} variants={fadeInUp}>
                  {entry.action === 'modal' ? (
                    <button onClick={() => setModalOpen(true)} className="group block h-full w-full text-left">
                      {inner}
                    </button>
                  ) : (
                    <Link href={localePath(entry.action, locale)} className="group block h-full">
                      {inner}
                    </Link>
                  )}
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      <SupportModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        message={t('quickSupport.supportMessage')}
      />
    </>
  );
}
