'use client';

import { useLocale } from '@/lib/i18n/context';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config';
import * as nl from './content';
import * as en from './content-en';
import { QUESTIONS } from './questions';
import { QUESTIONS_EN } from './questions-en';
import { GET_REAL_MODULES } from './modules';
import { GET_REAL_MODULES_EN } from './modules-en';

// Locale-aware content selector for GET REAL. Dutch is the source of truth;
// English mirrors it 1:1. Falls back to Dutch for any other locale.

const nlContent = { ...nl, QUESTIONS, GET_REAL_MODULES, locale: DEFAULT_LOCALE };
const enContent = { ...en, QUESTIONS: QUESTIONS_EN as unknown as typeof QUESTIONS, GET_REAL_MODULES: GET_REAL_MODULES_EN as unknown as typeof GET_REAL_MODULES, locale: 'en' };

export function useGetRealContent() {
  const { locale } = useLocale();
  return locale === 'en' ? enContent : nlContent;
}
