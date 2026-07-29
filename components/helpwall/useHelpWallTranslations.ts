'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { HelpWallTranslation } from '@/lib/types';

export type TranslationStatus = 'pending' | 'translated' | 'approved' | 'failed';

export interface PostTranslation extends HelpWallTranslation {
  translation_status: TranslationStatus;
}

/**
 * Fetches translations for a set of post IDs in the visitor's language.
 * Returns a map of post_id -> translated_message.
 * Falls back to the original message if no translation exists.
 */
export function useHelpWallTranslations(
  postIds: string[],
  visitorLanguage: string
): {
  translations: Record<string, PostTranslation | null>;
  loading: boolean;
} {
  const [translations, setTranslations] = useState<Record<string, PostTranslation | null>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!postIds.length) {
      setTranslations({});
      setLoading(false);
      return;
    }

    let cancelled = false;

    (async () => {
      // Fetch translations for these posts in the visitor's language
      const { data } = await supabase
        .from('help_wall_translations')
        .select('id, post_id, language_code, translated_message, provider, created_at, updated_at, translation_status')
        .in('post_id', postIds)
        .eq('language_code', visitorLanguage);

      if (cancelled) return;

      const map: Record<string, PostTranslation | null> = {};
      for (const pid of postIds) {
        const found = (data as PostTranslation[] | null)?.find((t) => t.post_id === pid);
        map[pid] = found ?? null;
      }
      setTranslations(map);
      setLoading(false);
    })();

    return () => { cancelled = true; };
  }, [postIds.join(','), visitorLanguage]);

  return { translations, loading };
}

/**
 * Fetches all translations for a single post (used in the overlay detail view).
 */
