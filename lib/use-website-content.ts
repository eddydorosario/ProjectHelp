'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Locale } from '@/lib/i18n/config';
import { DEFAULT_LOCALE } from '@/lib/i18n/config';

export interface ContentBlock {
  section_key: string;
  // Base fields (now org-scoped — Dutch for NL, Portuguese for PT, etc.)
  title: string;
  subtitle: string;
  content: string;
  button_text: string;
  button_link: string;
  button_2_text: string;
  button_2_link: string;
  image_url: string;
  visible: boolean;
  // Legacy locale variant columns (kept for compatibility, not used for new rows)
  title_en?: string;
  subtitle_en?: string;
  content_en?: string;
  button_text_en?: string;
  button_2_text_en?: string;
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
  'title_en', 'subtitle_en', 'content_en', 'button_text_en', 'button_2_text_en',
  'title_pt', 'subtitle_pt', 'content_pt', 'button_text_pt', 'button_2_text_pt',
].join(',');

/**
 * Load website_content rows scoped to the given organization.
 * If organizationId is omitted, no filter is applied (legacy/admin behavior).
 */
export function useWebsiteContent(
  keys: string[],
  organizationId?: string
): { data: ContentMap; loading: boolean } {
  const [data, setData] = useState<ContentMap>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!keys.length) { setLoading(false); return; }

    (async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let q = (supabase.from('website_content') as any)
        .select(SELECT_FIELDS)
        .in('section_key', keys);

      if (organizationId) {
        q = q.eq('organization_id', organizationId);
      }

      const { data: rows } = await q;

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
  }, [keys.join(','), organizationId]);

  return { data, loading };
}

/**
 * Return a field from the CMS block for the given locale.
 * Falls back: locale-specific → base field → hardcoded fallback.
 *
 * With org-scoped rows, the base field already holds the correct language
 * for that organization (Dutch for NL, Portuguese for PT). The locale-specific
 * columns (e.g. title_pt) are only checked for legacy NL rows that still use them.
 *
 * English rule: untranslated sections must NOT show Dutch text on /en pages.
 * Returns '' when locale is 'en' and no English translation exists.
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
    // English pages never fall back to Dutch content
    if (locale === 'en') return '';
  }

  // Fall back to base field (now org-scoped, holds the correct language)
  const baseVal = block[field];
  if (typeof baseVal === 'string' && baseVal.trim()) return baseVal as string;

  return fallback;
}
