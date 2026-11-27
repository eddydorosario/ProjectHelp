'use client';

import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useGetRealSession } from '@/lib/getreal/session';
import { COMEBACK_PHASES, COMEBACK_MESSAGES, COMEBACK_PATHS } from '@/lib/getreal/content';
import { SectionLabel, GetRealCard } from './shared';

// My Comeback — behaviour-change timeline + optional 7-day challenge.
// Withdrawal info: temporary, variable, and NOT a medical promise.

type Path = 'less' | 'stop' | 'understand';

export default function ComebackTimeline() {
  const { answers, setAnswer } = useGetRealSession();
  const [path, setPath] = useState<Path | null>(answers.comebackPath ?? null);
  const [challengeOn, setChallengeOn] = useState(answers.challengeStartedAt != null);
  const reduceMotion = useReducedMotion();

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
          Wat als je vandaag iets verandert?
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
          <p className="font-heading font-semibold text-lg text-white mb-1.5">Wat kun je verwachten?</p>
          <p className="text-xs text-white/35 mb-6">
            {isVaper && !isSmoker
              ? 'Gebaseerd op nicotine-onthouding bij vapen. Roken en vapen hebben niet dezelfde hersteltijdlijn — deze fases gaan over de nicotine zelf.'
              : 'Gebaseerd op nicotine-onthouding. Hoe intens en hoe lang dit duurt verschilt per persoon.'}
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
            Onttrekkingsverschijnselen zijn vaak tijdelijk, maar de intensiteit en duur verschillen.
            Dit is algemene educatieve informatie — geen persoonlijke medische voorspelling.
            {isSmoker && ' Voor rokers gelden daarnaast specifieke gezondheidsvoordelen op langere termijn die bij vapen (nog) niet hetzelfde zijn onderzocht.'}
          </p>
        </GetRealCard>
      )}

      {path === 'understand' && (
        <GetRealCard>
          <p className="font-heading font-semibold text-lg text-white mb-3">Slimme keuze</p>
          <p className="text-sm text-white/60 leading-relaxed mb-4">
            Bewustwording is geen kleine stap — het is de stap waar alle andere stappen op bouwen.
            Je kent nu al je belangrijkste triggers en signalen uit deze module.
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
        <p className="font-heading font-semibold text-lg text-white mb-1.5">Optioneel: 7-daagse challenge</p>
        {!challengeOn ? (
          <>
            <p className="text-sm text-white/55 leading-relaxed mb-4">
              Zeven dagen lang kies je bewust één moment waarop je normaal gebruikt — en doe je iets anders.
              Je vinkt zelf elke dag af. Dit wordt alleen op je eigen apparaat bewaard, en alleen als je dat oké vindt.
            </p>
            <button
              onClick={() => setChallengeOn(true)}
              className="px-5 py-2.5 rounded-xl bg-ember-500 text-charcoal-950 font-heading font-semibold text-sm hover:bg-ember-400 transition-colors"
            >
              Ik doe mee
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
                    <span className="text-[9px] uppercase tracking-wide">{done ? 'dag' : ''}</span>
                  </div>
                );
              })}
            </div>
            <p className="mt-4 text-sm text-white/55">
              {todayIdx === 0 && 'Klaar voor dag 1. Druk op de knop zodra je vandaag je bewuste moment hebt gedaan.'}
              {todayIdx > 0 && todayIdx < 7 && `Sterk: ${todayIdx} van de 7 dagen afgevinkt. Iedere dag telt.`}
              {todayIdx >= 7 && 'Alle 7 dagen af. Dat is vooruitgang — hoe klein het ook voelde.'}
            </p>
            {todayIdx < 7 && (
              <button
                onClick={toggleToday}
                className="mt-4 px-5 py-2.5 rounded-xl bg-ember-500 text-charcoal-950 font-heading font-semibold text-sm hover:bg-ember-400 transition-colors"
              >
                {challengeDays.includes(todayIdx + 1) ? 'Vandaag terugdraaien' : 'Vandaag afvinken'}
              </button>
            )}
            <p className="mt-3 text-xs text-white/30">
              Een moeilijke dag betekent niet dat alles verloren is. Morgen mag opnieuw.
            </p>
          </>
        )}
      </GetRealCard>
    </div>
  );
}
