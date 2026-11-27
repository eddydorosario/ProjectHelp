'use client';

import { useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Download, Printer, RotateCcw, Trash2 } from 'lucide-react';
import { useGetRealSession } from '@/lib/getreal/session';
import { computeUsage, computeSpend, formatNumber, formatEuro } from '@/lib/getreal/calculations';
import { SectionLabel, GetRealCard, SupportStrip } from './shared';

// My Reality Report — personalised, shareable summary card.
// The shareable/downloadable card never includes age or sensitive answers.

const PRODUCT_LABELS: Record<string, string> = {
  cigarettes: 'Sigaretten',
  vape: 'Vape',
  both: 'Sigaretten + vape',
  quit: 'Gestopt',
  none: 'Gebruikt niet',
  curious: 'Nieuwsgierig',
};

const TRIGGER_LABELS: Record<string, string> = {
  stress: 'Rust / stress', lonely: 'Eenzaamheid', bored: 'Verveling',
  friends: 'Groepsdruk', insecure: 'Onzekerheid', taste: 'Smaak',
  habit: 'Gewoonte', 'hard-to-quit': 'Moeite met stoppen', other: 'Anders',
};

const LESSONS = [
  'De nicotine-cirkel verklaart waarom stoppen lastig voelt — het is geen kwestie van wilskracht.',
  'Roken en vapen zijn niet hetzelfde: roken is over het algemeen schadelijker, vapen is niet onschadelijk.',
  'Nicotine lost stress niet blijvend op; het dempt tijdelijk en kan onrust juist versterken.',
  'Afhankelijkheid kan ontstaan zonder dagelijks gebruik.',
];

export default function RealityReport() {
  const { answers, resetAll } = useGetRealSession();
  const [confirmReset, setConfirmReset] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const usage = useMemo(() => computeUsage({
    product: answers.product,
    cigsPerDay: answers.cigsPerDay,
    vapeMomentsPerDay: answers.vapeMomentsPerDay,
    puffsPerMoment: answers.puffsPerMoment,
    daysPerWeek: answers.daysPerWeek,
  }), [answers]);

  const spend = useMemo(() => computeSpend({ amount: answers.spendAmount, unit: answers.spendUnit }), [answers.spendAmount, answers.spendUnit]);

  const signals = answers.controlSignals ?? [];
  const triggers = (answers.reasons ?? []).map(r => TRIGGER_LABELS[r] ?? r);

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
        <text x="80" y="185" fill="rgba(255,255,255,0.4)" font-family="sans-serif" font-size="22">MY REALITY REPORT · PROJECT HELP</text>
        <line x1="80" y1="220" x2="1000" y2="220" stroke="rgba(249,115,22,0.35)" stroke-width="2"/>
        ${reportLines().map((line, i) => `
          <text x="80" y="${300 + i * 90}" fill="${line.bold ? '#ffffff' : 'rgba(255,255,255,0.6)'}" font-family="sans-serif" font-size="${line.bold ? 40 : 26}" font-weight="${line.bold ? 'bold' : 'normal'}">${escapeXml(line.text)}</text>
        `).join('')}
        <text x="80" y="1280" fill="rgba(255,255,255,0.3)" font-family="sans-serif" font-size="20">Geen oordeel. Geen preek. Gewoon de feiten.</text>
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
    if (answers.product) lines.push({ text: `Jouw gewoonte: ${PRODUCT_LABELS[answers.product] ?? answers.product}`, bold: true });
    if (usage.cigs.year) lines.push({ text: `${formatNumber(usage.cigs.year)} sigaretten per jaar (schatting)` });
    if (usage.vape.year) lines.push({ text: `${formatNumber(usage.vape.year)} vape-momenten per jaar (schatting)` });
    if (spend.perYear) lines.push({ text: `${formatEuro(spend.perYear)} per jaar (schatting)` });
    if (triggers.length) lines.push({ text: `Triggers: ${triggers.slice(0, 3).join(', ')}` });
    lines.push({ text: `Signalen herkend: ${signals.length} van 6` });
    lines.push({ text: LESSONS[0] });
    return lines;
  }

  function escapeXml(s: string) {
    return s.replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c] ?? c));
  }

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
            <ReportRow label="Mijn huidige gewoonte">
              {answers.product ? PRODUCT_LABELS[answers.product] : 'Niet ingevuld'}
            </ReportRow>

            {(usage.cigs.year || usage.vape.year) && (
              <ReportRow label="Mijn geschatte jaarlijkse gebruik">
                {[usage.cigs.year && `${formatNumber(usage.cigs.year)} sigaretten`, usage.vape.year && `${formatNumber(usage.vape.year)} vape-momenten`].filter(Boolean).join(' · ')} (schatting)
              </ReportRow>
            )}

            {spend.perYear && (
              <ReportRow label="Mijn geschatte jaarlijkse kosten">
                {formatEuro(spend.perYear)} (schatting)
              </ReportRow>
            )}

            <ReportRow label="Mijn belangrijkste triggers">
              {triggers.length > 0 ? triggers.join(' · ') : 'Nog niet ingevuld'}
            </ReportRow>

            <ReportRow label="Signalen die ik herken">
              {signals.length > 0 ? `${signals.length} van de 6` : 'Nog niet ingevuld'}
            </ReportRow>

            <div className="pt-4 border-t border-white/10">
              <p className="text-[10px] uppercase tracking-wider text-white/30 font-semibold mb-2">Wat ik heb geleerd</p>
              <ul className="space-y-1.5">
                {LESSONS.map((lesson, i) => (
                  <li key={i} className="text-xs text-white/60 leading-relaxed flex gap-2">
                    <span className="text-ember-500/70 shrink-0">·</span>{lesson}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-wider text-white/30 font-semibold mb-2">Mijn persoonlijke volgende stap</p>
              <p className="text-sm text-white/80 font-medium">
                {answers.comebackPath === 'stop' && 'Ik ga stoppen — en weet dat de eerste dagen tijdelijk zijn.'}
                {answers.comebackPath === 'less' && 'Ik ga minder gebruiken en ontdek wat er verandert.'}
                {answers.comebackPath === 'understand' && 'Ik ga eerst mijn gewoontes beter begrijpen.'}
                {!answers.comebackPath && 'Ik ga bewuster kijken naar wanneer en waarom ik gebruik.'}
              </p>
            </div>
          </div>

          <p className="mt-7 pt-5 border-t border-white/10 text-[11px] text-white/30 text-center font-heading tracking-wide">
            Geen oordeel. Geen preek. Gewoon de feiten.
          </p>
        </div>

        {/* Actions */}
        <div className="mt-5 flex flex-wrap gap-2.5">
          <button
            onClick={download}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-ember-500/10 border border-ember-500/30 text-ember-400 text-sm font-semibold hover:bg-ember-500/20 transition-colors"
          >
            <Download className="w-4 h-4" />
            Download kaart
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
            Reality Check opnieuw
          </a>
          <button
            onClick={() => { if (confirmReset) resetAll(); else setConfirmReset(true); }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-500/25 text-red-400/80 text-sm font-medium hover:bg-red-500/10 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            {confirmReset ? 'Zeker weten? Wis alles' : 'Wis mijn antwoorden'}
          </button>
        </div>

        <p className="mt-4 text-xs text-white/30 leading-relaxed">
          Delen is vrijwillig. De downloadbare kaart bevat geen leeftijd of gevoelige antwoorden —
          alleen de samenvatting hierboven. Je antwoorden worden niet naar een server of analytics gestuurd.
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
