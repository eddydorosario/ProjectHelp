'use client';

import { motion } from 'framer-motion';
import { useInView } from 'framer-motion';
import { useRef } from 'react';
import SectionContainer from '@/components/layout/SectionContainer';
import GlassCard from '@/components/ui/GlassCard';
import GlowButton from '@/components/ui/GlowButton';
import { fadeInUp, staggerContainer, viewportOnce } from '@/lib/animations';
import { Radio, Clock, ArrowRight } from 'lucide-react';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { localePath } from '@/lib/i18n/config';

export default function LivePreview() {
  const { t, locale } = usePublicLocale();
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, viewportOnce);

  return (
    <SectionContainer className="relative overflow-hidden">
      {/* Background glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at 60% 50%, rgba(139,92,246,0.06) 0%, transparent 65%)' }}
      />

      <div ref={ref}>
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="max-w-3xl mx-auto"
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-4">
            <div className="h-px w-8 bg-purple-500/50" />
            <span className="text-xs font-medium tracking-[0.2em] uppercase text-purple-400/70 font-body">
              {t('livePreview.overline')}
            </span>
          </motion.div>

          <motion.h2 variants={fadeInUp} className="font-heading font-bold text-display-xl text-white mb-4">
            {t('livePreview.heading1')}<br />
            <span style={{ background: 'linear-gradient(135deg, #a78bfa 0%, #8b5cf6 50%, #c4b5fd 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              {t('livePreview.heading2')}
            </span>
          </motion.h2>

          <motion.p variants={fadeInUp} className="text-white/50 font-body text-base mb-10 max-w-lg leading-relaxed">
            {t('livePreview.body')}
          </motion.p>

          <motion.div variants={fadeInUp}>
            <GlassCard hover={false} className="p-6 sm:p-8 border-purple-500/10">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  {/* Animated live dot */}
                  <div className="mt-1 relative w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center flex-shrink-0">
                    <Radio className="w-5 h-5 text-purple-400" />
                    <motion.div
                      className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-purple-500"
                      animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-medium text-purple-400 font-body tracking-wide uppercase">{t('livePreview.nextSession')}</span>
                    </div>
                    <h3 className="font-heading font-bold text-white text-base mb-1">
                      {t('livePreview.sessionTitle')}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-white/35 font-body">
                      <Clock className="w-3 h-3" />
                      <span>{t('livePreview.sessionDate')}</span>
                    </div>
                  </div>
                </div>

                <GlowButton href={localePath('/live', locale)} variant="ghost" size="sm">
                  {t('livePreview.cta')}
                  <ArrowRight className="w-4 h-4" />
                </GlowButton>
              </div>
            </GlassCard>
          </motion.div>
        </motion.div>
      </div>
    </SectionContainer>
  );
}
