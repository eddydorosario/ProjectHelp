'use client';

import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ShieldCheck, ChevronDown, ChevronUp } from 'lucide-react';
import GetRealBar from '@/components/getreal/GetRealBar';
import RealityCheck from '@/components/getreal/RealityCheck';
import ImpactCalculator from '@/components/getreal/ImpactCalculator';
import NicotineLoop from '@/components/getreal/NicotineLoop';
import InteractiveBrain from '@/components/getreal/InteractiveBrain';
import InteractiveBody from '@/components/getreal/InteractiveBody';
import DependencyReflection from '@/components/getreal/DependencyReflection';
import MythBuster from '@/components/getreal/MythBuster';
import CopingTools from '@/components/getreal/CopingTools';
import ComebackTimeline from '@/components/getreal/ComebackTimeline';
import RealityReport from '@/components/getreal/RealityReport';
import { GetRealSection, SectionLabel, Reveal, SupportStrip } from '@/components/getreal/shared';
import { useGetRealSession } from '@/lib/getreal/session';
import { useLocale } from '@/lib/i18n/context';

const SECTIONS = [
  { id: 'reality-check', label: 'Reality Check' },
  { id: 'calculator', label: 'Impact Calculator' },
  { id: 'loop', label: 'The Nicotine Loop' },
  { id: 'brain', label: 'Inside Your Brain' },
  { id: 'body', label: 'Inside Your Body' },
  { id: 'control', label: 'Who Is In Control?' },
  { id: 'myths', label: 'Myth Buster' },
  { id: 'takeback', label: 'Take Back Control' },
  { id: 'comeback', label: 'My Comeback' },
  { id: 'report', label: 'My Reality Report' },
];

