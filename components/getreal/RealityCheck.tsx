'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useGetRealSession } from '@/lib/getreal/session';
import { QUESTIONS as QUESTIONS_NL, NON_USER_PATH, type QuestionDef } from '@/lib/getreal/questions';
import { QUESTIONS_EN } from '@/lib/getreal/questions-en';
import { useLocale } from '@/lib/i18n/context';
import type { ProductUse, SpendUnit } from '@/lib/getreal/types';
import { SectionLabel } from './shared';

// Reality Check engine — one question at a time, conditional branches,
// everything skippable, back without losing answers.

const STRINGS = {
  nl: {
    doneTitle: 'Klaar — goed gedaan!',
    doneText: 'Je antwoorden staan veilig in deze sessie. Scrol verder om te ontdekken wat ze betekenen.',
    doneCta: 'Naar mijn Reality Report',
    progress: (i: number, total: number) => `Reality Check — vraag ${i} van ${total}`,
    back: 'Terug',
    proceed: 'Verder',
    skip: 'Overslaan',
    skipUnknown: 'Weet ik niet',
  },
  en: {
    doneTitle: 'Done — well done!',
    doneText: 'Your answers are safe in this session. Scroll on to discover what they mean.',
    doneCta: 'Go to my Reality Report',
    progress: (i: number, total: number) => `Reality Check — question ${i} of ${total}`,
    back: 'Back',
    proceed: 'Continue',
    skip: 'Skip',
    skipUnknown: "I don't know",
  },
} as const;