export function usePostTranslations(postId: string | null) {
  const [allTranslations, setAllTranslations] = useState<PostTranslation[]>([]);
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(async () => {
    if (!postId) {
      setAllTranslations([]);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('help_wall_translations')
      .select('id, post_id, language_code, translated_message, provider, created_at, updated_at, translation_status')
      .eq('post_id', postId)
      .order('language_code', { ascending: true });

    setAllTranslations((data as PostTranslation[] | null) ?? []);
    setLoading(false);
  }, [postId]);

  useEffect(() => { fetch(); }, [fetch]);

  return { allTranslations, loading, refetch: fetch };
}

/**
 * Detects the visitor's preferred language from browser or selected website locale.
 * Priority: website locale > browser language > 'en' fallback.
 */
export function detectVisitorLanguage(websiteLocale?: string): string {
  if (websiteLocale) return websiteLocale;

  if (typeof navigator !== 'undefined') {
    const browserLang = navigator.language?.slice(0, 2) ?? 'en';
    const supported = ['nl', 'en', 'fr', 'de', 'es', 'pt', 'it', 'pl', 'ro'];
    if (supported.includes(browserLang)) return browserLang;
  }

  return 'en';
}

/**
 * Language display names for the "originally written in" label.
 */
export const LANGUAGE_DISPLAY_NAMES: Record<string, string> = {
  nl: 'Nederlands',
  en: 'English',
  fr: 'Français',
  de: 'Deutsch',
  es: 'Español',
  pt: 'Português',
  it: 'Italiano',
  pl: 'Polski',
  ro: 'Română',
};

/**
 * Gets the "Originally written in X" label in the visitor's language.
 */
export function getOriginalLanguageLabel(originalLanguage: string, visitorLanguage: string): string {
  const labels: Record<string, Record<string, string>> = {
    nl: { nl: 'Origineel in Nederlands', en: 'Oorspronkelijk in het Nederlands', fr: 'Original en néerlandais', de: 'Original auf Niederländisch', es: 'Original en neerlandés', pt: 'Original em neerlandês', it: 'Originale in olandese', pl: 'Oryginał w języku niderlandzkim', ro: 'Original în olandeză' },
    en: { nl: 'Origineel in Engels', en: 'Originally written in English', fr: 'Original en anglais', de: 'Original auf Englisch', es: 'Original en inglés', pt: 'Original em inglês', it: 'Originale in inglese', pl: 'Oryginał w języku angielskim', ro: 'Original în engleză' },
    fr: { nl: 'Origineel in Frans', en: 'Originally written in French', fr: 'Original en français', de: 'Original auf Französisch', es: 'Original en francés', pt: 'Original em francês', it: 'Originale in francese', pl: 'Oryginał w języku francuskim', ro: 'Original în franceză' },
    de: { nl: 'Origineel in Duits', en: 'Originally written in German', fr: 'Original en allemand', de: 'Original auf Deutsch', es: 'Original en alemán', pt: 'Original em alemão', it: 'Originale in tedesco', pl: 'Oryginał w języku niemieckim', ro: 'Original în germană' },
    es: { nl: 'Origineel in Spaans', en: 'Originally written in Spanish', fr: 'Original en espagnol', de: 'Original auf Spanisch', es: 'Original en español', pt: 'Original em espanhol', it: 'Originale in spagnolo', pl: 'Oryginał w języku hiszpańskim', ro: 'Original în spaniolă' },
    pt: { nl: 'Origineel in Portugees', en: 'Originally written in Portuguese', fr: 'Original en portugais', de: 'Original auf Portugiesisch', es: 'Original en portugués', pt: 'Original em português', it: 'Originale in portoghese', pl: 'Oryginał w języku portugalskim', ro: 'Original în portugheză' },
    it: { nl: 'Origineel in Italiaans', en: 'Originally written in Italian', fr: 'Original en italien', de: 'Original auf Italienisch', es: 'Original en italiano', pt: 'Original em italiano', it: 'Originale in italiano', pl: 'Oryginał w języku włoskim', ro: 'Original în italiană' },
    pl: { nl: 'Origineel in Pools', en: 'Originally written in Polish', fr: 'Original en polonais', de: 'Original auf Polnisch', es: 'Original en polaco', pt: 'Original em polonês', it: 'Originale in polacco', pl: 'Oryginał w języku polskim', ro: 'Original în poloneză' },
    ro: { nl: 'Origineel in Roemeens', en: 'Originally written in Romanian', fr: 'Original en roumain', de: 'Original auf Rumänisch', es: 'Original en rumano', pt: 'Original em romeno', it: 'Originale in rumeno', pl: 'Oryginał w języku rumuńskim', ro: 'Original în română' },
  };

  const langLabels = labels[originalLanguage];
  if (langLabels) {
    return langLabels[visitorLanguage] ?? langLabels['en'] ?? `Originally written in ${LANGUAGE_DISPLAY_NAMES[originalLanguage] ?? originalLanguage}`;
  }
  return `Originally written in ${LANGUAGE_DISPLAY_NAMES[originalLanguage] ?? originalLanguage}`;
}

/**
 * Gets the "View original" / "Bekijk origineel" label in the visitor's language.
 */
export function getViewOriginalLabel(visitorLanguage: string): string {
  const labels: Record<string, string> = {
    nl: 'Bekijk origineel',
    en: 'View original',
    fr: 'Voir l\'original',
    de: 'Original anzeigen',
    es: 'Ver original',
    pt: 'Ver original',
    it: 'Vedi originale',
    pl: 'Zobacz oryginał',
    ro: 'Vezi originalul',
  };
  return labels[visitorLanguage] ?? labels.en;
}

/**
 * Gets the "Translation coming soon" label in the visitor's language.
 */
export function getTranslationPendingLabel(visitorLanguage: string): string {
  const labels: Record<string, string> = {
    nl: 'Vertaling volgt binnenkort',
    en: 'Translation coming soon',
    fr: 'Traduction à venir',
    de: 'Übersetzung folgt',
    es: 'Traducción próximamente',
    pt: 'Tradução em breve',
    it: 'Traduzione in arrivo',
    pl: 'Tłumaczenie wkrótce',
    ro: 'Traducere în curând',
  };
  return labels[visitorLanguage] ?? labels.en;
}
