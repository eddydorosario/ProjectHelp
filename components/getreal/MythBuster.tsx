'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Check, X, Shuffle } from 'lucide-react';
import { MYTHS } from '@/lib/getreal/content';
import { SectionLabel, GetRealCard } from './shared';
import SourceRow from './SourceReference';

// Myth Buster — reusable true/false quiz engine with randomized order.

export default function MythBuster() {
  const reduceMotion = useReducedMotion();
  const [seed, setSeed] = useState(0);

  const questions = useMemo(() => {
    // Re-shuffle when seed changes (restart).
    const arr = [...MYTHS];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor((i + 1) * ((seed * 7919 + i * 104729) % 97) / 97);
      const k = j % (i + 1);
      [arr[i], arr[k]] = [arr[k], arr[i]];
    }
    return arr;
  }, [seed]);

  const [index, setIndex] = useState(0);
  const [answered, setAnswered] = useState<null | boolean>(null);
  const [score, setScore] = useState(0);

  const q = questions[index];
  const finished = index >= questions.length;

  const answer = (value: boolean) => {
    if (answered !== null) return;
    setAnswered(value);
    if (value === q.answer) setScore(s => s + 1);
  };

  const next = () => {
    setAnswered(null);
    setIndex(i => i + 1);
  };

  const restart = () => {
    setSeed(s => s + 1);
    setIndex(0);
    setScore(0);
    setAnswered(null);
  };

  return (
    <GetRealCard>
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <SectionLabel>Myth Buster</SectionLabel>
          <h3 className="font-heading font-bold text-2xl sm:text-3xl text-white leading-tight">
            Waar of niet waar?
          </h3>
        </div>
        <button
          onClick={restart}
          className="shrink-0 inline-flex items-center gap-1.5 text-xs text-white/40 hover:text-white/80 transition-colors"
          title="Vragen opnieuw schudden"
        >
          <Shuffle className="w-3.5 h-3.5" />
          Nieuwe volgorde
        </button>
      </div>

      {!finished && (
        <p className="text-xs text-white/35 mb-4">Vraag {index + 1} van {questions.length} · {score} goed</p>
      )}

      <AnimatePresence mode="wait">
        {finished ? (
          <motion.div
            key="done"
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-8"
          >
            <p className="font-heading font-bold text-4xl text-ember-400">{score}<span className="text-white/30 text-2xl">/{questions.length}</span></p>
            <p className="mt-3 text-white/60 text-sm leading-relaxed max-w-sm mx-auto">
              {score === questions.length
                ? 'Perfect. Je snapt de feiten goed — deel ze gerust met vrienden.'
                : score >= questions.length / 2
                  ? 'Goed bezig. Een paar mythes zijn hardnekkig — dat heeft de industrie ook zo ontworpen.'
                  : 'Juist goed dat je dit doet: nu ken je de feiten beter dan de meeste mensen om je heen.'}
            </p>
            <button
              onClick={restart}
              className="mt-6 px-6 py-3 rounded-xl bg-ember-500 text-charcoal-950 font-heading font-semibold text-sm hover:bg-ember-400 transition-colors"
            >
              Nog een keer
            </button>
          </motion.div>
        ) : (
          <motion.div
            key={`${q.id}-${seed}`}
            initial={reduceMotion ? false : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, x: -24 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="font-heading font-semibold text-xl sm:text-2xl text-white leading-snug mb-7">
              &ldquo;{q.statement}&rdquo;
            </p>

            {!answered ? (
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => answer(true)}
                  className="py-4 rounded-xl border border-white/12 bg-white/[0.03] text-white font-heading font-semibold hover:border-ember-500/50 hover:bg-ember-500/10 transition-all"
                >
                  Waar
                </button>
                <button
                  onClick={() => answer(false)}
                  className="py-4 rounded-xl border border-white/12 bg-white/[0.03] text-white font-heading font-semibold hover:border-ember-500/50 hover:bg-ember-500/10 transition-all"
                >
                  Niet waar
                </button>
              </div>
            ) : (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
              >
                <div className={`flex items-center gap-3 px-4 py-3.5 rounded-xl border mb-4 ${
                  answered === q.answer
                    ? 'bg-emerald-500/10 border-emerald-500/30'
                    : 'bg-ember-600/10 border-ember-600/30'
                }`}>
                  {answered === q.answer
                    ? <Check className="w-5 h-5 text-emerald-400 shrink-0" />
                    : <X className="w-5 h-5 text-ember-400 shrink-0" />}
                  <p className="text-sm font-semibold text-white">
                    {answered === q.answer ? 'Goed!' : 'Niet correct —'}
                    <span className="text-white/60 font-normal"> het juiste antwoord is: {q.answer ? 'waar' : 'niet waar'}.</span>
                  </p>
                </div>
                <p className="text-sm text-white/65 leading-relaxed mb-4">{q.explanation}</p>
                <SourceRow sources={q.sources} />
                <button
                  onClick={next}
                  className="mt-5 px-6 py-3 rounded-xl bg-ember-500 text-charcoal-950 font-heading font-semibold text-sm hover:bg-ember-400 transition-colors"
                >
                  {index + 1 === questions.length ? 'Bekijk je score' : 'Volgende'}
                </button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </GetRealCard>
  );
}
