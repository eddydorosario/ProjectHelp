'use client';

import { useMemo, useState } from 'react';
import { useGetRealSession } from '@/lib/getreal/session';
import { computeUsage, computeSpend, formatNumber, formatEuro, type UsageResult } from '@/lib/getreal/calculations';
import { useLocale } from '@/lib/i18n/context';
import AnimatedNumber from './AnimatedNumber';
import { SectionLabel, GetRealCard } from './shared';
import type { ProductUse } from '@/lib/getreal/types';

// Impact Calculator — deterministic math on the user's own input.
// All projections labelled as estimates based on unchanged habits.

interface Scenario {
  id: string;
  labelNl: string;
  labelEn: string;
  factor: number; // 1 = current, 0.75, 0.5, 0.25, 0 = stop
}

const SCENARIOS: Scenario[] = [
  { id: 'current', labelNl: 'Huidig gebruik', labelEn: 'Current use', factor: 1 },
  { id: 'minus25', labelNl: '25% minder', labelEn: '25% less', factor: 0.75 },
  { id: 'minus50', labelNl: '50% minder', labelEn: '50% less', factor: 0.5 },
  { id: 'minus75', labelNl: '75% minder', labelEn: '75% less', factor: 0.25 },
  { id: 'stop', labelNl: 'Helemaal stoppen', labelEn: 'Quit completely', factor: 0 },
];

const DREAMS = [
  { id: 'sport', labelNl: 'Sportabonnement', labelEn: 'Gym membership', hintNl: '± € 30 per maand', hintEn: '± € 30 per month' },
  { id: 'rijbewijs', labelNl: 'Rijbewijs', labelEn: "Driver's licence", hintNl: '± € 2.500 totaal', hintEn: '± € 2,500 total' },
  { id: 'telefoon', labelNl: 'Nieuwe telefoon', labelEn: 'New phone', hintNl: '± € 900', hintEn: '± € 900' },
  { id: 'vakantie', labelNl: 'Vakantie', labelEn: 'Holiday', hintNl: '± € 700', hintEn: '± € 700' },
  { id: 'kleding', labelNl: 'Kleding', labelEn: 'Clothes', hintNl: '± € 150', hintEn: '± € 150' },
  { id: 'hobby', labelNl: 'Hobby / materiaal', labelEn: 'Hobby / gear', hintNl: '± € 250', hintEn: '± € 250' },
];

