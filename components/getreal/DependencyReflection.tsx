'use client';

import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useGetRealSession } from '@/lib/getreal/session';
import { SectionLabel, GetRealCard } from './shared';

// Who Is In Control — self-reflection with recognised signals.
// Explicitly not a medical diagnosis or validated test.

const SIGNALS = [
  { id: 'more', text: 'Ik gebruik soms meer dan ik van plan was.' },
  { id: 'think', text: 'Ik denk regelmatig aan roken of vapen.' },
  { id: 'restless', text: 'Ik word onrustig wanneer ik niet kan gebruiken.' },
  { id: 'feel', text: 'Ik gebruik het om mij beter te voelen.' },
  { id: 'tried', text: 'Ik heb geprobeerd minder te gebruiken, maar dat lukte niet.' },
  { id: 'auto', text: 'Ik gebruik het soms automatisch zonder erbij na te denken.' },
];

export default function DependencyReflection() {
  const { answers, setAnswer } = useGetRealSession();
  const selected = answers.controlSignals ?? [];
  const reduceMotion = useReducedMotion();

  const toggle = (id: string) => {
    const next = selected.includes(id) ? selected.filter(s => s !== id) : [...selected, id];
    setAnswer('controlSignals', next);
  };

  const count = selected.length;
  let tone: 'low' | 'mid' | 'high';
  if (count <= 1) tone = 'low';
  else if (count <= 3) tone = 'mid';
  else tone = 'high';

  return (
    <GetRealCard>
      <SectionLabel>Who Is In Control?</SectionLabel>
      <h3 className="font-heading font-bold text-2xl sm:text-3xl text-white leading-tight mb-2">
        Jij hebt de controle. Toch?
      </h3>
      <p className="text-white/45 text-sm mb-6">
        Vink aan wat je herkent. Er is geen goed of fout — dit is alleen voor jou.
      </p>

      <div className="space-y-2.5">
        {SIGNALS.map(signal => {
          const selectedNow = selected.includes(signal.id);
          return (
            <button
              key={signal.id}
              onClick={() => toggle(signal.id)}
              className={`w-full text-left px-4 py-4 rounded-xl border transition-all duration-200 flex items-start gap-3 ${
                selectedNow
                  ? 'bg-ember-500/12 border-ember-500/45'
                  : 'bg-white/[0.03] border-white/10 hover:border-white/25'
              }`}
            >
              <span
                className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                  selectedNow ? 'bg-ember-500 border-ember-500' : 'border-white/25'
                }`}
              >
                {selectedNow && (
                  <svg viewBox="0 0 12 12" className="w-3 h-3" fill="none">
                    <path d="M2.5 6.5 L5 9 L9.5 3.5" stroke="#080a0e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </span>
              <span className={`text-sm leading-relaxed ${selectedNow ? 'text-white' : 'text-white/70'}`}>
                {signal.text}
              </span>
            </button>
          );
        })}
      </div>

      <AnimatePresence>
        {count > 0 && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="mt-7 px-5 py-5 rounded-xl bg-white/[0.04] border border-white/10 text-center"
          >
            <p className="font-heading font-bold text-2xl text-white">
              Je herkent <span className="text-ember-400">{count}</span> van de {SIGNALS.length} signalen.
            </p>
            <p className="mt-3 text-sm text-white/55 leading-relaxed max-w-md mx-auto">
              {tone === 'low' && 'Weinig signalen. Goed om bewust te blijven van wanneer en waarom je gebruikt.'}
              {tone === 'mid' && 'Een aantal signalen. Dat kan betekenen dat je gebruik meer vast gaat zitten — of dat de gewoonte groeit. Het is een reden om bewust te kijken, geen reden tot paniek.'}
              {tone === 'high' && 'Veel signalen herkend. Dit kunnen tekenen zijn van een groeiende afhankelijkheid. Het is een goed moment om eerlijk naar je gewoonte te kijken — en te weten dat hulp goed werkt.'}
            </p>
            <p className="mt-3 text-xs text-white/35 leading-relaxed max-w-md mx-auto">
              Dit is geen medische diagnose en geen gevalideerde klinische test — het is een spiegelmoment.
              Eén opvallende dag zegt meer dan één invulmoment.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </GetRealCard>
  );
}
