'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { viewportOnce, staggerContainer, fadeInUp } from '@/lib/animations';
import SupportModal from '@/components/support/SupportModal';

type EntryColor = 'ember' | 'ocean' | 'emerald';

const ENTRIES: {
  icon: string;
  label: string;
  sub: string;
  action: 'modal' | string;
  color: EntryColor;
  glow: string;
}[] = [
  {
    icon: '💬',
    label: 'Praat met iemand',
    sub: 'Anoniem, veilig, zonder oordeel',
    action: 'modal',
    color: 'ember',
    glow: 'rgba(249,115,22,0.08)',
  },
  {
    icon: '🤝',
    label: 'Je bent niet alleen',
    sub: 'Lees verhalen van anderen',
    action: '/verborgen-gevechten',
    color: 'ocean',
    glow: 'rgba(59,130,246,0.07)',
  },
  {
    icon: '🌿',
    label: 'Neem een moment',
    sub: 'Een adempauze, voor jezelf',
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
                Ondersteuning
              </span>
              <div className="h-px w-8 bg-white/15" />
            </motion.div>
            <motion.h2
              variants={fadeInUp}
              className="font-heading font-bold text-white mb-3"
              style={{ fontSize: 'clamp(1.5rem, 4vw, 2rem)', letterSpacing: '-0.02em' }}
            >
              Wat heb je nu nodig?
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-white/35 font-body text-sm">
              Geen grote stap. Gewoon een klein beginnetje.
            </motion.p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="grid grid-cols-1 sm:grid-cols-3 gap-4"
          >
            {ENTRIES.map((entry) => {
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
                      {entry.label}
                    </div>
                    <div className="text-white/35 font-body text-xs leading-relaxed group-hover:text-white/50 transition-colors duration-200">
                      {entry.sub}
                    </div>
                  </div>
                </div>
              );

              return (
                <motion.div key={entry.label} variants={fadeInUp}>
                  {entry.action === 'modal' ? (
                    <button onClick={() => setModalOpen(true)} className="group block h-full w-full text-left">
                      {inner}
                    </button>
                  ) : (
                    <Link href={entry.action} className="group block h-full">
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
        message="Je hoeft het niet groot te maken. Gewoon zeggen wat er is — wij luisteren."
      />
    </>
  );
}
