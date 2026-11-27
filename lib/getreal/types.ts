// GET REAL — shared types for the prevention platform.
// All state is client-side only (session/localStorage, consent-based).

export type GetRealModuleId = 'nicotine';

export type GetRealModuleStatus = 'available' | 'soon';

export interface GetRealModule {
  id: GetRealModuleId | string;
  index: string;
  title: string;
  tagline: string;
  description: string;
  status: GetRealModuleStatus;
  href?: string;
}

export type ProductUse = 'cigarettes' | 'vape' | 'both' | 'quit' | 'none' | 'curious';

export type SpendUnit = 'day' | 'week' | 'month';

export interface RealityAnswers {
  age?: string;
  product?: ProductUse;
  cigsPerDay?: number | null;
  vapeMomentsPerDay?: number | null;
  puffsPerMoment?: number | null;
  daysPerWeek?: number | null;
  duration?: string;
  hasNicotine?: 'yes' | 'no' | 'unknown';
  nicMg?: number | null;
  firstUse?: string;
  reasons?: string[];
  withdrawal?: string[];
  sevenDays?: string;
  spendAmount?: number | null;
  spendUnit?: SpendUnit;
  controlSignals?: string[];
  mythsSeen?: string[];
  comebackPath?: 'less' | 'stop' | 'understand';
  challengeStartedAt?: string | null;
  challengeDays?: number[];
  savedAt?: string;
}

export interface UsageNumbers {
  usesLabel: string;
  perDay: number | null;
  perWeek: number | null;
  perMonth: number | null;
  perYear: number | null;
  fiveYears: number | null;
  puffsPerDay: number | null;
  puffsPerYear: number | null;
  unitLabel: string;
  unitLabelPlural: string;
}

export interface CostEstimate {
  perMonth: number | null;
  perYear: number | null;
  fiveYears: number | null;
}

export interface SourceRef {
  name: string;
  url: string;
  note?: string;
}

export interface MythQuestion {
  id: string;
  statement: string;
  answer: boolean;
  explanation: string;
  sources: SourceRef[];
}

export interface BrainArea {
  id: string;
  label: string;
  x: number;
  y: number;
  title: string;
  text: string;
  sources: SourceRef[];
}

export interface BodyArea {
  id: string;
  label: string;
  title: string;
  text: string;
  byProduct: Partial<Record<'cigarettes' | 'vape' | 'nicotinefree' | 'both', string>>;
  sources: SourceRef[];
}

export interface LoopStage {
  id: string;
  label: string;
  short: string;
}

export interface TimelinePoint {
  label: string;
  text: string;
}

export interface CopingStrategy {
  trigger: string;
  title: string;
  items: string[];
}

export interface ComebackPhase {
  label: string;
  text: string;
}
