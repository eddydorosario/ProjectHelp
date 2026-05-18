import type { Locale } from './config';
import { DEFAULT_LOCALE } from './config';

/**
 * Pick the localised value from a DB row that has _nl / _en / _pt column variants.
 * Falls back to the Dutch value, then to the bare column name (legacy), then to ''.
 *
 * Usage:
 *   localeField(row, 'title', locale)
 *   // returns row.title_en for English, row.title_nl or row.title for Dutch
 */
export function localeField<T extends Record<string, unknown>>(
  row: T | null | undefined,
  field: string,
  locale: Locale,
  fallback = ''
): string {
  if (!row) return fallback;

  // Try locale-specific column first
  const localeKey = `${field}_${locale}` as keyof T;
  const localeVal = row[localeKey];
  if (typeof localeVal === 'string' && localeVal.trim()) return localeVal;

  // Fall back to default locale column
  if (locale !== DEFAULT_LOCALE) {
    const defaultKey = `${field}_${DEFAULT_LOCALE}` as keyof T;
    const defaultVal = row[defaultKey];
    if (typeof defaultVal === 'string' && defaultVal.trim()) return defaultVal;
  }

  // Fall back to bare column name (for legacy rows without locale suffix)
  const bareVal = row[field as keyof T];
  if (typeof bareVal === 'string' && bareVal.trim()) return bareVal;

  return fallback;
}

/**
 * Build the select string for a field with all locale variants.
 * e.g. localeSelectFields('title') → 'title,title_nl,title_en,title_pt'
 */
export function localeSelectFields(...fields: string[]): string {
  const locales: Locale[] = ['nl', 'en', 'pt'];
  return fields
    .flatMap(f => [f, ...locales.map(l => `${f}_${l}`)])
    .join(',');
}