export default function NicotineModulePage() {
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const { consent, setConsent, answers, resetAll } = useGetRealSession();
  const reduceMotion = useReducedMotion();
  const { locale } = useLocale();
  const isEn = locale === 'en';
  const started = Object.keys(answers).length > 0;

  const T = isEn
    ? {
        moduleTitle: 'Smoking & Vaping',
        heroLabel: 'Module 01 — Smoking & Vaping',
        heroHead: 'How much control do you actually have?',
        heroText: 'What does nicotine really do to your body, mental health and sense of calm? Do the Reality Check or jump straight to a section — everything is allowed, nothing is required.',
        startedNote: 'You already have answers in this session — you can continue where you left off.',
        sourcesLabel: 'Reliable sources',
        sourcesNote: 'All explanation in this module is based on public information from these sources. Where something is not certain, the module says so. GET REAL does not give a medical diagnosis.',
        privacyTitle: 'Your privacy in GET REAL',
        privacyAnon: 'GET REAL is anonymous. No registration, no names, no email, no date of birth.',
        privacySession: 'Your answers stay in this browser session by default. They are not sent to a server or analytics.',
        privacyConsent: 'Store my answers on this device (local storage), so I can find them again. Only if I turn this on. I can always delete them.',
        wipe: 'Delete everything',
        quitHelp: 'Help with quitting (IkStopNu)',
      }
    : {
        moduleTitle: 'Roken & Vapen',
        heroLabel: 'Module 01 — Roken & Vapen',
        heroHead: 'Hoeveel controle heb jij eigenlijk?',
        heroText: 'Wat doet nicotine echt met jouw lichaam, mentale gezondheid en gevoel van rust? Doe de Reality Check of spring direct naar een sectie — alles mag, niets moet.',
        startedNote: 'Je hebt al antwoorden in deze sessie — je kunt verder waar je gebleven was.',
        sourcesLabel: 'Betrouwbare bronnen',
        sourcesNote: 'Alle uitleg in deze module is gebaseerd op publieke informatie van deze bronnen. Waar iets niet zeker is, zegt de module dat. GET REAL geeft geen medische diagnose.',
        privacyTitle: 'Jouw privacy in GET REAL',
        privacyAnon: 'GET REAL is anoniem. Geen registratie, geen namen, geen e-mail, geen geboortedatum.',
        privacySession: 'Jouw antwoorden blijven standaard in deze browsersessie. Ze worden niet naar een server of analytics gestuurd.',
        privacyConsent: 'Bewaar mijn antwoorden op dit apparaat (lokale opslag), zodat ik ze terug kan vinden. Alleen als ik dit aanzet. Ik kan ze altijd wissen.',
        wipe: 'Wis alles',
        quitHelp: 'Hulp bij stoppen (IkStopNu)',
      };

  const SOURCES = isEn
    ? [
        { name: 'Trimbos Institute', url: 'https://www.trimbos.nl/kennis/roken-tabak/' },
        { name: 'IkStopNu', url: 'https://www.ikstopnu.nl/' },
        { name: 'RIVM', url: 'https://www.rivm.nl/en' },
        { name: 'WHO', url: 'https://www.who.int/' },
        { name: 'Pharos', url: 'https://www.pharos.nl/en/' },
      ]
    : [
        { name: 'Trimbos-instituut', url: 'https://www.trimbos.nl/kennis/roken-tabak/' },
        { name: 'IkStopNu', url: 'https://www.ikstopnu.nl/' },
        { name: 'RIVM', url: 'https://www.rivm.nl/' },
        { name: 'WHO', url: 'https://www.who.int/' },
        { name: 'Pharos', url: 'https://www.pharos.nl/' },
      ];

  return (
    <>
      <GetRealBar moduleTitle={T.moduleTitle} />

      {/* Section index (sticky under bar on desktop) */}
      <div className="sticky top-[57px] z-30 glass-strong border-b border-white/6 overflow-x-auto">
        <div className="max-w-5xl mx-auto px-4 py-2 flex gap-1.5 min-w-max">
          {SECTIONS.map((s, i) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="px-3 py-1.5 rounded-lg text-[11px] font-medium text-white/45 hover:text-white hover:bg-white/5 transition-colors whitespace-nowrap"
            >
              {String(i + 1).padStart(2, '0')} · {s.label}
            </a>
          ))}
        </div>
      </div>

      {/* Hero */}
      <section className="relative overflow-hidden px-4 sm:px-6 pt-16 sm:pt-24 pb-12">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(249,115,22,0.08) 0%, transparent 55%)' }}
          aria-hidden
        />
        <div className="relative max-w-3xl mx-auto text-center">
          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="text-[11px] font-semibold tracking-[0.25em] uppercase text-ember-400/90 mb-4"
          >
            {T.heroLabel}
          </motion.p>
          <motion.h1
            initial={reduceMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
            className="font-heading font-bold text-display-xl text-white leading-tight"
          >
            {T.heroHead}
          </motion.h1>
          <motion.p
            initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
            className="mt-4 text-white/50 max-w-xl mx-auto leading-relaxed"
          >
            {T.heroText}
          </motion.p>
          {started && (
            <p className="mt-4 text-xs text-ember-400/90">
              {T.startedNote}
            </p>
          )}
        </div>
      </section>

      {/* 1 — Reality Check */}
      <GetRealSection id="reality-check">
        <Reveal>
          <SectionLabel>01 · Reality Check</SectionLabel>
          <RealityCheck />
        </Reveal>
      </GetRealSection>

      {/* 2 — Impact Calculator */}
      <GetRealSection id="calculator" className="border-t border-white/5">
        <Reveal>
          <SectionLabel>02 · Impact Calculator</SectionLabel>
          <ImpactCalculator />
        </Reveal>
      </GetRealSection>

      {/* 3 — Nicotine Loop */}
      <GetRealSection id="loop" className="border-t border-white/5">
        <Reveal>
          <SectionLabel>03 · The Nicotine Loop</SectionLabel>
          <NicotineLoop />
        </Reveal>
      </GetRealSection>

      {/* 4 — Inside Your Brain */}
      <GetRealSection id="brain" className="border-t border-white/5">
        <Reveal>
          <SectionLabel>04 · Inside Your Brain</SectionLabel>
          <InteractiveBrain />
        </Reveal>
      </GetRealSection>

      {/* 5 — Inside Your Body */}
      <GetRealSection id="body" className="border-t border-white/5">
        <Reveal>
          <SectionLabel>05 · Inside Your Body</SectionLabel>
          <InteractiveBody />
        </Reveal>
      </GetRealSection>

      {/* 6 — Who Is In Control */}
      <GetRealSection id="control" className="border-t border-white/5">
        <Reveal>
          <SectionLabel>06 · Who Is In Control?</SectionLabel>
          <DependencyReflection />
        </Reveal>
      </GetRealSection>

      {/* 7 — Myth Buster */}
      <GetRealSection id="myths" className="border-t border-white/5">
        <Reveal>
          <SectionLabel>07 · Myth Buster</SectionLabel>
          <MythBuster />
        </Reveal>
      </GetRealSection>

      {/* 8 — Take Back Control */}
      <GetRealSection id="takeback" className="border-t border-white/5">
        <Reveal>
          <SectionLabel>08 · Take Back Control</SectionLabel>
          <CopingTools />
        </Reveal>
      </GetRealSection>

      {/* 9 — My Comeback */}
      <GetRealSection id="comeback" className="border-t border-white/5">
        <Reveal>
          <SectionLabel>09 · My Comeback</SectionLabel>
          <ComebackTimeline />
        </Reveal>
      </GetRealSection>

      {/* 10 — My Reality Report */}
      <GetRealSection id="report" className="border-t border-white/5">
        <Reveal>
          <SectionLabel>10 · My Reality Report</SectionLabel>
          <RealityReport />
        </Reveal>
      </GetRealSection>

      {/* Sources */}
      <GetRealSection id="feiten" className="border-t border-white/5">
        <Reveal>
          <SectionLabel>{T.sourcesLabel}</SectionLabel>
          <div className="glass rounded-2xl border border-white/8 p-5 sm:p-6 space-y-2.5">
            {SOURCES.map(s => (
              <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="block text-sm text-ember-400/80 hover:text-ember-300 underline underline-offset-4 decoration-ember-500/30 transition-colors">
                {s.name}
              </a>
            ))}
            <p className="pt-3 text-xs text-white/35 leading-relaxed">
              {T.sourcesNote}
            </p>
          </div>
        </Reveal>
      </GetRealSection>

      {/* Privacy */}
      <GetRealSection className="border-t border-white/5">
        <Reveal>
          <div className="glass rounded-2xl border border-white/8 overflow-hidden">
            <button
              onClick={() => setPrivacyOpen(!privacyOpen)}
              className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
            >
              <span className="flex items-center gap-3 text-sm font-semibold text-white/85">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                {T.privacyTitle}
              </span>
              {privacyOpen ? <ChevronUp className="w-4 h-4 text-white/40" /> : <ChevronDown className="w-4 h-4 text-white/40" />}
            </button>
            {privacyOpen && (
              <div className="px-5 pb-5 space-y-3 text-sm text-white/55 leading-relaxed">
                <p>{T.privacyAnon}</p>
                <p>{T.privacySession}</p>
                <label className="flex items-start gap-3 cursor-pointer pt-2">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={e => setConsent(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded accent-ember-500"
                  />
                  <span className="text-white/65">
                    {T.privacyConsent}
                  </span>
                </label>
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    onClick={() => resetAll()}
                    className="px-4 py-2 rounded-xl border border-white/12 text-white/60 text-xs hover:text-white transition-colors"
                  >
                    {T.wipe}
                  </button>
                  <a href="https://www.ikstopnu.nl/" target="_blank" rel="noopener noreferrer" className="px-4 py-2 rounded-xl border border-white/12 text-ember-400/90 text-xs hover:text-ember-300 transition-colors">
                    {T.quitHelp}
                  </a>
                </div>
              </div>
            )}
          </div>
          <div className="mt-5">
            <SupportStrip />
          </div>
        </Reveal>
      </GetRealSection>
    </>
  );
}
