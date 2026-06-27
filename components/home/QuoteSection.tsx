'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import SectionContainer from '@/components/layout/SectionContainer';
import HeroQuoteOverlay from './HeroQuoteOverlay';
import { usePublicLocale } from '@/hooks/usePublicLocale';

export default function QuoteSection() {
  const ref = useRef<HTMLDivElement>(null);
  const { t } = usePublicLocale();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);

  const stats = [
    { value: t('home.quote.stat1Value'), detail: t('home.quote.stat1Detail') },
    { value: t('home.quote.stat2Value'), detail: t('home.quote.stat2Detail') },
    { value: t('home.quote.stat3Value'), detail: t('home.quote.stat3Detail') },
  ];

  return (
    <section ref={ref} className="relative py-20 sm:py-32 overflow-hidden">
      {/* Parallax background glow */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{ y }}
      >
        <div
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(ellipse at 30% 60%, rgba(59,130,246,0.07) 0%, transparent 60%), radial-gradient(ellipse at 70% 40%, rgba(249,115,22,0.05) 0%, transparent 60%)',
          }}
        />
      </motion.div>

      {/* Top separator */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/8 to-transparent" />

      <SectionContainer maxWidth="md" padding="sm">
        <div className="text-center space-y-6">
          <HeroQuoteOverlay
            quote={t('home.quote.headline')}
            accentColor="ocean"
          />

          <motion.div
            className="flex flex-col sm:flex-row items-center justify-center gap-8 mt-12 pt-10 border-t border-white/6"
          >
            {stats.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.6 }}
                className="text-center"
              >
                <div className="font-heading font-bold text-lg text-ocean-400 mb-1">{item.value}</div>
                <div className="text-xs text-white/35 font-body max-w-[160px] mx-auto leading-relaxed">{item.detail}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </SectionContainer>

      {/* Bottom separator */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/8 to-transparent" />
    </section>
  );
}
