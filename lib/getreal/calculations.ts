import type { ProductUse } from './types';

// ── Deterministic usage math ────────────────────────────────────────────────
// All formulas here are simple, transparent and testable. No invented health
// percentages, no conversions between product types, no medical predictions.

const DAYS_PER_WEEK = 7;
const WEEKS_PER_MONTH = 4.348; // 365 / 84 ≈ average
const WEEKS_PER_YEAR = 52.18; // 365 / 7

export interface UsageInput {
  product?: ProductUse;
  cigsPerDay?: number | null;
  vapeMomentsPerDay?: number | null;
  puffsPerMoment?: number | null;
  daysPerWeek?: number | null; // defaults to 7 when usage is daily
}

export function computeUsage(input: UsageInput) {
  const usesCigs = input.product === 'cigarettes' || input.product === 'both';
  const usesVape = input.product === 'vape' || input.product === 'both';

  const days = clampPos(input.daysPerWeek) ?? 7;
  const weekFactor = days / DAYS_PER_WEEK; // 0..1

  const cigsDay = usesCigs ? (clampPos(input.cigsPerDay) ?? 0) : 0;
  const vapeDay = usesVape ? (clampPos(input.vapeMomentsPerDay) ?? 0) : 0;
  const puffsPerMoment = clampPos(input.puffsPerMoment);

  const cigsPerWeek = cigsDay * weekFactor * DAYS_PER_WEEK;
  const vapePerWeek = vapeDay * weekFactor * DAYS_PER_WEEK;

  const cigsPerMonth = cigsPerWeek * WEEKS_PER_MONTH;
  const cigsPerYear = cigsPerWeek * WEEKS_PER_YEAR;
  const vapePerMonth = vapePerWeek * WEEKS_PER_MONTH;
  const vapePerYear = vapePerWeek * WEEKS_PER_YEAR;

  const puffsDay = puffsPerMoment ? vapeDay * puffsPerMoment * weekFactor : null;

  return {
    usesCigs,
    usesVape,
    cigs: { day: cigsDay || null, week: cigsPerWeek || null, month: cigsPerMonth || null, year: cigsPerYear || null, fiveYears: cigsPerYear ? cigsPerYear * 5 : null },
    vape: { day: vapeDay || null, week: vapePerWeek || null, month: vapePerMonth || null, year: vapePerYear || null, fiveYears: vapePerYear ? vapePerYear * 5 : null },
    puffs: puffsDay ? { day: puffsDay, year: puffsDay * WEEKS_PER_YEAR * DAYS_PER_WEEK, fiveYears: puffsDay * WEEKS_PER_YEAR * DAYS_PER_WEEK * 5 } : null,
  };
}

export type UsageResult = ReturnType<typeof computeUsage>;

// ── Money ───────────────────────────────────────────────────────────────────

export interface SpendInput {
  amount?: number | null;
  unit?: 'day' | 'week' | 'month';
}

export function computeSpend(input: SpendInput) {
  const amount = clampPos(input.amount);
  if (!amount) return { perMonth: null, perYear: null, fiveYears: null };
  const perMonth = input.unit === 'day' ? amount * 30.4 : input.unit === 'week' ? amount * WEEKS_PER_MONTH : amount;
  return {
    perMonth,
    perYear: perMonth * 12,
    fiveYears: perMonth * 12 * 5,
  };
}

export type SpendResult = ReturnType<typeof computeSpend>;

export function formatNumber(n: number | null | undefined, opts?: { decimals?: boolean }): string {
  if (n == null || !isFinite(n)) return '—';
  return new Intl.NumberFormat('nl-NL', {
    maximumFractionDigits: opts?.decimals ? 1 : 0,
  }).format(n);
}

export function formatEuro(n: number | null | undefined): string {
  if (n == null || !isFinite(n)) return '—';
  return new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR', maximumFractionDigits: n < 100 ? 2 : 0 }).format(n);
}

function clampPos(v: number | null | undefined): number | null {
  if (v == null || !isFinite(v) || v <= 0) return null;
  return v;
}
