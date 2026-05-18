'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Locale } from '@/lib/i18n/config';
import { DEFAULT_LOCALE } from '@/lib/i18n/config';

export interface ContentBlock {
  section_key: string;
  // Base fields (Dutch / legacy)
  title: string;
  subtitle: string;
  content: string;
  button_text: string;
  button_link: string;
  button_2_text: string;
  button_2_link: string;
  image_url: string;
  visible: boolean;
  // English translations
  title_en?: string;
  subtitle_en?: string;
  content_en?: string;
  button_text_en?: string;
  button_2_text_en?: string;
  // Portuguese translations
  title_pt?: string;
  subtitle_pt?: string;
  content_pt?: string;
  button_text_pt?: string;
  button_2_text_pt?: string;
}

export type ContentMap = Record<string, ContentBlock>;

const SELECT_FIELDS = [
  'section_key',
  'title', 'subtitle', 'content', 'button_text', 'button_link',
  'button_2_text', 'button_2_link', 'image_url', 'visible',
  // Locale variants
  'title_en', 'subtitle_en', 'content_en', 'button_text_en', 'button_2_text_en',
  'title_pt', 'subtitle_pt', 'content_pt', 'button_text_pt', 'button_2_text_pt',
].join(',');

export function useWebsiteContent(keys: string[]): { data: ContentMap; loading: boolean } {
  const [data, setData] = useState<ContentMap>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!keys.length) { setLoading(false); return; }

    (async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: rows } = await (supabase.from('website_content') as any)
        .select(SELECT_FIELDS)
        .in('section_key', keys);

      if (rows) {
        const map: ContentMap = {};
        for (const row of rows as ContentBlock[]) {
          map[row.section_key] = row;
        }
        setData(map);
      }
      setLoading(false);
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keys.join(',')]);

  return { data, loading };
}

/**
 * Return a field from the CMS block for the given locale.
 * Falls back: locale-specific → Dutch bare → hardcoded fallback.
 */
export function cms(
  data: ContentMap,
  key: string,
  field: keyof ContentBlock,
  fallback = '',
  locale: Locale = DEFAULT_LOCALE
): string {
  const block = data[key];
  if (!block) return fallback;

  // Try locale-specific field first (e.g. title_en)
  if (locale !== DEFAULT_LOCALE) {
    const localeKey = `${String(field)}_${locale}` as keyof ContentBlock;
    const localeVal = block[localeKey];
    if (typeof localeVal === 'string' && localeVal.trim()) return localeVal;
  }

  // Fall back to Dutch bare field
  const baseVal = block[field];
  if (typeof baseVal === 'string' && baseVal.trim()) return baseVal as string;

  return fallback;
}
