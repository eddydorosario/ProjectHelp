'use client';

import { useEffect, useState, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import type { Locale } from '@/lib/i18n/config';

export interface LanguageSetting {
  locale: Locale;
  label: string;
  enabled: boolean;
  coming_soon_mode: boolean;
}

type SettingsMap = Record<string, LanguageSetting>;

const DEFAULTS: SettingsMap = {
  nl: { locale: 'nl', label: 'Nederlands',  enabled: true,  coming_soon_mode: false },
  fr: { locale: 'fr', label: 'Français',    enabled: true,  coming_soon_mode: false },
  en: { locale: 'en', label: 'English',     enabled: true,  coming_soon_mode: false },
  pt: { locale: 'pt', label: 'Português',   enabled: true,  coming_soon_mode: true  },
  es: { locale: 'es', label: 'Español',     enabled: true,  coming_soon_mode: true  },
};

async function fetchSettingsFromDB(): Promise<SettingsMap> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase.from('language_settings') as any).select('*');
  const map: SettingsMap = { ...DEFAULTS };
  if (data) {
    for (const row of data as LanguageSetting[]) {
      map[row.locale] = row;
    }
  }
  return map;
}

// Kept for backward-compat with any callers — no module-level cache exists anymore.
export function invalidateLanguageCache() {}

export function useLanguageSettings() {
  const [settings, setSettings] = useState<SettingsMap>(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const settingsRef = useRef<SettingsMap>(DEFAULTS);

  const load = async () => {
    setLoading(true);
    const map = await fetchSettingsFromDB();
    settingsRef.current = map;
    setSettings(map);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = async (locale: string, patch: Partial<Omit<LanguageSetting, 'locale'>>) => {
    // Optimistic update
    const current = settingsRef.current[locale] ?? DEFAULTS[locale] ?? { locale, label: locale, enabled: true, coming_soon_mode: false };
    const merged = { ...current, ...patch };
    settingsRef.current = { ...settingsRef.current, [locale]: merged as LanguageSetting };
    setSettings(prev => ({ ...prev, [locale]: merged as LanguageSetting }));

    // Upsert — creates the row if it doesn't exist yet (e.g. fr/es on first admin toggle)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('language_settings') as any).upsert(
      { locale, label: merged.label, enabled: merged.enabled, coming_soon_mode: merged.coming_soon_mode },
      { onConflict: 'locale' },
    );
  };

  const isComingSoon = (locale: string): boolean =>
    settings[locale]?.coming_soon_mode ?? (locale !== 'nl');

  return { settings, loading, update, reload: load, isComingSoon };
}
