import type { ProductUse } from './types';

// ── Reality Check questionnaire configuration ───────────────────────────────
// One question at a time; all questions skippable; conditional branches based
// on the chosen product. Purely configuration-driven so future modules can
// reuse the same engine.

export type QuestionKind = 'single' | 'multi' | 'number';

export interface QuestionOption {
  value: string;
  label: string;
}

export interface QuestionDef {
  id: string;
  kind: QuestionKind;
  prompt: string;
  help?: string;
  optional?: boolean;
  skipLabel?: string;
  options?: QuestionOption[];
  multiLimit?: number;
  numberFields?: {
    key: 'cigsPerDay' | 'vapeMomentsPerDay' | 'puffsPerMoment' | 'daysPerWeek' | 'nicMg' | 'spendAmount';
    label: string;
    hint?: string;
    suffix?: string;
    prefix?: string;
    max?: number;
  }[];
  unitChoice?: { label: string; options: { value: 'day' | 'week' | 'month'; label: string }[] };
  appliesTo?: ProductUse[]; // omit = applies to everyone
  placeholder?: string;
}

const ALL: ProductUse[] | undefined = undefined;

const PRODUCTS: QuestionOption[] = [
  { value: 'cigarettes', label: 'Sigaretten' },
  { value: 'vape', label: 'Vape' },
  { value: 'both', label: 'Allebei' },
  { value: 'quit', label: 'Ik ben gestopt' },
  { value: 'none', label: 'Ik gebruik geen van beide' },
  { value: 'curious', label: 'Ik ben gewoon nieuwsgierig' },
];

const FREQUENCY: QuestionDef = {
  id: 'frequency',
  kind: 'number',
  prompt: 'Hoe vaak gebruik je het?',
  help: 'Eén vape-moment betekent: één keer de vape pakken en een aantal trekjes nemen. Schat is prima — je kunt dit later altijd aanpassen.',
  optional: true,
  numberFields: [
    { key: 'cigsPerDay', label: 'Sigaretten per dag', suffix: 'stuks', max: 100 },
    { key: 'vapeMomentsPerDay', label: 'Vape-momenten per dag', suffix: 'x', max: 100 },
    { key: 'puffsPerMoment', label: 'Trekjes per vape-moment', suffix: 'trekjes', max: 500 },
    { key: 'daysPerWeek', label: 'Dagen per week dat je gebruikt', suffix: 'dagen', max: 7 },
  ],
};

const DURATION: QuestionDef = {
  id: 'duration',
  kind: 'single',
  prompt: 'Hoelang doe je dit al?',
  options: [
    { value: 'lt1m', label: 'Minder dan een maand' },
    { value: '1-6m', label: '1–6 maanden' },
    { value: '6-12m', label: '6–12 maanden' },
    { value: '1-2j', label: '1–2 jaar' },
    { value: '2-5j', label: '2–5 jaar' },
    { value: 'gt5j', label: 'Langer dan 5 jaar' },
  ],
};

const NICOTINE: QuestionDef = {
  id: 'nicotine',
  kind: 'single',
  prompt: 'Zit er nicotine in jouw vape?',
  optional: true,
  options: [
    { value: 'yes', label: 'Ja' },
    { value: 'no', label: 'Nee' },
    { value: 'unknown', label: 'Weet ik niet' },
  ],
  numberFields: [{ key: 'nicMg', label: 'Nicotine per ml (optioneel)', suffix: 'mg/ml', max: 100 }],
};

const FIRST_USE: QuestionDef = {
  id: 'firstUse',
  kind: 'single',
  prompt: 'Wanneer gebruik je het voor het eerst na het wakker worden?',
  options: [
    { value: '5min', label: 'Binnen 5 minuten' },
    { value: '30min', label: 'Binnen 30 minuten' },
    { value: '1uur', label: 'Binnen een uur' },
    { value: 'na1uur', label: 'Na een uur' },
    { value: 'verschilt', label: 'Verschilt per dag' },
    { value: 'niet-dagelijks', label: 'Niet iedere dag' },
  ],
};

