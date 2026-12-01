'use client';

import { useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Download, Printer, RotateCcw, Trash2 } from 'lucide-react';
import { useGetRealSession } from '@/lib/getreal/session';
import { computeUsage, computeSpend, formatNumber, formatEuro } from '@/lib/getreal/calculations';
import { useLocale } from '@/lib/i18n/context';
import { SectionLabel, GetRealCard, SupportStrip } from './shared';

// My Reality Report — personalised, shareable summary card.
// The shareable/downloadable card never includes age or sensitive answers.

const PRODUCT_LABELS: Record<string, { nl: string; en: string }> = {
  cigarettes: { nl: 'Sigaretten', en: 'Cigarettes' },
  vape: { nl: 'Vape', en: 'Vape' },
  both: { nl: 'Sigaretten + vape', en: 'Cigarettes + vape' },
  quit: { nl: 'Gestopt', en: 'Quit' },
  none: { nl: 'Gebruikt niet', en: "Doesn't use" },
  curious: { nl: 'Nieuwsgierig', en: 'Curious' },
};

const TRIGGER_LABELS: Record<string, { nl: string; en: string }> = {
  stress: { nl: 'Rust / stress', en: 'Calm / stress' },
  lonely: { nl: 'Eenzaamheid', en: 'Loneliness' },
  bored: { nl: 'Verveling', en: 'Boredom' },
  friends: { nl: 'Groepsdruk', en: 'Peer pressure' },
  insecure: { nl: 'Onzekerheid', en: 'Insecurity' },
  taste: { nl: 'Smaak', en: 'Taste' },
  habit: { nl: 'Gewoonte', en: 'Habit' },
  'hard-to-quit': { nl: 'Moeite met stoppen', en: 'Difficulty quitting' },
  other: { nl: 'Anders', en: 'Other' },
};

const LESSONS = [
  {
    nl: 'De nicotine-cirkel verklaart waarom stoppen lastig voelt — het is geen kwestie van wilskracht.',
    en: 'The nicotine circle explains why quitting feels hard — it is not a matter of willpower.',
  },
  {
    nl: 'Roken en vapen zijn niet hetzelfde: roken is over het algemeen schadelijker, vapen is niet onschadelijk.',
    en: 'Smoking and vaping are not the same: smoking is generally more harmful, vaping is not harmless.',
  },
  {
    nl: 'Nicotine lost stress niet blijvend op; het dempt tijdelijk en kan onrust juist versterken.',
    en: 'Nicotine does not lastingly solve stress; it dulls it temporarily and can actually increase restlessness.',
  },
  {
    nl: 'Afhankelijkheid kan ontstaan zonder dagelijks gebruik.',
    en: 'Dependence can develop without daily use.',
  },
];

