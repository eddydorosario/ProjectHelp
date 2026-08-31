'use client';

import { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import Link from 'next/link';
import ScrollIndicator from '@/components/ui/ScrollIndicator';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { staggerContainer, cinematicReveal } from '@/lib/animations';
import SupportModal from '@/components/support/SupportModal';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { localePath } from '@/lib/i18n/config';

export default function CinematicHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const { t, locale } = usePublicLocale();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const yParallax  = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const opacityFade = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const scaleDown   = useTransform(scrollYProgress, [0, 0.6], [1, 0.96]);

  return (
    <>
      <section
        ref={containerRef}
        className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden"
      >
        {/* Background layers */}
        <motion.div className="absolute inset-0" style={{ y: yParallax }}>
          <div className="absolute inset-0 bg-gradient-to-b from-[#04060a] via-[#080d16] to-[#0a1020]" />

          <div
            className="absolute inset-0 opacity-[0.025]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
            }}
          />

          <motion.div
            className="absolute top-0 right-0 w-[80vw] h-[80vh] max-w-[700px]"
            style={{ background: 'radial-gradient(ellipse at top right, rgba(255,209,0,0.07) 0%, transparent 65%)' }}
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          />

          <motion.div
            className="absolute bottom-0 left-0 w-[70vw] h-[70vh] max-w-[600px]"
            style={{ background: 'radial-gradient(ellipse at bottom left, rgba(59,130,246,0.06) 0%, transparent 65%)' }}
            animate={{ opacity: [0.5, 0.9, 0.5] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
          />

          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-help-500/15 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-ocean-500/10 to-transparent" />
        </motion.div>

        {/* Content */}
        <motion.div
          className="relative z-10 text-center px-4 sm:px-6 max-w-5xl mx-auto w-full"
          style={{ opacity: opacityFade, scale: scaleDown }}
        >
          {/* Overline label */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
            className="inline-flex items-center gap-2 mb-8"
          >
            <div className="h-px w-8 bg-help-500/60" />
            <span className="text-xs font-body font-medium tracking-[0.25em] uppercase text-help-500/80">
              {t('home.hero.label')}
            </span>
            <div className="h-px w-8 bg-help-500/60" />
          </motion.div>

          {/* Main headline */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="space-y-2 mb-6"
          >
            <motion.h1
              variants={cinematicReveal}
              className="font-heading font-bold leading-[1.05] tracking-[-0.03em] text-white"
              style={{ fontSize: 'clamp(2.8rem, 9vw, 6.5rem)' }}
            >
              {t('home.hero.headline1')}
            </motion.h1>
            <motion.h1
              variants={cinematicReveal}
              className="font-heading font-bold leading-[1.05] tracking-[-0.03em]"
              style={{ fontSize: 'clamp(2.8rem, 9vw, 6.5rem)' }}
            >
              <span className="gradient-text-help text-glow-help">{t('home.hero.headline2')}</span>
            </motion.h1>
          </motion.div>

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.9 }}
            className="text-white/50 text-base sm:text-lg font-body mb-12 max-w-xl mx-auto leading-relaxed"
          >
            {t('home.hero.tagline')}
          </motion.p>

          {/* CTA buttons */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 1.1 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            {/* Primary CTA — opens modal, NOT Tawk directly */}
            <motion.button
              type="button"
              onClick={() => setModalOpen(true)}
              className="
                group inline-flex items-center gap-3 px-8 py-4 rounded-2xl text-base font-semibold text-charcoal-950
                bg-gradient-to-r from-help-600 to-help-500
                hover:from-help-500 hover:to-help-400
                shadow-2xl shadow-help-900/30 hover:shadow-help-700/40
                border border-help-500/20
                transition-all duration-300
              "
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <MessageCircle className="w-5 h-5" />
              {t('home.hero.ctaPrimary')}
              <motion.span
                className="inline-flex"
                animate={{ x: [0, 4, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <ArrowRight className="w-4 h-4" />
              </motion.span>
            </motion.button>

            <Link
              href={localePath('/verborgen-gevechten', locale)}
              className="
                inline-flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-medium text-white/75
                glass border border-white/10 hover:border-white/20 hover:text-white
                transition-all duration-300
              "
            >
              {t('home.hero.ctaSecondary')}
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.5 }}
            className="mt-16 flex items-center justify-center gap-8 sm:gap-12"
          >
            {[
              { number: t('home.hero.stat1Number'), label: t('home.hero.stat1Label') },
              { number: t('home.hero.stat2Number'), label: t('home.hero.stat2Label') },
              { number: t('home.hero.stat3Number'), label: t('home.hero.stat3Label') },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="font-heading font-bold text-lg sm:text-2xl gradient-text-help">{stat.number}</div>
                <div className="text-xs text-white/35 font-body mt-0.5 hidden sm:block">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
          style={{ opacity: opacityFade }}
        >
          <ScrollIndicator label={t('home.hero.scroll')} />
        </motion.div>

        {/* Bottom vignette */}
        <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-[#080a0e] to-transparent pointer-events-none" />
      </section>

      <SupportModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
