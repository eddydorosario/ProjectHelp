'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Locale } from '@/lib/i18n/config';

export interface LanguageSetting {
  locale: Locale;
  label: string;
  enabled: boolean;
  coming_soon_mode: boolean;
}

type SettingsMap = Record<string, LanguageSetting>;

// Fallback defaults while loading
const DEFAULTS: SettingsMap = {
  nl: { locale: 'nl', label: 'Nederlands',  enabled: true,  coming_soon_mode: false },
  fr: { locale: 'fr', label: 'Français',    enabled: true,  coming_soon_mode: false },
  en: { locale: 'en', label: 'English',     enabled: true,  coming_soon_mode: true  },
  pt: { locale: 'pt', label: 'Português',   enabled: true,  coming_soon_mode: true  },
  es: { locale: 'es', label: 'Español',     enabled: true,  coming_soon_mode: true  },
};

let _cache: SettingsMap | null = null;
let _promise: Promise<SettingsMap> | null = null;

async function fetchSettings(): Promise<SettingsMap> {
  if (_cache) return _cache;
  if (!_promise) {
    _promise = (async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data } = await (supabase.from('language_settings') as any).select('*');
      const map: SettingsMap = { ...DEFAULTS };
      if (data) {
        for (const row of data as LanguageSetting[]) {
          map[row.locale] = row;
        }
      }
      _cache = map;
      return map;
    })();
  }
  return _promise;
}

export function invalidateLanguageCache() {
  _cache = null;
  _promise = null;
}

export function useLanguageSettings() {
  const [settings, setSettings] = useState<SettingsMap>(DEFAULTS);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    invalidateLanguageCache();
    const map = await fetchSettings();
    setSettings(map);
    setLoading(false);
  };

  useEffect(() => {
    fetchSettings().then(map => {
      setSettings(map);
      setLoading(false);
    });
  }, []);

  const update = async (locale: string, patch: Partial<Omit<LanguageSetting, 'locale'>>) => {
    // Optimistic update
    setSettings(prev => ({
      ...prev,
      [locale]: { ...prev[locale], ...patch },
    }));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('language_settings') as any)
      .update(patch)
      .eq('locale', locale);
    invalidateLanguageCache();
  };

  const isComingSoon = (locale: string): boolean =>
    settings[locale]?.coming_soon_mode ?? (locale !== 'nl');

  return { settings, loading, update, reload: load, isComingSoon };
}