const REASONS: QuestionDef = {
  id: 'reasons',
  kind: 'multi',
  prompt: 'Waarom gebruik je het?',
  help: 'Meerdere antwoorden kunnen.',
  optional: true,
  options: [
    { value: 'stress', label: 'Het maakt mij rustig / ik heb stress' },
    { value: 'lonely', label: 'Ik voel mij alleen' },
    { value: 'bored', label: 'Ik verveel mij' },
    { value: 'friends', label: 'Mijn vrienden doen het' },
    { value: 'insecure', label: 'Ik voel mij onzeker' },
    { value: 'taste', label: 'Ik vind het lekker' },
    { value: 'habit', label: 'Het is een gewoonte geworden' },
    { value: 'hard-to-quit', label: 'Ik heb moeite om ermee te stoppen' },
    { value: 'other', label: 'Anders' },
  ],
};

const WITHDRAWAL: QuestionDef = {
  id: 'withdrawal',
  kind: 'multi',
  prompt: 'Wat merk je als je een tijdje niet gebruikt?',
  optional: true,
  options: [
    { value: 'restless', label: 'Onrust' },
    { value: 'irritable', label: 'Irritatie' },
    { value: 'focus', label: 'Moeite met concentreren' },
    { value: 'headache', label: 'Hoofdpijn' },
    { value: 'craving', label: 'Sterke behoefte om te gebruiken' },
    { value: 'low', label: 'Somberheid' },
    { value: 'nothing', label: 'Niets bijzonders' },
    { value: 'unknown', label: 'Weet ik niet' },
  ],
};

const SEVEN_DAYS: QuestionDef = {
  id: 'sevenDays',
  kind: 'single',
  prompt: 'Denk je dat je zeven dagen zonder zou kunnen?',
  optional: true,
  options: [
    { value: 'easy', label: 'Ja, gemakkelijk' },
    { value: 'probably', label: 'Waarschijnlijk wel' },
    { value: 'unknown', label: 'Ik weet het niet' },
    { value: 'hard', label: 'Dat zou moeilijk zijn' },
    { value: 'probably-not', label: 'Waarschijnlijk niet' },
  ],
};

const SPEND: QuestionDef = {
  id: 'spend',
  kind: 'number',
  prompt: 'Wat geef je eraan uit?',
  help: 'Schatting is prima. Dit gebruiken we alleen in jouw eigen rapport — het wordt nergens opgeslagen.',
  optional: true,
  numberFields: [{ key: 'spendAmount', label: 'Bedrag', prefix: '€ ', max: 1000 }],
  unitChoice: {
    label: 'Per',
    options: [
      { value: 'day', label: 'dag' },
      { value: 'week', label: 'week' },
      { value: 'month', label: 'maand' },
    ],
  },
};

// Question flow. Questions carry `appliesTo` so the engine can filter them
// based on the chosen product (and skip them for non-users).
export const QUESTIONS: QuestionDef[] = [
  {
    id: 'age',
    kind: 'single',
    prompt: 'Hoe oud ben je?',
    optional: true,
    options: [
      { value: 'lt14', label: 'Jonger dan 14' },
      { value: '14-17', label: '14–17 jaar' },
      { value: '18-21', label: '18–21 jaar' },
      { value: '22-27', label: '22–27 jaar' },
      { value: '28plus', label: '28 jaar of ouder' },
      { value: 'na', label: 'Zeg ik liever niet' },
    ],
  },
  { id: 'product', kind: 'single', prompt: 'Wat gebruik je?', options: PRODUCTS },
  {
    ...FREQUENCY,
    appliesTo: ['cigarettes', 'vape', 'both'],
  },
  { ...DURATION, appliesTo: ['cigarettes', 'vape', 'both', 'quit'] },
  { ...NICOTINE, appliesTo: ['vape', 'both'] },
  { ...FIRST_USE, appliesTo: ['cigarettes', 'vape', 'both'] },
  { ...REASONS, appliesTo: ['cigarettes', 'vape', 'both', 'quit'] },
  { ...WITHDRAWAL, appliesTo: ['cigarettes', 'vape', 'both', 'quit'] },
  { ...SEVEN_DAYS, appliesTo: ['cigarettes', 'vape', 'both', 'quit'] },
  { ...SPEND, appliesTo: ['cigarettes', 'vape', 'both'] },
];

export const NON_USER_PATH: ProductUse[] = ['none', 'curious'];