export default function RealityReport() {
  const { answers, resetAll } = useGetRealSession();
  const [confirmReset, setConfirmReset] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { locale } = useLocale();
  const isEn = locale === 'en';

  const T = isEn
    ? {
        habit: 'Your habit',
        notFilled: 'Not filled in',
        yearlyUse: 'My estimated yearly use',
        cigarettes: 'cigarettes',
        vapeMoments: 'vape moments',
        estimate: '(estimate)',
        yearlyCost: 'My estimated yearly cost',
        triggers: 'My main triggers',
        triggersNone: 'Not filled in yet',
        signals: 'Signals I recognise',
        of6: (n: number) => `${n} of the 6`,
        signalsNone: 'Not filled in yet',
        lessonsTitle: 'What I have learned',
        nextStepTitle: 'My personal next step',
        stepStop: 'I am going to quit — and know the first days are temporary.',
        stepLess: 'I am going to use less and discover what changes.',
        stepUnderstand: 'I will first get to know my habits better.',
        stepNone: 'I will look more consciously at when and why I use.',
        motto: 'No judgement. No sermon. Just the facts.',
        download: 'Download card',
        redo: 'Reality Check again',
        wipeConfirm: 'Sure? Delete everything',
        wipe: 'Delete my answers',
        privacy: 'Sharing is voluntary. The downloadable card contains no age or sensitive answers — only the summary above. Your answers are not sent to a server or analytics.',
        svgSub: 'MY REALITY REPORT · PROJECT HELP',
        svgHabit: (h: string) => `Your habit: ${h}`,
        svgPerYear: (n: string) => `${n} cigarettes per year (estimate)`,
        svgVapePerYear: (n: string) => `${n} vape moments per year (estimate)`,
        svgTriggers: (t: string) => `Triggers: ${t}`,
        svgSignals: (n: number) => `Signals recognised: ${n} of 6`,
      }
    : {
        habit: 'Jouw gewoonte',
        notFilled: 'Niet ingevuld',
        yearlyUse: 'Mijn geschatte jaarlijkse gebruik',
        cigarettes: 'sigaretten',
        vapeMoments: 'vape-momenten',
        estimate: '(schatting)',
        yearlyCost: 'Mijn geschatte jaarlijkse kosten',
        triggers: 'Mijn belangrijkste triggers',
        triggersNone: 'Nog niet ingevuld',
        signals: 'Signalen die ik herken',
        of6: (n: number) => `${n} van de 6`,
        signalsNone: 'Nog niet ingevuld',
        lessonsTitle: 'Wat ik heb geleerd',
        nextStepTitle: 'Mijn persoonlijke volgende stap',
        stepStop: 'Ik ga stoppen — en weet dat de eerste dagen tijdelijk zijn.',
        stepLess: 'Ik ga minder gebruiken en ontdek wat er verandert.',
        stepUnderstand: 'Ik ga eerst mijn gewoontes beter begrijpen.',
        stepNone: 'Ik ga bewuster kijken naar wanneer en waarom ik gebruik.',
        motto: 'Geen oordeel. Geen preek. Gewoon de feiten.',
        download: 'Download kaart',
        redo: 'Reality Check opnieuw',
        wipeConfirm: 'Zeker weten? Wis alles',
        wipe: 'Wis mijn antwoorden',
        privacy: 'Delen is vrijwillig. De downloadbare kaart bevat geen leeftijd of gevoelige antwoorden — alleen de samenvatting hierboven. Je antwoorden worden niet naar een server of analytics gestuurd.',
        svgSub: 'MY REALITY REPORT · PROJECT HELP',
        svgHabit: (h: string) => `Jouw gewoonte: ${h}`,
        svgPerYear: (n: string) => `${n} sigaretten per jaar (schatting)`,
        svgVapePerYear: (n: string) => `${n} vape-momenten per jaar (schatting)`,
        svgTriggers: (t: string) => `Triggers: ${t}`,
        svgSignals: (n: number) => `Signalen herkend: ${n} van 6`,
      };

  const label = (key: string | undefined, map: Record<string, { nl: string; en: string }>) =>
    key ? (map[key] ? (isEn ? map[key].en : map[key].nl) : key) : '';

  const usage = useMemo(() => computeUsage({
    product: answers.product,
    cigsPerDay: answers.cigsPerDay,
    vapeMomentsPerDay: answers.vapeMomentsPerDay,
    puffsPerMoment: answers.puffsPerMoment,
    daysPerWeek: answers.daysPerWeek,
  }), [answers]);

  const spend = useMemo(() => computeSpend({ amount: answers.spendAmount, unit: answers.spendUnit }), [answers.spendAmount, answers.spendUnit]);

  const signals = answers.controlSignals ?? [];
  const triggers = (answers.reasons ?? []).map(r => label(r, TRIGGER_LABELS));

  const download = () => {
    const node = cardRef.current;
    if (!node) return;
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#080a0e"/><stop offset="1" stop-color="#131720"/>
          </linearGradient>
        </defs>
        <rect width="1080" height="1350" fill="url(#bg)"/>
        <text x="80" y="140" fill="#f97316" font-family="sans-serif" font-size="30" font-weight="bold" letter-spacing="8">GET REAL</text>
        <text x="80" y="185" fill="rgba(255,255,255,0.4)" font-family="sans-serif" font-size="22">${T.svgSub}</text>
        <line x1="80" y1="220" x2="1000" y2="220" stroke="rgba(249,115,22,0.35)" stroke-width="2"/>
        ${reportLines().map((line, i) => `
          <text x="80" y="${300 + i * 90}" fill="${line.bold ? '#ffffff' : 'rgba(255,255,255,0.6)'}" font-family="sans-serif" font-size="${line.bold ? 40 : 26}" font-weight="${line.bold ? 'bold' : 'normal'}">${escapeXml(line.text)}</text>
        `).join('')}
        <text x="80" y="1280" fill="rgba(255,255,255,0.3)" font-family="sans-serif" font-size="20">${T.motto}</text>
      </svg>`;

    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'get-real-reality-report.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  function reportLines() {
    const lines: { text: string; bold?: boolean }[] = [];
    const productLabel = label(answers.product, PRODUCT_LABELS);
    if (answers.product) lines.push({ text: T.svgHabit(productLabel), bold: true });
    if (usage.cigs.year) lines.push({ text: T.svgPerYear(formatNumber(usage.cigs.year)) });
    if (usage.vape.year) lines.push({ text: T.svgVapePerYear(formatNumber(usage.vape.year)) });
    if (spend.perYear) lines.push({ text: `${formatEuro(spend.perYear)} per jaar (schatting)` });
    if (triggers.length) lines.push({ text: T.svgTriggers(triggers.slice(0, 3).join(', ')) });
    lines.push({ text: T.svgSignals(signals.length) });
    lines.push({ text: isEn ? LESSONS[0].en : LESSONS[0].nl });
    return lines;
  }

  function escapeXml(s: string) {
    return s.replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c] ?? c));
  }

  const nextStep = () => {
    if (answers.comebackPath === 'stop') return T.stepStop;
    if (answers.comebackPath === 'less') return T.stepLess;
    if (answers.comebackPath === 'understand') return T.stepUnderstand;
    return T.stepNone;
  };

  return (
    <div className="space-y-6">
      <GetRealCard>
        <SectionLabel>My Reality Report</SectionLabel>

        {/* The card */}
        <div ref={cardRef} className="rounded-2xl border border-ember-500/25 bg-gradient-to-b from-charcoal-900 to-charcoal-800 p-6 sm:p-8 shadow-[0_0_60px_rgba(249,115,22,0.08)]">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <p className="font-heading font-bold text-2xl text-ember-500 tracking-wide">GET REAL</p>
              <p className="text-[10px] uppercase tracking-[0.25em] text-white/35 mt-1">My Reality Report</p>
            </div>
            <p className="text-[10px] text-white/30 text-right leading-tight">Project HELP<br/>{new Date().toLocaleDateString('nl-NL')}</p>
          </div>

          <div className="space-y-5">
            <ReportRow label={T.habit}>
              {answers.product ? label(answers.product, PRODUCT_LABELS) : T.notFilled}
            </ReportRow>

            {(usage.cigs.year || usage.vape.year) && (
              <ReportRow label={T.yearlyUse}>
                {[usage.cigs.year && `${formatNumber(usage.cigs.year)} ${T.cigarettes}`, usage.vape.year && `${formatNumber(usage.vape.year)} ${T.vapeMoments}`].filter(Boolean).join(' · ')} {T.estimate}
              </ReportRow>
            )}

            {spend.perYear && (
              <ReportRow label={T.yearlyCost}>
                {formatEuro(spend.perYear)} {T.estimate}
              </ReportRow>
            )}

            <ReportRow label={T.triggers}>
              {triggers.length > 0 ? triggers.join(' · ') : T.triggersNone}
            </ReportRow>

            <ReportRow label={T.signals}>
              {signals.length > 0 ? T.of6(signals.length) : T.signalsNone}
            </ReportRow>

            <div className="pt-4 border-t border-white/10">
              <p className="text-[10px] uppercase tracking-wider text-white/30 font-semibold mb-2">{T.lessonsTitle}</p>
              <ul className="space-y-1.5">
                {LESSONS.map((lesson, i) => (
                  <li key={i} className="text-xs text-white/60 leading-relaxed flex gap-2">
                    <span className="text-ember-500/70 shrink-0">·</span>{isEn ? lesson.en : lesson.nl}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-wider text-white/30 font-semibold mb-2">{T.nextStepTitle}</p>
              <p className="text-sm text-white/80 font-medium">
                {nextStep()}
              </p>
            </div>
          </div>

          <p className="mt-7 pt-5 border-t border-white/10 text-[11px] text-white/30 text-center font-heading tracking-wide">
            {T.motto}
          </p>
        </div>

        {/* Actions */}
        <div className="mt-5 flex flex-wrap gap-2.5">
          <button
            onClick={download}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-ember-500/10 border border-ember-500/30 text-ember-400 text-sm font-semibold hover:bg-ember-500/20 transition-colors"
          >
            <Download className="w-4 h-4" />
            {T.download}
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 text-white/70 text-sm font-medium hover:text-white transition-colors"
          >
            <Printer className="w-4 h-4" />
            Print / PDF
          </button>
          <a
            href="/getreal/nicotine"
            onClick={e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 text-white/70 text-sm font-medium hover:text-white transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            {T.redo}
          </a>
          <button
            onClick={() => { if (confirmReset) resetAll(); else setConfirmReset(true); }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-500/25 text-red-400/80 text-sm font-medium hover:bg-red-500/10 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            {confirmReset ? T.wipeConfirm : T.wipe}
          </button>
        </div>

        <p className="mt-4 text-xs text-white/30 leading-relaxed">
          {T.privacy}
        </p>
      </GetRealCard>

      <SupportStrip />
    </div>
  );
}

function ReportRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wider text-white/30 font-semibold mb-0.5">{label}</p>
      <p className="text-sm text-white/85 font-medium">{children}</p>
    </div>
  );
}
