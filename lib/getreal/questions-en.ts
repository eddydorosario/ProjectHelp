// English question definitions for GET REAL. Mirrors questions.ts structure.

import type { ProductUse } from './types';
import type { QuestionDef } from './questions';

export const PRODUCTS_EN = [
  { value: 'cigarettes', label: 'Cigarettes' },
  { value: 'vape', label: 'Vape' },
  { value: 'both', label: 'Both' },
  { value: 'quit', label: 'I have quit' },
  { value: 'none', label: 'I use neither' },
  { value: 'curious', label: 'I am just curious' },
];

const FREQUENCY_EN: QuestionDef = {
  id: 'frequency',
  kind: 'number',
  prompt: 'How often do you use it?',
  help: 'One vape moment means: picking up the vape once and taking a number of puffs. A rough guess is fine — you can always change this later.',
  optional: true,
  numberFields: [
    { key: 'cigsPerDay', label: 'Cigarettes per day', suffix: 'pieces', max: 100 },
    { key: 'vapeMomentsPerDay', label: 'Vape moments per day', suffix: 'x', max: 100 },
    { key: 'puffsPerMoment', label: 'Puffs per vape moment', suffix: 'puffs', max: 500 },
    { key: 'daysPerWeek', label: 'Days per week that you use', suffix: 'days', max: 7 },
  ],
};

const DURATION_EN: QuestionDef = {
  id: 'duration',
  kind: 'single',
  prompt: 'How long have you been doing this?',
  options: [
    { value: 'lt1m', label: 'Less than a month' },
    { value: '1-6m', label: '1–6 months' },
    { value: '6-12m', label: '6–12 months' },
    { value: '1-2j', label: '1–2 years' },
    { value: '2-5j', label: '2–5 years' },
    { value: 'gt5j', label: 'Longer than 5 years' },
  ],
};

const NICOTINE_EN: QuestionDef = {
  id: 'nicotine',
  kind: 'single',
  prompt: 'Does your vape contain nicotine?',
  optional: true,
  options: [
    { value: 'yes', label: 'Yes' },
    { value: 'no', label: 'No' },
    { value: 'unknown', label: 'I do not know' },
  ],
  numberFields: [{ key: 'nicMg', label: 'Nicotine per ml (optional)', suffix: 'mg/ml', max: 100 }],
};

const FIRST_USE_EN: QuestionDef = {
  id: 'firstUse',
  kind: 'single',
  prompt: 'When do you first use it after waking up?',
  options: [
    { value: '5min', label: 'Within 5 minutes' },
    { value: '30min', label: 'Within 30 minutes' },
    { value: '1uur', label: 'Within an hour' },
    { value: 'na1uur', label: 'After an hour' },
    { value: 'verschilt', label: 'Differs per day' },
    { value: 'niet-dagelijks', label: 'Not every day' },
  ],
};

const REASONS_EN: QuestionDef = {
  id: 'reasons',
  kind: 'multi',
  prompt: 'Why do you use it?',
  help: 'Multiple answers allowed.',
  optional: true,
  options: [
    { value: 'stress', label: 'It calms me / I am stressed' },
    { value: 'lonely', label: 'I feel lonely' },
    { value: 'bored', label: 'I am bored' },
    { value: 'friends', label: 'My friends do it' },
    { value: 'insecure', label: 'I feel insecure' },
    { value: 'taste', label: 'I like the taste' },
    { value: 'habit', label: 'It has become a habit' },
    { value: 'hard-to-quit', label: 'I find it hard to quit' },
    { value: 'other', label: 'Other' },
  ],
};

const WITHDRAWAL_EN: QuestionDef = {
  id: 'withdrawal',
  kind: 'multi',
  prompt: 'What do you notice when you have not used for a while?',
  optional: true,
  options: [
    { value: 'restless', label: 'Restlessness' },
    { value: 'irritable', label: 'Irritability' },
    { value: 'focus', label: 'Trouble concentrating' },
    { value: 'headache', label: 'Headache' },
    { value: 'craving', label: 'Strong urge to use' },
    { value: 'low', label: 'Feeling down' },
    { value: 'nothing', label: 'Nothing special' },
    { value: 'unknown', label: 'I do not know' },
  ],
};

const SEVEN_DAYS_EN: QuestionDef = {
  id: 'sevenDays',
  kind: 'single',
  prompt: 'Do you think you could go without it for seven days?',
  optional: true,
  options: [
    { value: 'easy', label: 'Yes, easily' },
    { value: 'probably', label: 'Probably' },
    { value: 'unknown', label: 'I do not know' },
    { value: 'hard', label: 'That would be hard' },
    { value: 'probably-not', label: 'Probably not' },
  ],
};

const SPEND_EN: QuestionDef = {
  id: 'spend',
  kind: 'number',
  prompt: 'How much do you spend on it?',
  help: 'A guess is fine. We only use this in your own report — it is never stored anywhere.',
  optional: true,
  numberFields: [{ key: 'spendAmount', label: 'Amount', prefix: '€ ', max: 1000 }],
  unitChoice: {
    label: 'Per',
    options: [
      { value: 'day', label: 'day' },
      { value: 'week', label: 'week' },
      { value: 'month', label: 'month' },
    ],
  },
};

export const QUESTIONS_EN: QuestionDef[] = [
  {
    id: 'age',
    kind: 'single',
    prompt: 'How old are you?',
    optional: true,
    options: [
      { value: 'lt14', label: 'Younger than 14' },
      { value: '14-17', label: '14–17 years' },
      { value: '18-21', label: '18–21 years' },
      { value: '22-27', label: '22–27 years' },
      { value: '28plus', label: '28 years or older' },
      { value: 'na', label: 'I prefer not to say' },
    ],
  },
  { id: 'product', kind: 'single', prompt: 'What do you use?', options: PRODUCTS_EN },
  { ...FREQUENCY_EN, appliesTo: ['cigarettes', 'vape', 'both'] },
  { ...DURATION_EN, appliesTo: ['cigarettes', 'vape', 'both', 'quit'] },
  { ...NICOTINE_EN, appliesTo: ['vape', 'both'] },
  { ...FIRST_USE_EN, appliesTo: ['cigarettes', 'vape', 'both'] },
  { ...REASONS_EN, appliesTo: ['cigarettes', 'vape', 'both', 'quit'] },
  { ...WITHDRAWAL_EN, appliesTo: ['cigarettes', 'vape', 'both', 'quit'] },
  { ...SEVEN_DAYS_EN, appliesTo: ['cigarettes', 'vape', 'both', 'quit'] },
  { ...SPEND_EN, appliesTo: ['cigarettes', 'vape', 'both'] },
];
