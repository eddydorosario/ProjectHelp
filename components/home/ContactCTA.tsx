'use client';

import { useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import SectionContainer from '@/components/layout/SectionContainer';
import GlowButton from '@/components/ui/GlowButton';
import { staggerContainer, fadeInUp, viewportOnce } from '@/lib/animations';
import { MessageCircle, Shield, Heart } from 'lucide-react';
import SupportModal from '@/components/support/SupportModal';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { localePath } from '@/lib/i18n/config';

export default function ContactCTA() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, viewportOnce);
  const [modalOpen, setModalOpen] = useState(false);
  const { t, locale } = usePublicLocale();

  const assurances = [
    { icon: Shield, text: t('home.contactCta.assurance1') },
    { icon: Heart,   text: t('home.contactCta.assurance2') },
    { icon: MessageCircle, text: t('home.contactCta.assurance3') },
  ];

  return (
    <>
    <section className="relative py-24 sm:py-36 overflow-hidden">
      {/* Layered background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#080a0e] via-[#0a1015] to-[#080a0e]" />
        <motion.div
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(ellipse at 50% 50%, rgba(255,209,0,0.06) 0%, transparent 65%)',
          }}
          animate={{ scale: [1, 1.05, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      {/* Horizontal separators */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-help-500/20 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/6 to-transparent" />

      <SectionContainer maxWidth="md" padding="sm">
        <div ref={ref} className="text-center">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
          >
            {/* Icon */}
            <motion.div variants={fadeInUp} className="flex justify-center mb-8">
              <motion.div
                className="w-16 h-16 rounded-2xl bg-gradient-to-br from-help-600 to-help-500 flex items-center justify-center shadow-2xl shadow-help-900/30"
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Heart className="w-8 h-8 text-white fill-white" />
              </motion.div>
            </motion.div>

            <motion.h2 variants={fadeInUp} className="font-heading font-bold text-display-xl text-white mb-4">
              {t('home.contactCta.heading')}
            </motion.h2>

            <motion.p variants={fadeInUp} className="text-white/50 font-body text-base sm:text-lg leading-relaxed mb-10 max-w-md mx-auto">
              {t('home.contactCta.tagline')}
            </motion.p>

            {/* Assurances */}
            <motion.div variants={fadeInUp} className="flex items-center justify-center flex-wrap gap-5 mb-10">
              {assurances.map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2 text-sm text-white/50 font-body">
                  <Icon className="w-4 h-4 text-help-500" />
                  {text}
                </div>
              ))}
            </motion.div>

            {/* CTA buttons */}
            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <GlowButton
                variant="help"
                size="lg"
                onClick={() => setModalOpen(true)}
              >
                <MessageCircle className="w-5 h-5" />
                {t('home.contactCta.ctaPrimary')}
              </GlowButton>
              <GlowButton href={localePath('/verborgen-gevechten', locale)} variant="ghost" size="lg">
                {t('home.contactCta.ctaSecondary')}
              </GlowButton>
            </motion.div>

            {/* Bottom note */}
            <motion.p
              variants={fadeInUp}
              className="mt-10 text-xs text-white/25 font-body"
            >
              {t('home.contactCta.footer')}
            </motion.p>
          </motion.div>
        </div>
      </SectionContainer>
    </section>

    <SupportModal open={modalOpen} onClose={() => setModalOpen(false)} />
  </>
  );
}