export default function ImpactCalculator() {
  const { answers } = useGetRealSession();
  const [sliderFactor, setSliderFactor] = useState(1);
  const [dream, setDream] = useState<string | null>(null);
  const { locale } = useLocale();
  const isEn = locale === 'en';

  const T = isEn
    ? {
        nonUserTitle: "You don't use — good to know.",
        nonUserText: 'The calculator is meant for people who smoke or vape. For you, the rest of this module is mainly interesting to know the facts: what nicotine does, how the circle works and why "now and then" can also be a road to dependence.',
        noUsageTitle: 'No usage filled in yet',
        noUsageText: 'Fill in the Reality Check how often you use, then we compute the year and the five years for you. Not now? Also fine — go straight to the facts below.',
        head: 'What does this mean in a year?',
        sub: 'Based on your answers. These are estimates with unchanged use — not a medical prediction.',
        cigsYear: 'Cigarettes per year',
        vapeYear: 'Vape moments per year',
        puffsYear: 'Puffs per year',
        perWeek: 'Per week',
        perMonth: 'Per month',
        fiveYears: 'In 5 years',
        addUp: 'It may seem little on one day. But look what happens when you add it all up.',
        sliderTitle: 'What if you use less?',
        sliderAria: 'Adjust use',
        scaledPerDay: 'Per day',
        scaledPerWeek: 'Per week',
        scaledPerYear: 'Per year',
        scaledFiveYears: 'In 5 years',
        zeroNote: 'At 0% you use nothing at all. That is the biggest change — and also the hardest. Maybe an intermediate step is a better start.',
        scenariosTitle: "Compare the scenario's",
        perYear: '/ year',
        fillSpend: 'Fill in your spending in the Reality Check to also see the money estimates here.',
        dreamsTitle: 'What could you do with that money?',
        dreamsSub: (fiveYears: string) => `If you keep ${fiveYears} over five years at this usage:`,
        affordable: (months: number) => `Affordable in ± ${months} months of saved money`,
        dreamsNote: 'This is a calculation example based on your filled-in spending — an estimate, not a promise. But it shows that small amounts per day become big on a yearly basis.',
      }
    : {
        nonUserTitle: 'Jij gebruikt niet — goed om te weten.',
        nonUserText: 'De rekenmodule is bedoeld voor mensen die roken of vapen. Voor jou is de rest van deze module vooral interessant om de feiten te kennen: wat nicotine doet, hoe de cirkel werkt en waarom \u201caf en toe\u201d ook een weg naar afhankelijkheid kan zijn.',
        noUsageTitle: 'Nog geen gebruik ingevuld',
        noUsageText: 'Vul in de Reality Check in hoe vaak je gebruikt, dan rekenen we het jaar en de vijf jaar voor je uit. Geen zin? Ook goed — ga direct verder naar de feiten hieronder.',
        head: 'Wat betekent dit op een jaar?',
        sub: 'Gebaseerd op jouw antwoorden. Dit zijn schattingen bij onveranderd gebruik — geen medische voorspelling.',
        cigsYear: 'Sigaretten per jaar',
        vapeYear: 'Vape-momenten per jaar',
        puffsYear: 'Trekjes per jaar',
        perWeek: 'Per week',
        perMonth: 'Per maand',
        fiveYears: 'In 5 jaar',
        addUp: 'Het lijkt misschien weinig op één dag. Maar kijk wat er gebeurt wanneer je het bij elkaar optelt.',
        sliderTitle: 'Wat als je minder gebruikt?',
        sliderAria: 'Gebruik aanpassen',
        scaledPerDay: 'Per dag',
        scaledPerWeek: 'Per week',
        scaledPerYear: 'Per jaar',
        scaledFiveYears: 'In 5 jaar',
        zeroNote: 'Bij 0% gebruik je niets meer. Dat is de grootste verandering — en ook de lastigste. Misschien is een tussenstap een betere start.',
        scenariosTitle: "Vergelijk de scenario's",
        perYear: '/ jaar',
        fillSpend: 'Vul bij de Reality Check je uitgaven in om ook de geld-schattingen hier te zien.',
        dreamsTitle: 'Wat zou je met dat geld kunnen doen?',
        dreamsSub: (fiveYears: string) => `Als je ${fiveYears} in vijf jaar overhoudt bij dit verbruik:`,
        affordable: (months: number) => `Betaalbaar in ± ${months} maanden gespaard geld`,
        dreamsNote: 'Dit is een rekenvoorbeeld op basis van jouw ingevulde uitgaven — schatting, geen belofte. Maar het laat zien dat kleine bedragen per dag op jaarbasis groot worden.',
      };

  const base = useMemo(() => computeUsage({
    product: answers.product,
    cigsPerDay: answers.cigsPerDay,
    vapeMomentsPerDay: answers.vapeMomentsPerDay,
    puffsPerMoment: answers.puffsPerMoment,
    daysPerWeek: answers.daysPerWeek,
  }), [answers.product, answers.cigsPerDay, answers.vapeMomentsPerDay, answers.puffsPerMoment, answers.daysPerWeek]);

  const spend = useMemo(() => computeSpend({ amount: answers.spendAmount, unit: answers.spendUnit }), [answers.spendAmount, answers.spendUnit]);

  const hasUsage = base.cigs.day || base.vape.day;
  const isNonUser = answers.product === 'none' || answers.product === 'curious';

  if (isNonUser) {
    return (
      <GetRealCard>
        <SectionLabel>Impact Calculator</SectionLabel>
        <p className="font-heading font-semibold text-xl text-white mb-2">{T.nonUserTitle}</p>
        <p className="text-white/50 text-sm leading-relaxed">
          {T.nonUserText}
        </p>
      </GetRealCard>
    );
  }

  if (!hasUsage) {
    return (
      <GetRealCard>
        <SectionLabel>Impact Calculator</SectionLabel>
        <p className="font-heading font-semibold text-xl text-white mb-2">{T.noUsageTitle}</p>
        <p className="text-white/50 text-sm leading-relaxed">
          {T.noUsageText}
        </p>
      </GetRealCard>
    );
  }

  const scaled: UsageResult = {
    ...base,
    cigs: scaleUsage(base.cigs, sliderFactor),
    vape: scaleUsage(base.vape, sliderFactor),
    puffs: base.puffs ? { ...base.puffs, day: base.puffs.day * sliderFactor } : null,
  };

  const scaledSpend = {
    perMonth: spend.perMonth != null ? spend.perMonth * sliderFactor : null,
    perYear: spend.perYear != null ? spend.perYear * sliderFactor : null,
    fiveYears: spend.fiveYears != null ? spend.fiveYears * sliderFactor : null,
  };

  return (
    <div className="space-y-6">
      <GetRealCard>
        <SectionLabel>Impact Calculator</SectionLabel>
        <p className="font-heading font-semibold text-xl text-white mb-1.5">{T.head}</p>
        <p className="text-white/45 text-sm mb-6">{T.sub}</p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {base.usesCigs && (
            <UsageStat label={T.cigsYear} value={base.cigs.year} />
          )}
          {base.usesVape && (
            <UsageStat label={T.vapeYear} value={base.vape.year} />
          )}
          {base.puffs && (
            <UsageStat label={T.puffsYear} value={base.puffs.year} />
          )}
        </div>

        <div className="mt-5 pt-5 border-t border-white/8 grid grid-cols-3 gap-4 text-center">
          <MiniStat label={T.perWeek} value={formatNumber(base.cigs.week)} sub={base.usesVape ? formatNumber(base.vape.week) : null} />
          <MiniStat label={T.perMonth} value={formatNumber(base.cigs.month)} sub={base.usesVape ? formatNumber(base.vape.month) : null} />
          <MiniStat label={T.fiveYears} value={formatNumber(base.cigs.fiveYears)} sub={base.usesVape ? formatNumber(base.vape.fiveYears) : null} />
        </div>

        <p className="mt-6 text-sm text-white/60 leading-relaxed border-l-2 border-ember-500/50 pl-4">
          {T.addUp}
        </p>
      </GetRealCard>

      {/* Slider experiment */}
      <GetRealCard>
        <div className="flex items-baseline justify-between gap-4 mb-5">
          <p className="font-heading font-semibold text-lg text-white">{T.sliderTitle}</p>
          <span className="text-ember-400 font-heading font-semibold text-lg">{Math.round(sliderFactor * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={Math.round(sliderFactor * 100)}
          onChange={e => setSliderFactor(Number(e.target.value) / 100)}
          className="w-full accent-ember-500"
          aria-label={T.sliderAria}
        />
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <ScaledStat label={T.scaledPerDay} value={formatNumber((scaled.cigs.day ?? 0) + (scaled.vape.day ?? 0) || null)} />
          <ScaledStat label={T.scaledPerWeek} value={formatNumber((scaled.cigs.week ?? 0) + (scaled.vape.week ?? 0) || null)} />
          <ScaledStat label={T.scaledPerYear} value={formatNumber((scaled.cigs.year ?? 0) + (scaled.vape.year ?? 0) || null)} />
          <ScaledStat label={T.scaledFiveYears} value={formatNumber((scaled.cigs.fiveYears ?? 0) + (scaled.vape.fiveYears ?? 0) || null)} />
        </div>
        {sliderFactor === 0 && (
          <p className="mt-5 text-sm text-ember-400 font-medium">{T.zeroNote}</p>
        )}
      </GetRealCard>

      {/* Scenarios + money */}
      <GetRealCard>
        <p className="font-heading font-semibold text-lg text-white mb-5">{T.scenariosTitle}</p>
        <div className="space-y-2.5">
          {SCENARIOS.map(s => {
            const perYearMoney = spend.perYear != null ? spend.perYear * s.factor : null;
            const perYearUsage = (base.cigs.year ?? 0) + (base.vape.year ?? 0);
            return (
              <div key={s.id} className="flex items-center justify-between gap-4 px-4 py-3 rounded-xl bg-white/[0.03] border border-white/8">
                <span className="text-sm font-medium text-white/75">{isEn ? s.labelEn : s.labelNl}</span>
                <span className="text-sm text-white/50 tabular-nums">
                  {formatNumber(perYearUsage * s.factor)} {T.perYear}
                  {perYearMoney != null && <span className="text-white/35"> · {formatEuro(perYearMoney)}</span>}
                </span>
              </div>
            );
          })}
        </div>

        {spend.perYear == null && (
          <p className="mt-4 text-xs text-white/35">
            {T.fillSpend}
          </p>
        )}
      </GetRealCard>

      {/* Saved money dreams */}
      {spend.perYear != null && spend.perYear > 0 && (
        <GetRealCard>
          <p className="font-heading font-semibold text-lg text-white mb-1.5">{T.dreamsTitle}</p>
          <p className="text-white/45 text-sm mb-5">
            {T.dreamsSub(formatEuro(scaledSpend.fiveYears))}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {DREAMS.map(d => {
              const price = d.id === 'sport' ? 30 : d.id === 'rijbewijs' ? 2500 : d.id === 'telefoon' ? 900 : d.id === 'vakantie' ? 700 : d.id === 'kleding' ? 150 : 250;
              const horizon = price / (scaledSpend.perMonth ?? 1);
              const afford = horizon <= 60; // reachable within 5 years
              return (
                <button
                  key={d.id}
                  onClick={() => setDream(d.id)}
                  className={`text-left px-4 py-3.5 rounded-xl border transition-all ${
                    dream === d.id
                      ? 'bg-ember-500/15 border-ember-500/50'
                      : 'bg-white/[0.03] border-white/10 hover:border-white/25'
                  }`}
                >
                  <p className={`text-sm font-semibold ${dream === d.id ? 'text-white' : 'text-white/75'}`}>{isEn ? d.labelEn : d.labelNl}</p>
                  <p className="text-[11px] text-white/35 mt-0.5">{isEn ? d.hintEn : d.hintNl}</p>
                  {afford && dream === d.id && (
                    <p className="text-xs text-ember-400 mt-2 font-medium">
                      {T.affordable(Math.max(1, Math.round(horizon)))}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
          {dream && (
            <p className="mt-4 text-sm text-white/60 leading-relaxed">
              {T.dreamsNote}
            </p>
          )}
        </GetRealCard>
      )}
    </div>
  );
}

function scaleUsage(u: UsageResult['cigs'], factor: number) {
  return {
    day: u.day != null ? u.day * factor : null,
    week: u.week != null ? u.week * factor : null,
    month: u.month != null ? u.month * factor : null,
    year: u.year != null ? u.year * factor : null,
    fiveYears: u.fiveYears != null ? u.fiveYears * factor : null,
  };
}

function UsageStat({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="px-4 py-4 rounded-xl bg-white/[0.03] border border-white/8 text-center">
      <AnimatedNumber value={value} className="block font-heading font-bold text-2xl sm:text-3xl text-ember-400 tabular-nums" />
      <span className="block text-[11px] text-white/40 mt-1 uppercase tracking-wide font-medium">{label}</span>
    </div>
  );
}

function MiniStat({ label, value, sub }: { label: string; value: string; sub: string | null }) {
  return (
    <div>
      <p className="font-heading font-semibold text-lg text-white/85 tabular-nums">{value}{sub && <span className="text-white/35 font-body text-xs ml-1">· {sub}</span>}</p>
      <p className="text-[11px] text-white/35 uppercase tracking-wide font-medium mt-0.5">{label}</p>
    </div>
  );
}

function ScaledStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-heading font-bold text-xl text-white tabular-nums">{value}</p>
      <p className="text-[11px] text-white/35 uppercase tracking-wide font-medium mt-0.5">{label}</p>
    </div>
  );
}
