'use client';

import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Info } from 'lucide-react';
import { useGetRealContent } from '@/lib/getreal/use-content';
import { useLocale } from '@/lib/i18n/context';
import { SectionLabel, GetRealCard } from './shared';
import SourceRow from './SourceReference';

// The Nicotine Loop — interactive circular diagram + illustrative timeline.

export default function NicotineLoop() {
  const [active, setActive] = useState<string | null>(null);
  const [showWhy, setShowWhy] = useState(false);
  const [timelineStep, setTimelineStep] = useState(0);
  const reduceMotion = useReducedMotion();
  const { LOOP_STAGES, LOOP_TIMELINE, LOOP_EXPLANATION } = useGetRealContent();
  const { locale } = useLocale();

  const activeIndex = LOOP_STAGES.findIndex(s => s.id === active);
  const strings = locale === 'en'
    ? {
        head: 'Do you really calm down, or does the restlessness just disappear for a while?',
        why: 'Why does this happen?',
        close: 'Close',
        note: 'Note: not all stress comes from nicotine. Normal life pressure exists too. And in the long run nicotine is not a reliable solution for stress.',
        rewardNote: 'Nicotine affects the reward system in your brain. This can give you a temporary pleasant or calm feeling.',
        habitNote: 'When your body gets used to nicotine, you can feel restless as the effect wears off. Using nicotine again can temporarily ease that restlessness.',
        circleNote: 'As a result, a circle can form in which you keep feeling you need nicotine again and again.',
        whyExtra: 'Nicotine gives a short-term pleasant signal via the reward system in your brain (including via dopamine). Repeat that often enough and your brain gets used to it: it becomes the new normal. As a result, the calm feeling wears off faster and the restlessness returns sooner — not because your willpower is weak, but because that is how the system works.',
        timelineTitle: 'How can this go?',
        timelineNote: 'Illustrative — not a prediction of your body. The timing differs per person, product and pattern of use.',
        svgLabel: 'The nicotine circle: six steps that follow each other',
        timelineAria: 'Timeline after use',
      }
    : {
        head: 'Word je echt rustig, of verdwijnt tijdelijk de onrust?',
        why: 'Waarom gebeurt dit?',
        close: 'Sluiten',
        note: 'Let op: niet alle stress komt door nicotine. Gewone spanning bestaat ook. En nicotine is op de lange termijn geen betrouwbare oplossing voor stress.',
        rewardNote: 'Nicotine beïnvloedt het beloningssysteem in je hersenen. Hierdoor kun je tijdelijk een prettig of rustig gevoel ervaren.',
        habitNote: 'Wanneer je lichaam gewend raakt aan nicotine, kun je onrust ervaren als het effect afneemt. Opnieuw nicotine gebruiken kan die onrust tijdelijk verminderen.',
        circleNote: 'Daardoor kan een cirkel ontstaan waarin je steeds opnieuw nicotine nodig denkt te hebben.',
        whyExtra: 'Nicotine geeft via het beloningssysteem in je hersenen een kortdurend prettig signaal (o.a. via dopamine). Herhaal je dat vaak genoeg, dan went je brein eraan: het wordt de nieuwe normale. Daardoor verdwijnt het rustige gevoel steeds sneller en komt de onrust eerder terug — niet omdat jouw wil zwak is, maar omdat het systeem zo werkt.',
        timelineTitle: 'Hoe kan dit verlopen?',
        timelineNote: 'Illustratief — geen voorspelling van jouw lichaam. De timing verschilt per persoon, product en gebruikspatroon.',
        svgLabel: 'De nicotine-cirkel: zes stappen die elkaar opvolgen',
        timelineAria: 'Tijdlijn na gebruik',
      };

  return (
    <div className="space-y-6">
      <GetRealCard>
        <SectionLabel>The Nicotine Loop</SectionLabel>
        <h3 className="font-heading font-bold text-2xl sm:text-3xl text-white leading-tight mb-6">
          {strings.head}
        </h3>

        {/* Circular diagram */}
        <div className="relative mx-auto w-full max-w-md aspect-square">
          <svg viewBox="0 0 100 100" className="w-full h-full" role="img" aria-label={strings.svgLabel}>
            {/* Base circle */}
            <circle cx="50" cy="50" r="34" fill="none" stroke="rgba(249,115,22,0.25)" strokeWidth="0.8" strokeDasharray="2 3" />
            {/* Active arc highlight */}
            {activeIndex >= 0 && (
              <circle
                cx="50" cy="50" r="34" fill="none"
                stroke="rgba(249,115,22,0.6)" strokeWidth="1.6"
                strokeDasharray={`${(100 / LOOP_STAGES.length) * 1.4} 100`}
                strokeDashoffset={-((100 / LOOP_STAGES.length) * activeIndex)}
                transform="rotate(-90 50 50)"
                pathLength={100}
              />
            )}
            {/* Directional arrow */}
            <polygon points="84,50 81,46.5 81,53.5" fill="rgba(249,115,22,0.5)" />
          </svg>

          {/* Stage nodes positioned around the circle */}
          {LOOP_STAGES.map((stage, i) => {
            const angle = (i / LOOP_STAGES.length) * 2 * Math.PI - Math.PI / 2;
            const x = 50 + 34 * Math.cos(angle);
            const y = 50 + 34 * Math.sin(angle);
            const isActive = active === stage.id;
            return (
              <button
                key={stage.id}
                onClick={() => setActive(isActive ? null : stage.id)}
                className={`absolute w-24 sm:w-28 -translate-x-1/2 -translate-y-1/2 text-center transition-all duration-300 ${
                  isActive ? 'z-10' : ''
                }`}
                style={{ left: `${x}%`, top: `${y}%` }}
                aria-expanded={isActive}
              >
                <span
                  className={`block mx-auto w-8 h-8 rounded-full border flex items-center justify-center font-heading font-bold text-xs mb-1.5 transition-all ${
                    isActive
                      ? 'bg-ember-500 text-charcoal-950 border-ember-500 scale-110'
                      : 'bg-charcoal-900 text-ember-400 border-ember-500/30'
                  }`}
                >
                  {i + 1}
                </span>
                <span className={`block text-[10px] sm:text-[11px] leading-tight font-medium transition-colors ${isActive ? 'text-white' : 'text-white/50'}`}>
                  {stage.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active stage explanation */}
        <AnimatePresence mode="wait">
          {active && (
            <motion.div
              key={active}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.3 }}
              className="mt-4 px-4 py-3.5 rounded-xl bg-ember-500/8 border border-ember-500/20"
            >
              <p className="text-sm text-white/75 leading-relaxed">
                {LOOP_STAGES[activeIndex]?.short}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-6 pt-6 border-t border-white/8">
          <p className="text-sm text-white/60 leading-relaxed mb-2">{strings.rewardNote}</p>
          <p className="text-sm text-white/60 leading-relaxed mb-2">{strings.habitNote}</p>
          <p className="text-sm text-white/60 leading-relaxed">{strings.circleNote}</p>
          <p className="mt-3 text-xs text-white/40 leading-relaxed">
            {strings.note}
          </p>
        </div>

        <button
          onClick={() => setShowWhy(!showWhy)}
          className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-ember-500/10 border border-ember-500/30 text-ember-400 text-sm font-semibold hover:bg-ember-500/20 transition-colors"
        >
          <Info className="w-4 h-4" />
          {showWhy ? strings.close : strings.why}
        </button>

        <AnimatePresence>
          {showWhy && (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-4 space-y-3 text-sm text-white/65 leading-relaxed">
                {LOOP_EXPLANATION.paragraphs.slice(3).map((p, i) => <p key={i}>{p}</p>)}
                <p className="text-white/45">
                  {strings.whyExtra}
                </p>
                <SourceRow sources={LOOP_EXPLANATION.sources} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </GetRealCard>

      {/* Illustrative timeline */}
      <GetRealCard>
        <p className="font-heading font-semibold text-lg text-white mb-1.5">{strings.timelineTitle}</p>
        <p className="text-xs text-white/35 mb-6">
          {strings.timelineNote}
        </p>
        <div className="flex gap-1.5 mb-6" role="tablist" aria-label={strings.timelineAria}>
          {LOOP_TIMELINE.map((point, i) => (
            <button
              key={point.label}
              role="tab"
              aria-selected={timelineStep === i}
              onClick={() => setTimelineStep(i)}
              className={`flex-1 h-1.5 rounded-full transition-all ${i <= timelineStep ? 'bg-ember-500' : 'bg-white/12'}`}
              aria-label={point.label}
            />
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={timelineStep}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <p className="font-heading font-semibold text-ember-400 text-sm mb-1.5">{LOOP_TIMELINE[timelineStep].label}</p>
            <p className="text-white/70 text-sm leading-relaxed">{LOOP_TIMELINE[timelineStep].text}</p>
          </motion.div>
        </AnimatePresence>
      </GetRealCard>
    </div>
  );
}
