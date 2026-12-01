'use client';

import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useGetRealSession } from '@/lib/getreal/session';
import { useGetRealContent } from '@/lib/getreal/use-content';
import { useLocale } from '@/lib/i18n/context';
import { SectionLabel, GetRealCard } from './shared';

// My Comeback — behaviour-change timeline + optional 7-day challenge.
// Withdrawal info: temporary, variable, and NOT a medical promise.

type Path = 'less' | 'stop' | 'understand';

export default function ComebackTimeline() {
  const { answers, setAnswer } = useGetRealSession();
  const [path, setPath] = useState<Path | null>(answers.comebackPath ?? null);
  const [challengeOn, setChallengeOn] = useState(answers.challengeStartedAt != null);
  const reduceMotion = useReducedMotion();
  const { COMEBACK_PHASES, COMEBACK_MESSAGES, COMEBACK_PATHS } = useGetRealContent();
  const { locale } = useLocale();
  const isEn = locale === 'en';

  const T = isEn
    ? {
        head: 'What if you change something today?',
        expectTitle: 'What can you expect?',
        vapeNote: 'Based on nicotine withdrawal when vaping. Smoking and vaping do not have the same recovery timeline — these phases are about the nicotine itself.',
        genericNote: 'Based on nicotine withdrawal. How intense and how long this lasts differs per person.',
        smokerNote: ' For smokers there are also specific long-term health benefits that have not (yet) been researched the same way for vaping.',
        disclaimer: 'Withdrawal symptoms are often temporary, but the intensity and duration differ. This is general educational information — not a personal medical prediction.',
        smartTitle: 'Smart choice',
        smartText: 'Awareness is not a small step — it is the step all other steps build on. You already know your most important triggers and signals from this module.',
        challengeTitle: 'Optional: 7-day challenge',
        challengeIntro: 'For seven days you consciously choose one moment when you normally use — and do something else instead. You check off each day yourself. This is only stored on your own device, and only if you are okay with that.',
        join: "I'm in",
        day: 'day',
        day0: 'Ready for day 1. Press the button once you have done your conscious moment today.',
        dayN: (n: number) => `Strong: ${n} of the 7 days checked off. Every day counts.`,
        day7: 'All 7 days done. That is progress — however small it felt.',
        undo: 'Undo today',
        check: 'Check off today',
        badDay: 'A difficult day does not mean everything is lost. Tomorrow you may start again.',
      }
    : {
        head: 'Wat als je vandaag iets verandert?',
        expectTitle: 'Wat kun je verwachten?',
        vapeNote: 'Gebaseerd op nicotine-onthouding bij vapen. Roken en vapen hebben niet dezelfde hersteltijdlijn — deze fases gaan over de nicotine zelf.',
        genericNote: 'Gebaseerd op nicotine-onthouding. Hoe intens en hoe lang dit duurt verschilt per persoon.',
        smokerNote: ' Voor rokers gelden daarnaast specifieke gezondheidsvoordelen op langere termijn die bij vapen (nog) niet hetzelfde zijn onderzocht.',
        disclaimer: 'Onttrekkingsverschijnselen zijn vaak tijdelijk, maar de intensiteit en duur verschillen. Dit is algemene educatieve informatie — geen persoonlijke medische voorspelling.',
        smartTitle: 'Slimme keuze',
        smartText: 'Bewustwording is geen kleine stap — het is de stap waar alle andere stappen op bouwen. Je kent nu al je belangrijkste triggers en signalen uit deze module.',
        challengeTitle: 'Optioneel: 7-daagse challenge',
        challengeIntro: 'Zeven dagen lang kies je bewust één moment waarop je normaal gebruikt — en doe je iets anders. Je vinkt zelf elke dag af. Dit wordt alleen op je eigen apparaat bewaard, en alleen als je dat oké vindt.',
        join: 'Ik doe mee',
        day: 'dag',
        day0: 'Klaar voor dag 1. Druk op de knop zodra je vandaag je bewuste moment hebt gedaan.',
        dayN: (n: number) => `Sterk: ${n} van de 7 dagen afgevinkt. Iedere dag telt.`,
        day7: 'Alle 7 dagen af. Dat is vooruitgang — hoe klein het ook voelde.',
        undo: 'Vandaag terugdraaien',
        check: 'Vandaag afvinken',
        badDay: 'Een moeilijke dag betekent niet dat alles verloren is. Morgen mag opnieuw.',
      };

  const isSmoker = answers.product === 'cigarettes' || answers.product === 'both';
  const isVaper = answers.product === 'vape' || answers.product === 'both';

  const challengeDays = answers.challengeDays ?? [];
  const todayIdx = challengeDays.length;

  const toggleToday = () => {
    const day = todayIdx + 1;
    if (challengeDays.includes(day)) {
      // Undo the latest check-in
      setAnswer('challengeDays', challengeDays.filter(d => d !== day));
    } else {
      setAnswer('challengeDays', [...challengeDays, day]);
      if (!answers.challengeStartedAt) setAnswer('challengeStartedAt', new Date().toISOString().slice(0, 10));
    }
  };

  return (
    <div className="space-y-6">
      <GetRealCard>
        <SectionLabel>My Comeback</SectionLabel>
        <h3 className="font-heading font-bold text-2xl sm:text-3xl text-white leading-tight mb-6">
          {T.head}
        </h3>

        <div className="grid gap-2.5 sm:grid-cols-3">
          {COMEBACK_PATHS.map(p => (
            <button
              key={p.id}
              onClick={() => { setPath(p.id); setAnswer('comebackPath', p.id); }}
              className={`text-left px-4 py-4 rounded-xl border transition-all ${
                path === p.id
                  ? 'bg-ember-500/15 border-ember-500/50'
                  : 'bg-white/[0.03] border-white/10 hover:border-white/25'
              }`}
            >
              <p className={`font-heading font-semibold text-sm ${path === p.id ? 'text-white' : 'text-white/80'}`}>{p.title}</p>
              <p className="text-xs text-white/45 leading-relaxed mt-1.5">{p.text}</p>
            </button>
          ))}
        </div>
      </GetRealCard>

      {/* Withdrawal phases — shown for chosen paths */}
      {path && path !== 'understand' && (
        <GetRealCard>
          <p className="font-heading font-semibold text-lg text-white mb-1.5">{T.expectTitle}</p>
          <p className="text-xs text-white/35 mb-6">
            {isVaper && !isSmoker ? T.vapeNote : T.genericNote}
          </p>
          <div className="relative pl-6 space-y-6">
            <div className="absolute left-[7px] top-2 bottom-2 w-px bg-white/10" aria-hidden />
            {COMEBACK_PHASES.map((phase, i) => (
              <motion.div
                key={phase.label}
                initial={reduceMotion ? false : { opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.45, delay: i * 0.05 }}
                className="relative"
              >
                <span className="absolute -left-6 top-1.5 w-3.5 h-3.5 rounded-full border-2 border-ember-500/60 bg-charcoal-950" aria-hidden />
                <p className="font-heading font-semibold text-sm text-ember-400">{phase.label}</p>
                <p className="text-sm text-white/60 leading-relaxed mt-1">{phase.text}</p>
              </motion.div>
            ))}
          </div>
          <p className="mt-6 pt-5 border-t border-white/8 text-xs text-white/40 leading-relaxed">
            {T.disclaimer}
            {isSmoker && T.smokerNote}
          </p>
        </GetRealCard>
      )}

      {path === 'understand' && (
        <GetRealCard>
          <p className="font-heading font-semibold text-lg text-white mb-3">{T.smartTitle}</p>
          <p className="text-sm text-white/60 leading-relaxed mb-4">
            {T.smartText}
          </p>
          <div className="space-y-2">
            {COMEBACK_MESSAGES.map((m, i) => (
              <p key={i} className="text-sm text-white/70 flex gap-2.5">
                <span className="text-ember-500/70 shrink-0">→</span>{m}
              </p>
            ))}
          </div>
        </GetRealCard>
      )}

      {/* 7-day challenge (opt-in, local only) */}
      <GetRealCard className={challengeOn ? 'border-ember-500/30' : ''}>
        <p className="font-heading font-semibold text-lg text-white mb-1.5">{T.challengeTitle}</p>
        {!challengeOn ? (
          <>
            <p className="text-sm text-white/55 leading-relaxed mb-4">
              {T.challengeIntro}
            </p>
            <button
              onClick={() => setChallengeOn(true)}
              className="px-5 py-2.5 rounded-xl bg-ember-500 text-charcoal-950 font-heading font-semibold text-sm hover:bg-ember-400 transition-colors"
            >
              {T.join}
            </button>
          </>
        ) : (
          <>
            <div className="grid grid-cols-7 gap-2 mt-4">
              {Array.from({ length: 7 }).map((_, i) => {
                const day = i + 1;
                const done = challengeDays.includes(day);
                const isNext = day === todayIdx + 1;
                return (
                  <div
                    key={day}
                    className={`aspect-square rounded-xl border flex flex-col items-center justify-center transition-all ${
                      done
                        ? 'bg-ember-500/20 border-ember-500/50 text-white'
                        : isNext
                          ? 'border-ember-500/40 text-ember-400'
                          : 'border-white/10 text-white/30'
                    }`}
                  >
                    <span className="font-heading font-bold text-sm">{done ? '✓' : day}</span>
                    <span className="text-[9px] uppercase tracking-wide">{done ? T.day : ''}</span>
                  </div>
                );
              })}
            </div>
            <p className="mt-4 text-sm text-white/55">
              {todayIdx === 0 && T.day0}
              {todayIdx > 0 && todayIdx < 7 && T.dayN(todayIdx)}
              {todayIdx >= 7 && T.day7}
            </p>
            {todayIdx < 7 && (
              <button
                onClick={toggleToday}
                className="mt-4 px-5 py-2.5 rounded-xl bg-ember-500 text-charcoal-950 font-heading font-semibold text-sm hover:bg-ember-400 transition-colors"
              >
                {challengeDays.includes(todayIdx + 1) ? T.undo : T.check}
              </button>
            )}
            <p className="mt-3 text-xs text-white/30">
              {T.badDay}
            </p>
          </>
        )}
      </GetRealCard>
    </div>
  );
}
