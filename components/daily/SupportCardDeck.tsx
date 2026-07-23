'use client';

import { useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { viewportOnce, staggerContainer, fadeInUp } from '@/lib/animations';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { usePublicLocale } from '@/hooks/usePublicLocale';

const CATEGORY_META: Record<string, { labelKey: string; color: string; glow: string; dot: string }> = {
  encouragement: { labelKey: 'supportCards.catEncouragement',  color: 'text-ember-400/70',   glow: 'rgba(249,115,22,0.1)',   dot: 'bg-ember-400' },
  reflection:    { labelKey: 'supportCards.catReflection',     color: 'text-ocean-400/70',   glow: 'rgba(59,130,246,0.08)',  dot: 'bg-ocean-400' },
  discipline:    { labelKey: 'supportCards.catDiscipline',    color: 'text-amber-400/70',   glow: 'rgba(245,158,11,0.08)',  dot: 'bg-amber-400' },
  hope:          { labelKey: 'supportCards.catHope',          color: 'text-sky-400/70',     glow: 'rgba(14,165,233,0.08)',  dot: 'bg-sky-400' },
  focus:         { labelKey: 'supportCards.catFocus',         color: 'text-emerald-400/70', glow: 'rgba(16,185,129,0.08)', dot: 'bg-emerald-400' },
  rest:          { labelKey: 'supportCards.catRest',          color: 'text-slate-400/70',   glow: 'rgba(148,163,184,0.08)', dot: 'bg-slate-400' },
  strength:      { labelKey: 'supportCards.catStrength',       color: 'text-rose-400/70',    glow: 'rgba(244,63,94,0.08)',   dot: 'bg-rose-400' },
};

const STATIC_CARD_KEYS = [
  { contentKey: 'supportCards.card1', category: 'encouragement' },
  { contentKey: 'supportCards.card2', category: 'encouragement' },
  { contentKey: 'supportCards.card3', category: 'rest' },
  { contentKey: 'supportCards.card4', category: 'hope' },
  { contentKey: 'supportCards.card5', category: 'focus' },
  { contentKey: 'supportCards.card6', category: 'encouragement' },
  { contentKey: 'supportCards.card7', category: 'reflection' },
  { contentKey: 'supportCards.card8', category: 'rest' },
  { contentKey: 'supportCards.card9', category: 'reflection' },
  { contentKey: 'supportCards.card10', category: 'hope' },
  { contentKey: 'supportCards.card11', category: 'strength' },
  { contentKey: 'supportCards.card12', category: 'reflection' },
];

interface DragCardProps {
  card: { contentKey: string; category: string };
  index: number;
  total: number;
  onNext: () => void;
  onPrev: () => void;
}

function DragCard({ card, index, total, onNext, onPrev }: DragCardProps) {
  const { t } = usePublicLocale();
  const meta = CATEGORY_META[card.category] ?? CATEGORY_META.encouragement;
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-8, 8]);
  const opacity = useTransform(x, [-200, -80, 0, 80, 200], [0.3, 1, 1, 1, 0.3]);

  const handleDragEnd = (_: unknown, info: { offset: { x: number } }) => {
    if (info.offset.x > 80) onPrev();
    else if (info.offset.x < -80) onNext();
    else x.set(0);
  };

  return (
    <motion.div
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.2}
      onDragEnd={handleDragEnd}
      style={{ x, rotate, opacity }}
      className="absolute inset-0 cursor-grab active:cursor-grabbing touch-none"
    >
      <div
        className="w-full h-full rounded-2xl border border-white/8 flex flex-col justify-between p-8 sm:p-10 relative overflow-hidden"
        style={{
          background: 'linear-gradient(160deg, rgba(13,16,23,0.95) 0%, rgba(8,10,14,1) 100%)',
          boxShadow: `0 0 60px ${meta.glow}, 0 2px 30px rgba(0,0,0,0.4)`,
        }}
      >
        {/* Subtle radial glow inside card */}
        <div
          className="absolute inset-0 pointer-events-none rounded-2xl"
          style={{ background: `radial-gradient(ellipse at 50% 100%, ${meta.glow} 0%, transparent 65%)` }}
        />

        {/* Card number */}
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-2">
            <div className={`w-1.5 h-1.5 rounded-full ${meta.dot} opacity-70`} />
            <span className={`text-xs font-medium font-body tracking-wide ${meta.color}`}>
              {t(meta.labelKey)}
            </span>
          </div>
          <span className="text-xs text-white/20 font-body tabular-nums">
            {index + 1} / {total}
          </span>
        </div>

        {/* Quote text */}
        <div className="relative z-10 py-6">
          <p
            className="font-heading font-semibold text-white leading-snug"
            style={{ fontSize: 'clamp(1.2rem, 3.5vw, 1.7rem)', letterSpacing: '-0.01em' }}
          >
            {t(card.contentKey)}
          </p>
        </div>

        {/* Swipe hint */}
        <div className="flex items-center justify-center gap-1.5 relative z-10">
          {Array.from({ length: total }).map((_, i) => (
            <div
              key={i}
              className={`h-1 rounded-full transition-all duration-300 ${
                i === index ? 'w-5 bg-white/40' : 'w-1.5 bg-white/12'
              }`}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default function SupportCardDeck() {
  const { t } = usePublicLocale();
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(0);

  const cards = STATIC_CARD_KEYS;

  const goNext = () => {
    setDirection(1);
    setCurrent((c) => (c + 1) % cards.length);
  };
  const goPrev = () => {
    setDirection(-1);
    setCurrent((c) => (c - 1 + cards.length) % cards.length);
  };

  return (
    <section className="relative py-20 sm:py-24 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          className="absolute inset-0"
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          style={{ background: 'radial-gradient(ellipse at 60% 50%, rgba(249,115,22,0.04) 0%, transparent 60%)' }}
        />
      </div>

      <div className="relative z-10 max-w-2xl mx-auto px-5 sm:px-8">
        {/* Header */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mb-10"
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-4">
            <div className="h-px w-8 bg-ember-500/40" />
            <span className="text-xs font-medium tracking-[0.22em] uppercase text-ember-400/55 font-body">
              {t('supportCards.overline')}
            </span>
          </motion.div>
          <motion.h2
            variants={fadeInUp}
            className="font-heading font-bold text-white"
            style={{ fontSize: 'clamp(1.5rem, 4vw, 2.2rem)', letterSpacing: '-0.02em' }}
          >
            {t('supportCards.heading')}
          </motion.h2>
        </motion.div>

        {/* Card deck */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.7 }}
          className="relative"
          style={{ height: '280px' }}
        >
          {/* Stack shadow cards */}
          <div
            className="absolute inset-x-3 bottom-0 rounded-2xl border border-white/4"
            style={{ height: '90%', background: 'rgba(8,10,14,0.8)', transform: 'translateY(8px) scale(0.96)' }}
          />
          <div
            className="absolute inset-x-1.5 bottom-0 rounded-2xl border border-white/3"
            style={{ height: '95%', background: 'rgba(8,10,14,0.9)', transform: 'translateY(4px) scale(0.98)' }}
          />

          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={current}
              custom={direction}
              initial={{ opacity: 0, x: direction * 60, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: direction * -60, scale: 0.96 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
              className="absolute inset-0"
            >
              <DragCard
                card={cards[current]}
                index={current}
                total={cards.length}
                onNext={goNext}
                onPrev={goPrev}
              />
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Navigation buttons */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={viewportOnce}
          transition={{ delay: 0.3 }}
          className="flex items-center justify-center gap-4 mt-6"
        >
          <button
            onClick={goPrev}
            className="w-10 h-10 rounded-xl border border-white/8 flex items-center justify-center text-white/40 hover:text-white/80 hover:border-white/18 transition-all duration-200"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs text-white/20 font-body">{t('supportCards.navHint')}</span>
          <button
            onClick={goNext}
            className="w-10 h-10 rounded-xl border border-white/8 flex items-center justify-center text-white/40 hover:text-white/80 hover:border-white/18 transition-all duration-200"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
