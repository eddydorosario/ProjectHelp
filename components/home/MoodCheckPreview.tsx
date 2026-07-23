'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from 'framer-motion';
import { useRef } from 'react';
import SectionContainer from '@/components/layout/SectionContainer';
import GlassCard from '@/components/ui/GlassCard';
import GlowButton from '@/components/ui/GlowButton';
import { staggerContainer, fadeInUp, viewportOnce } from '@/lib/animations';
import SupportModal from '@/components/support/SupportModal';
import { usePublicLocale } from '@/hooks/usePublicLocale';

const MOOD_KEYS = [
  { emoji: '😔', labelKey: 'moodPreview.mood1', value: 1, color: 'rgba(59,130,246,0.3)' },
  { emoji: '😟', labelKey: 'moodPreview.mood2', value: 2, color: 'rgba(59,130,246,0.2)' },
  { emoji: '😐', labelKey: 'moodPreview.mood3', value: 3, color: 'rgba(255,255,255,0.15)' },
  { emoji: '🙂', labelKey: 'moodPreview.mood4', value: 4, color: 'rgba(249,115,22,0.2)' },
  { emoji: '😊', labelKey: 'moodPreview.mood5', value: 5, color: 'rgba(249,115,22,0.35)' },
];

export default function MoodCheckPreview() {
  const { t } = usePublicLocale();
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, viewportOnce);
  const [selected, setSelected] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
    <SectionContainer className="relative">
      <div ref={ref}>
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="max-w-2xl mx-auto"
        >
          {/* Header */}
          <motion.div variants={fadeInUp} className="text-center mb-10">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="h-px w-8 bg-ocean-500/50" />
              <span className="text-xs font-medium tracking-[0.2em] uppercase text-ocean-400/70 font-body">
                {t('moodPreview.overline')}
              </span>
              <div className="h-px w-8 bg-ocean-500/50" />
            </div>
            <h2 className="font-heading font-bold text-display-lg text-white mb-3">
              {t('moodPreview.heading1')}<br />
              <span className="gradient-text-ocean">{t('moodPreview.heading2')}</span>
            </h2>
            <p className="text-white/45 font-body text-sm max-w-sm mx-auto leading-relaxed">
              {t('moodPreview.body')}
            </p>
          </motion.div>

          {/* Mood card */}
          <motion.div variants={fadeInUp}>
            <GlassCard hover={false} className="p-6 sm:p-8">
              <div className="flex items-center justify-between gap-2 mb-8">
                {MOOD_KEYS.map((mood) => (
                  <motion.button
                    key={mood.value}
                    onClick={() => setSelected(mood.value)}
                    className={`
                      flex flex-col items-center gap-2 flex-1 py-3 rounded-xl transition-all duration-200
                      ${selected === mood.value
                        ? 'border border-white/20 scale-105'
                        : 'border border-transparent hover:border-white/10 hover:bg-white/5'
                      }
                    `}
                    style={selected === mood.value ? { background: mood.color } : {}}
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <span className="text-2xl sm:text-3xl">{mood.emoji}</span>
                    <span className="text-[10px] sm:text-xs text-white/50 font-body hidden sm:block">
                      {t(mood.labelKey)}
                    </span>
                  </motion.button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                {selected ? (
                  <motion.div
                    key="selected"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="text-center space-y-4"
                  >
                    <p className="text-white/70 font-body text-sm">
                      {selected <= 2
                        ? t('moodPreview.response1')
                        : selected === 3
                        ? t('moodPreview.response2')
                        : t('moodPreview.response3')}
                    </p>
                    <GlowButton
                      size="sm"
                      variant="ocean"
                      onClick={() => setModalOpen(true)}
                    >
                      {t('moodPreview.cta')}
                    </GlowButton>
                  </motion.div>
                ) : (
                  <motion.p
                    key="prompt"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center text-white/30 font-body text-xs"
                  >
                    {t('moodPreview.prompt')}
                  </motion.p>
                )}
              </AnimatePresence>
            </GlassCard>
          </motion.div>
        </motion.div>
      </div>
    </SectionContainer>
    <SupportModal open={modalOpen} onClose={() => setModalOpen(false)} message={t('moodPreview.supportMessage')} />
    </>
  );
}
