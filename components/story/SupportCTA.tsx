'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { viewportOnce, staggerContainer, fadeInUp } from '@/lib/animations';
import { MessageCircle, Heart, Phone } from 'lucide-react';
import SupportModal from '@/components/support/SupportModal';

export default function SupportCTA() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <section className="relative py-20 sm:py-28 px-5 sm:px-8 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-b from-[#080a0e] via-[#0a0f18] to-[#080a0e]" />
          <motion.div
            className="absolute inset-0"
            style={{ background: 'radial-gradient(ellipse at 50% 60%, rgba(249,115,22,0.07) 0%, transparent 65%)' }}
            animate={{ scale: [1, 1.04, 1], opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>

        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-ember-500/20 to-transparent" />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="max-w-2xl mx-auto text-center relative z-10"
        >
          <motion.div variants={fadeInUp} className="flex justify-center mb-7">
            <motion.div
              className="w-14 h-14 rounded-2xl bg-gradient-to-br from-ember-600 to-ember-500 flex items-center justify-center shadow-xl shadow-ember-900/40"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Heart className="w-7 h-7 text-white fill-white" />
            </motion.div>
          </motion.div>

          <motion.h2 variants={fadeInUp} className="font-heading font-bold text-white leading-snug mb-4" style={{ fontSize: 'clamp(1.5rem, 4vw, 2.5rem)' }}>
            Praat met iemand.
          </motion.h2>

          <motion.p variants={fadeInUp} className="text-white/50 font-body text-base leading-relaxed mb-10 max-w-md mx-auto">
            Dit verhaal raakt je? Je hoeft het niet alleen te houden. Wij luisteren — zonder oordeel, altijd.
          </motion.p>

          <motion.div variants={fadeInUp} className="flex flex-wrap items-center justify-center gap-5 mb-10">
            {[
              { icon: Phone, label: 'Anoniem' },
              { icon: Heart, label: 'Zonder oordeel' },
              { icon: MessageCircle, label: 'Echte mensen' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2 text-sm text-white/45 font-body">
                <Icon className="w-4 h-4 text-ember-500/70" />
                {label}
              </div>
            ))}
          </motion.div>

          <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <motion.button
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-semibold text-white transition-all duration-300"
              style={{
                background: 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)',
                boxShadow: '0 6px 24px rgba(249,115,22,0.30)',
              }}
              whileHover={{ scale: 1.03, boxShadow: '0 8px 32px rgba(249,115,22,0.42)' }}
              whileTap={{ scale: 0.97 }}
            >
              <MessageCircle className="w-5 h-5" />
              Praat met ons
            </motion.button>
          </motion.div>

          <motion.p variants={fadeInUp} className="mt-10 text-xs text-white/20 font-body">
            Project HELP &mdash; Wij oordelen niet maar helpen.
          </motion.p>
        </motion.div>
      </section>

      <SupportModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        message="Dit verhaal raakt je? Je hoeft het niet alleen te houden. Wij luisteren — zonder oordeel, altijd."
      />
    </>
  );
}
