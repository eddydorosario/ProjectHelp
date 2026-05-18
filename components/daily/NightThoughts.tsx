'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { viewportOnce } from '@/lib/animations';
import SupportModal from '@/components/support/SupportModal';

const THOUGHTS = [
  'Je bent meer dan wat je vandaag niet hebt gehaald.',
  'Vannacht mag je alles loslaten. Morgen is er weer.',
  'Het stopt niet bij de donkere uren. Maar het is ook niet altijd zo.',
  'Ergens is iemand wakker en denkt ook aan hoe het beter kan. Je bent niet alleen.',
];

export default function NightThoughts() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
    <section className="relative py-24 sm:py-32 overflow-hidden">
      {/* Very deep dark background — night feel */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#080a0e] via-[#030408] to-[#080a0e]" />

      {/* Starfield-like ambient — very subtle */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.015]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 600 400' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='50' cy='80' r='1' fill='white'/%3E%3Ccircle cx='180' cy='30' r='0.8' fill='white'/%3E%3Ccircle cx='350' cy='120' r='1.2' fill='white'/%3E%3Ccircle cx='480' cy='55' r='0.7' fill='white'/%3E%3Ccircle cx='540' cy='200' r='1' fill='white'/%3E%3Ccircle cx='90' cy='300' r='0.9' fill='white'/%3E%3Ccircle cx='270' cy='360' r='1.1' fill='white'/%3E%3Ccircle cx='420' cy='290' r='0.8' fill='white'/%3E%3Ccircle cx='560' cy='340' r='1' fill='white'/%3E%3Ccircle cx='140' cy='180' r='0.7' fill='white'/%3E%3C/svg%3E")`,
          backgroundSize: '600px 400px',
          backgroundRepeat: 'repeat',
        }}
      />

      {/* Moon-like glow at top */}
      <motion.div
        className="absolute pointer-events-none"
        style={{ top: '-80px', left: '50%', transform: 'translateX(-50%)', width: 400, height: 400 }}
        animate={{ opacity: [0.3, 0.55, 0.3] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div
          className="w-full h-full rounded-full"
          style={{ background: 'radial-gradient(circle at 50% 50%, rgba(180,200,255,0.04) 0%, transparent 65%)' }}
        />
      </motion.div>

      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/4 to-transparent" />

      <div className="relative z-10 max-w-2xl mx-auto px-5 sm:px-8">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <div className="flex items-center justify-center gap-3 mb-5">
            <div className="h-px w-8 bg-white/10" />
            <span className="text-xs font-medium tracking-[0.25em] uppercase text-white/25 font-body">
              Nachtgedachten
            </span>
            <div className="h-px w-8 bg-white/10" />
          </div>
          <h2
            className="font-heading font-bold text-white/80 leading-snug"
            style={{ fontSize: 'clamp(1.4rem, 4vw, 1.9rem)', letterSpacing: '-0.02em' }}
          >
            Voor als de stilte<br />
            <span className="text-white/50">te luid wordt.</span>
          </h2>
        </motion.div>

        {/* Thought cards */}
        <div className="space-y-5">
          {THOUGHTS.map((thought, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -24, filter: 'blur(4px)' }}
              whileInView={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              viewport={viewportOnce}
              transition={{
                duration: 0.9,
                delay: i * 0.12,
                ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
              }}
            >
              <div
                className="relative rounded-2xl px-7 py-6 border overflow-hidden"
                style={{
                  background: 'rgba(8,10,16,0.7)',
                  borderColor: 'rgba(255,255,255,0.05)',
                }}
              >
                {/* Subtle left edge accent */}
                <div
                  className="absolute left-0 top-4 bottom-4 w-[2px] rounded-full"
                  style={{ background: `rgba(180,200,255,${0.08 + i * 0.03})` }}
                />
                <p className="font-body text-white/55 text-sm sm:text-base leading-relaxed">
                  {thought}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Closing CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-center mt-14"
        >
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium text-white/50 border border-white/8 hover:text-white/75 hover:border-white/16 transition-all duration-300"
          >
            <span className="text-base leading-none">🕯️</span>
            Praat met iemand
          </button>
        </motion.div>
      </div>
    </section>

    <SupportModal
      open={modalOpen}
      onClose={() => setModalOpen(false)}
      message="Het is goed dat je hier bent. Je hoeft de nacht niet alleen door — wij luisteren, altijd."
    />
    </>
  );
}
