'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BRAIN_AREAS, BODY_AREAS } from '@/lib/getreal/content';
import { SectionLabel, GetRealCard } from './shared';
import SourceRow from './SourceReference';

// Inside Your Body — clickable body illustration with product-specific info.

const PRODUCT_TABS = [
  { value: 'cigarettes', label: 'Roken' },
  { value: 'vape', label: 'Vapen' },
  { value: 'nicotinefree', label: 'Nicotinevrij vapen' },
  { value: 'both', label: 'Allebei' },
] as const;

type ProductTab = (typeof PRODUCT_TABS)[number]['value'];

export default function InteractiveBody() {
  const [activeId, setActiveId] = useState<string | null>('lungs');
  const [product, setProduct] = useState<ProductTab>('cigarettes');
  const active = BODY_AREAS.find(a => a.id === activeId) ?? null;

  return (
    <div className="space-y-6">
      <GetRealCard>
        <SectionLabel>Inside Your Body</SectionLabel>
        <h3 className="font-heading font-bold text-2xl sm:text-3xl text-white leading-tight mb-5">
          Wat doet het met je lijf?
        </h3>

        {/* Product tabs */}
        <div className="flex flex-wrap gap-2 mb-6" role="tablist" aria-label="Kies product">
          {PRODUCT_TABS.map(t => (
            <button
              key={t.value}
              role="tab"
              aria-selected={product === t.value}
              onClick={() => setProduct(t.value)}
              className={`px-4 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-all ${
                product === t.value
                  ? 'bg-ember-500/15 border-ember-500/50 text-white'
                  : 'bg-white/[0.03] border-white/10 text-white/55 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 gap-6 items-start">
          {/* SVG body */}
          <div className="relative mx-auto w-full max-w-[220px]">
            <svg viewBox="0 0 100 140" className="w-full h-auto" role="img" aria-label="Illustratie van een lichaam met zes aanklikbare gebieden">
              {/* Head */}
              <circle cx="50" cy="16" r="10" fill="rgba(59,130,246,0.10)" stroke="rgba(59,130,246,0.45)" strokeWidth="1.2" />
              {/* Body */}
              <path
                d="M42 28 C 34 30, 28 36, 27 46 L 26 78 L 30 100 L 36 132 L 44 132 L 46 104 L 54 104 L 56 132 L 64 132 L 70 100 L 74 78 L 73 46 C 72 36, 66 30, 58 28 Z"
                fill="rgba(59,130,246,0.08)"
                stroke="rgba(59,130,246,0.4)"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />

              {/* Area hotspots */}
              {[
                { id: 'brain', x: 50, y: 14 },
                { id: 'lungs', x: 43, y: 44 },
                { id: 'heart', x: 58, y: 46 },
                { id: 'mouth', x: 50, y: 25 },
                { id: 'sleep', x: 50, y: 90 },
                { id: 'mental', x: 50, y: 62 },
              ].map(point => {
                const area = BODY_AREAS.find(a => a.id === point.id);
                if (!area) return null;
                const isActive = activeId === point.id;
                return (
                  <g key={point.id} className="cursor-pointer" onClick={() => setActiveId(isActive ? null : point.id)}>
                    <circle
                      cx={point.x} cy={point.y} r={isActive ? 5 : 3.6}
                      fill={isActive ? '#f97316' : 'rgba(249,115,22,0.3)'}
                      stroke={isActive ? '#f97316' : 'rgba(249,115,22,0.65)'}
                      strokeWidth="1"
                      className="transition-all duration-200"
                    />
                    <text
                      x={point.x + (point.x > 50 ? 8 : -8)}
                      y={point.y + 1.5}
                      textAnchor={point.x > 50 ? 'start' : 'end'}
                      fontSize="4"
                      fill={isActive ? '#fff' : 'rgba(255,255,255,0.5)'}
                      fontWeight="600"
                      style={{ pointerEvents: 'none' }}
                    >
                      {area.label}
                    </text>
                  </g>
                );
              })}
            </svg>
            <p className="text-center text-[11px] text-white/30 mt-2">Tik op een punt in het lichaam</p>
          </div>

          {/* Detail */}
          <div className="min-h-[220px]">
            <AnimatePresence mode="wait">
              {active ? (
                <motion.div
                  key={active.id + product}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <h4 className="font-heading font-bold text-lg text-ember-400 mb-2">{active.title}</h4>
                  <p className="text-sm text-white/65 leading-relaxed mb-3">{active.text}</p>
                  <div className="px-4 py-3 rounded-xl bg-white/[0.03] border border-white/8">
                    <p className="text-[10px] uppercase tracking-wider text-white/35 font-semibold mb-1">
                      Bij: {PRODUCT_TABS.find(t => t.value === product)?.label}
                    </p>
                    <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                      {active.byProduct[product] ?? active.text}
                    </p>
                  </div>
                  <SourceRow sources={active.sources} />
                </motion.div>
              ) : (
                <motion.p key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-white/40 leading-relaxed pt-4">
                  Selecteer een gebied. De uitleg past zich aan aan het product dat je hierboven kiest.
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-white/8">
          <p className="text-xs text-white/40 leading-relaxed">
            Belangrijk: roken en vapen zijn niet identiek. Roken is over het algemeen schadelijker,
            omdat verbranding van tabak veel giftige stoffen vrijmaakt. Vapen is niet onschadelijk —
            maar niet hetzelfde als roken. Dit zijn algemene, educatieve uitleg — geen persoonlijke
            medische scan of diagnose.
          </p>
        </div>
      </GetRealCard>
    </div>
  );
}