export default function RealityCheck({ onComplete }: { onComplete?: () => void }) {
  const { answers, setAnswer } = useGetRealSession();
  const [index, setIndex] = useState(0);
  const reduceMotion = useReducedMotion();
  const { locale } = useLocale();
  const T = STRINGS[locale === 'en' ? 'en' : 'nl'];
  const QUESTIONS = locale === 'en' ? QUESTIONS_EN : QUESTIONS_NL;

  // Visible questions depend on the product answer.
  const visible = useMemo<QuestionDef[]>(() => {
    const product = answers.product;
    if (!product) return QUESTIONS.filter(q => q.id === 'age' || q.id === 'product');
    if (NON_USER_PATH.includes(product)) {
      // Non-users skip usage questions entirely.
      return QUESTIONS.filter(q => q.id === 'age' || q.id === 'product');
    }
    return QUESTIONS.filter(q => !q.appliesTo || q.appliesTo.includes(product));
  }, [answers.product]);

  const current = visible[index];
  const total = visible.length;
  const done = index >= total;

  if (done) {
    return (
      <div className="text-center py-10">
        <p className="font-heading font-semibold text-xl text-white mb-2">{T.doneTitle}</p>
        <p className="text-white/50 text-sm">{T.doneText}</p>
        {onComplete && <button onClick={onComplete} className="mt-4 text-ember-400 hover:text-ember-300 text-sm underline underline-offset-4">{T.doneCta}</button>}
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <SectionLabel>{T.progress(index + 1, total)}</SectionLabel>
        <button
          onClick={() => setIndex(i => Math.max(0, i - 1))}
          disabled={index === 0}
          className="text-sm text-white/50 hover:text-white disabled:opacity-30 transition-colors"
        >
          {T.back}
        </button>
      </div>

      <div className="h-1 rounded-full bg-white/10 overflow-hidden mb-8">
        <motion.div
          className="h-full bg-ember-500"
          initial={false}
          animate={{ width: `${(index / total) * 100}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>

      <AnimatePresence mode="wait">
        {current && (
          <motion.div
            key={current.id}
            initial={reduceMotion ? false : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, x: -24 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <QuestionBlock
              question={current}
              onNext={() => setIndex(i => i + 1)}
              T={T}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function QuestionBlock({ question, onNext, T }: { question: QuestionDef; onNext: () => void; T: (typeof STRINGS)['nl'] | (typeof STRINGS)['en'] }) {
  const { answers, setAnswer } = useGetRealSession();
  const [local, setLocal] = useState<Record<string, string>>({});

  const setSingle = (qid: string, value: string) => {
    if (qid === 'product') setAnswer('product', value as ProductUse);
    else if (qid === 'age') setAnswer('age', value);
    else if (qid === 'duration') setAnswer('duration', value);
    else if (qid === 'hasNicotine') setAnswer('hasNicotine', value as 'yes' | 'no' | 'unknown');
    else if (qid === 'firstUse') setAnswer('firstUse', value);
    else if (qid === 'sevenDays') setAnswer('sevenDays', value);
    onNext();
  };

  const toggleMulti = (qid: string, value: string) => {
    if (qid === 'reasons') {
      const cur = answers.reasons ?? [];
      setAnswer('reasons', cur.includes(value) ? cur.filter(v => v !== value) : [...cur, value]);
    } else if (qid === 'withdrawal') {
      const cur = answers.withdrawal ?? [];
      setAnswer('withdrawal', cur.includes(value) ? cur.filter(v => v !== value) : [...cur, value]);
    }
  };

  const multiValue = question.kind === 'multi'
    ? (question.id === 'reasons' ? answers.reasons ?? [] : answers.withdrawal ?? [])
    : [];

  const setNumber = (key: string, raw: string) => {
    const n = raw.trim() === '' ? null : Number(raw.replace(',', '.'));
    const valid = n != null && isFinite(n) && n >= 0 ? n : null;
    if (key === 'cigsPerDay') setAnswer('cigsPerDay', valid);
    if (key === 'vapeMomentsPerDay') setAnswer('vapeMomentsPerDay', valid);
    if (key === 'puffsPerMoment') setAnswer('puffsPerMoment', valid);
    if (key === 'daysPerWeek') setAnswer('daysPerWeek', valid);
    if (key === 'nicMg') setAnswer('nicMg', valid);
    if (key === 'spendAmount') setAnswer('spendAmount', valid);
  };

  const numValue = (key: string) => {
    if (key === 'cigsPerDay') return answers.cigsPerDay;
    if (key === 'vapeMomentsPerDay') return answers.vapeMomentsPerDay;
    if (key === 'puffsPerMoment') return answers.puffsPerMoment;
    if (key === 'daysPerWeek') return answers.daysPerWeek;
    if (key === 'nicMg') return answers.nicMg;
    if (key === 'spendAmount') return answers.spendAmount;
    return null;
  };

  return (
    <div>
      <h3 className="font-heading font-bold text-2xl sm:text-3xl text-white leading-tight">
        {question.prompt}
      </h3>
      {question.help && <p className="mt-2.5 text-white/45 text-sm leading-relaxed max-w-lg">{question.help}</p>}

      <div className="mt-7 space-y-6">
        {/* Single choice */}
        {question.kind === 'single' && question.options && (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {question.options.map(opt => {
              const selected =
                (question.id === 'product' && answers.product === opt.value) ||
                (question.id === 'age' && answers.age === opt.value) ||
                (question.id === 'duration' && answers.duration === opt.value) ||
                (question.id === 'firstUse' && answers.firstUse === opt.value) ||
                (question.id === 'sevenDays' && answers.sevenDays === opt.value) ||
                (question.id === 'nicotine' && answers.hasNicotine === opt.value);
              return (
                <button
                  key={opt.value}
                  onClick={() => setSingle(question.id, opt.value)}
                  className={`text-left px-5 py-4 rounded-xl border transition-all duration-200 font-medium text-sm sm:text-base ${
                    selected
                      ? 'bg-ember-500/15 border-ember-500/50 text-white'
                      : 'bg-white/[0.03] border-white/10 text-white/70 hover:border-white/25 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Multi select */}
        {question.kind === 'multi' && question.options && (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {question.options.map(opt => {
              const selected = multiValue.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  onClick={() => toggleMulti(question.id, opt.value)}
                  className={`text-left px-5 py-4 rounded-xl border transition-all duration-200 font-medium text-sm sm:text-base ${
                    selected
                      ? 'bg-ember-500/15 border-ember-500/50 text-white'
                      : 'bg-white/[0.03] border-white/10 text-white/70 hover:border-white/25 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Number inputs */}
        {question.kind === 'number' && question.numberFields && (
          <div className="space-y-4">
            {question.numberFields.map(field => (
              <div key={field.key}>
                <label className="block text-sm font-medium text-white/70 mb-1.5">
                  {field.label}
                  {field.suffix && <span className="text-white/35 ml-1.5">({field.suffix})</span>}
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={field.max}
                  value={numValue(field.key) ?? ''}
                  onChange={e => setNumber(field.key, e.target.value)}
                  placeholder="—"
                  className="w-full max-w-xs glass rounded-xl px-4 py-3 text-white font-body outline-none border border-white/10 focus:border-ember-500/40 transition-colors"
                />
              </div>
            ))}
            {question.unitChoice && (
              <div>
                <p className="text-sm font-medium text-white/70 mb-2">{question.unitChoice.label}</p>
                <div className="flex gap-2">
                  {question.unitChoice.options.map(u => (
                    <button
                      key={u.value}
                      onClick={() => setAnswer('spendUnit', u.value as SpendUnit)}
                      className={`px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                        (answers.spendUnit ?? 'week') === u.value
                          ? 'bg-ember-500/15 border-ember-500/50 text-white'
                          : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white'
                      }`}
                    >
                      {u.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-8 flex items-center gap-4">
        <button
          onClick={onNext}
          className="px-6 py-3 rounded-xl bg-ember-500 text-charcoal-950 font-heading font-semibold text-sm hover:bg-ember-400 transition-colors"
        >
          {T.proceed}
        </button>
        <button onClick={onNext} className="text-sm text-white/40 hover:text-white/70 transition-colors">
          {question.optional ? T.skip : T.skipUnknown}
        </button>
      </div>
    </div>
  );
}
