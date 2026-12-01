'use client';

import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useGetRealSession } from '@/lib/getreal/session';
import { useGetRealContent } from '@/lib/getreal/use-content';
import { useLocale } from '@/lib/i18n/context';
import { SectionLabel, GetRealCard } from './shared';

// Who Is In Control — self-reflection with recognised signals.
// Explicitly not a medical diagnosis or validated test.

const SIGNALS = [
  { id: 'more', nl: 'Ik gebruik soms meer dan ik van plan was.', en: 'I sometimes use more than I planned.' },
  { id: 'think', nl: 'Ik denk regelmatig aan roken of vapen.', en: 'I regularly think about smoking or vaping.' },
  { id: 'restless', nl: 'Ik word onrustig wanneer ik niet kan gebruiken.', en: 'I get restless when I cannot use.' },
  { id: 'feel', nl: 'Ik gebruik het om mij beter te voelen.', en: 'I use it to feel better.' },
  { id: 'tried', nl: 'Ik heb geprobeerd minder te gebruiken, maar dat lukte niet.', en: 'I have tried to use less, but it did not work.' },
  { id: 'auto', nl: 'Ik gebruik het soms automatisch zonder erbij na te denken.', en: 'I sometimes use it automatically without thinking about it.' },
];

export default function DependencyReflection() {
  const { answers, setAnswer } = useGetRealSession();
  const selected = answers.controlSignals ?? [];
  const reduceMotion = useReducedMotion();
  const { locale } = useLocale();
  const isEn = locale === 'en';
  const T = isEn
    ? {
        head: 'You are in control. Right?',
        sub: 'Tick what you recognise. There is no right or wrong — this is only for you.',
        recognise: (n: number, total: number) => <>You recognise <span className="text-ember-400">{n}</span> of the {total} signals.</>,
        low: 'Few signals. Good to stay aware of when and why you use.',
        mid: 'A number of signals. That can mean your use is becoming more settled — or that the habit is growing. It is a reason to look consciously, not a reason to panic.',
        high: 'Many signals recognised. These can be signs of growing dependence. It is a good moment to look honestly at your habit — and to know that help works well.',
        disclaimer: 'This is not a medical diagnosis and not a validated clinical test — it is a mirror moment. One striking day says more than one moment of filling in.',
      }
    : {
        head: 'Jij hebt de controle. Toch?',
        sub: 'Vink aan wat je herkent. Er is geen goed of fout — dit is alleen voor jou.',
        recognise: (n: number, total: number) => <>Je herkent <span className="text-ember-400">{n}</span> van de {total} signalen.</>,
        low: 'Weinig signalen. Goed om bewust te blijven van wanneer en waarom je gebruikt.',
        mid: 'Een aantal signalen. Dat kan betekenen dat je gebruik meer vast gaat zitten — of dat de gewoonte groeit. Het is een reden om bewust te kijken, geen reden tot paniek.',
        high: 'Veel signalen herkend. Dit kunnen tekenen zijn van een groeiende afhankelijkheid. Het is een goed moment om eerlijk naar je gewoonte te kijken — en te weten dat hulp goed werkt.',
        disclaimer: 'Dit is geen medische diagnose en geen gevalideerde klinische test — het is een spiegelmoment. Eén opvallende dag zegt meer dan één invulmoment.',
      };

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
        {T.head}
      </h3>
      <p className="text-white/45 text-sm mb-6">
        {T.sub}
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
                {isEn ? signal.en : signal.nl}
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
              {T.recognise(count, SIGNALS.length)}
            </p>
            <p className="mt-3 text-sm text-white/55 leading-relaxed max-w-md mx-auto">
              {tone === 'low' && T.low}
              {tone === 'mid' && T.mid}
              {tone === 'high' && T.high}
            </p>
            <p className="mt-3 text-xs text-white/35 leading-relaxed max-w-md mx-auto">
              {T.disclaimer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </GetRealCard>
  );
}
