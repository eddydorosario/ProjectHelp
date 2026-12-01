'use client';

import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useGetRealContent } from '@/lib/getreal/use-content';
import { useLocale } from '@/lib/i18n/context';
import { SectionLabel, GetRealCard } from './shared';
import SourceRow from './SourceReference';

// Inside Your Brain — clickable SVG brain areas.

const STRINGS = {
  nl: {
    head: 'Wat gebeurt er in jouw hoofd?',
    svgLabel: 'Illustratie van een hersenen met zes aanklikbare gebieden',
    tapHint: 'Tik op een punt om meer te lezen',
    empty: 'Selecteer een gebied in de hersenen om te ontdekken wat nicotine daar doet. Korte uitleg, zonder moeilijke woorden.',
  },
  en: {
    head: 'What happens inside your head?',
    svgLabel: 'Illustration of a brain with six clickable areas',
    tapHint: 'Tap a point to read more',
    empty: 'Select an area of the brain to discover what nicotine does there. Short explanations, without difficult words.',
  },
} as const;

export default function InteractiveBrain() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const { BRAIN_AREAS, BRAIN_DEVELOPMENT } = useGetRealContent();
  const { locale } = useLocale();
  const T = STRINGS[locale === 'en' ? 'en' : 'nl'];
  const active = BRAIN_AREAS.find(a => a.id === activeId) ?? null;

  return (
    <div className="space-y-6">
      <GetRealCard>
        <SectionLabel>Inside Your Brain</SectionLabel>
        <h3 className="font-heading font-bold text-2xl sm:text-3xl text-white leading-tight mb-6">
          {T.head}
        </h3>

        <div className="grid sm:grid-cols-2 gap-6 items-start">
          {/* SVG brain */}
          <div className="relative mx-auto w-full max-w-xs">
            <svg viewBox="0 0 100 100" className="w-full h-auto" role="img" aria-label={T.svgLabel}>
              {/* Brain outline */}
              <path
                d="M50 8 C 26 8, 12 24, 12 44 C 12 58, 18 68, 26 74 C 24 80, 28 88, 36 88 C 40 92, 48 94, 52 90 C 56 94, 64 92, 68 88 C 76 88, 80 80, 78 74 C 86 68, 92 58, 92 44 C 92 24, 78 8, 54 8 Z"
                fill="rgba(59,130,246,0.10)"
                stroke="rgba(59,130,246,0.45)"
                strokeWidth="1.2"
              />
              {/* Folds */}
              <path d="M50 12 C 48 30, 52 50, 50 86" fill="none" stroke="rgba(59,130,246,0.25)" strokeWidth="0.7" />
              <path d="M20 38 C 34 34, 40 44, 46 40" fill="none" stroke="rgba(59,130,246,0.25)" strokeWidth="0.7" />
              <path d="M56 34 C 66 30, 74 36, 82 34" fill="none" stroke="rgba(59,130,246,0.25)" strokeWidth="0.7" />
              <path d="M22 56 C 32 52, 40 60, 48 56" fill="none" stroke="rgba(59,130,246,0.25)" strokeWidth="0.7" />
              <path d="M56 54 C 64 50, 72 58, 82 54" fill="none" stroke="rgba(59,130,246,0.25)" strokeWidth="0.7" />

              {/* Cerebellum hint */}
              <ellipse cx="70" cy="80" rx="10" ry="6" fill="rgba(59,130,246,0.12)" stroke="rgba(59,130,246,0.3)" strokeWidth="0.8" />

              {/* Area hotspots */}
              {BRAIN_AREAS.map(area => {
                const isActive = activeId === area.id;
                return (
                  <g key={area.id} className="cursor-pointer" onClick={() => setActiveId(isActive ? null : area.id)}>
                    <circle
                      cx={area.x} cy={area.y} r={isActive ? 6 : 4.4}
                      fill={isActive ? '#f97316' : 'rgba(249,115,22,0.25)'}
                      stroke={isActive ? '#f97316' : 'rgba(249,115,22,0.6)'}
                      strokeWidth="1"
                      className="transition-all duration-200"
                    />
                    {isActive && <circle cx={area.x} cy={area.y} r="9" fill="none" stroke="rgba(249,115,22,0.4)" strokeWidth="0.7" />}
                    <text
                      x={area.x} y={area.y - 9}
                      textAnchor="middle"
                      fontSize="4.2"
                      fill={isActive ? '#fff' : 'rgba(255,255,255,0.55)'}
                      fontWeight="600"
                      style={{ pointerEvents: 'none' }}
                    >
                      {area.label}
                    </text>
                  </g>
                );
              })}
            </svg>
            <p className="text-center text-[11px] text-white/30 mt-2">{T.tapHint}</p>
          </div>

          {/* Area detail */}
          <div className="min-h-[200px]">
            <AnimatePresence mode="wait">
              {active ? (
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <h4 className="font-heading font-bold text-lg text-ember-400 mb-2">{active.title}</h4>
                  <p className="text-sm text-white/65 leading-relaxed">{active.text}</p>
                  <SourceRow sources={active.sources} />
                </motion.div>
              ) : (
                <motion.p
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-sm text-white/40 leading-relaxed pt-4"
                >
                  {T.empty}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>
      </GetRealCard>

      {/* Brain development section */}
      <GetRealCard className="border-ocean-500/20">
        <h4 className="font-heading font-bold text-xl text-white mb-4">{BRAIN_DEVELOPMENT.title}</h4>
        {BRAIN_DEVELOPMENT.paragraphs.map((p, i) => (
          <p key={i} className="text-sm text-white/60 leading-relaxed mb-3">{p}</p>
        ))}
        <div className="mt-5 space-y-2">
          {BRAIN_DEVELOPMENT.relations.map(rel => (
            <div key={rel.label} className="px-4 py-3 rounded-xl bg-white/[0.03] border border-white/8">
              <p className="text-sm font-semibold text-white/85">{rel.label}</p>
              <p className="text-xs text-white/50 leading-relaxed mt-1">{rel.text}</p>
            </div>
          ))}
        </div>
        <SourceRow sources={BRAIN_DEVELOPMENT.sources} />
      </GetRealCard>
    </div>
  );
}
