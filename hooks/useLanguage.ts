'use client';

/**
 * useLanguage — React hook for admin UI language state.
 *
 * Priority chain (admin):
 *   1. user_profiles.language  (DB preference, set at login)
 *   2. localStorage            (persisted browser preference)
 *   3. pt                      (admin fallback — most global staff speak Portuguese)
 *
 * IMPORTANT: Language is completely separate from organization access.
 *   - Changing language never changes organization_id, role, or visible content rows.
 *   - A user with organization_id = project-help-fr and language = nl
 *     sees FR content but the UI in Dutch.
 */

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { t as tFn, setLocale as setLocaleFn, getLocale } from '@/lib/i18n';
import { isValidLocale, ADMIN_FALLBACK_LOCALE, type Locale } from '@/lib/i18n/config';
import { useAdminAuth } from './useAdminAuth';

export interface UseLanguageReturn {
  locale: Locale;
  setLanguage: (locale: Locale) => Promise<void>;
  t: (key: string) => string;
  isLoading: boolean;
}

const STORAGE_KEY = 'ph_locale';

export function useLanguage(): UseLanguageReturn {
  const { profile, isAuthenticated } = useAdminAuth();
  const [locale, setLocaleState] = useState<Locale>(ADMIN_FALLBACK_LOCALE);
  const [isLoading, setIsLoading] = useState(true);

  // Resolve initial locale: DB profile → localStorage → admin fallback
  useEffect(() => {
    if (profile?.language && isValidLocale(profile.language)) {
      setLocaleState(profile.language as Locale);
      setLocaleFn(profile.language as Locale);
      setIsLoading(false);
      return;
    }
    // No profile yet — use localStorage or fallback
    const stored = getLocale();
    setLocaleState(stored);
    setIsLoading(false);
  }, [profile?.language]);

  const setLanguage = useCallback(async (next: Locale) => {
    setLocaleState(next);
    setLocaleFn(next);

    // Persist to DB if authenticated
    if (isAuthenticated && profile?.id) {
      // Cast to untyped client to avoid Database generic constraint mismatch
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase as any)
        .from('user_profiles')
        .update({ language: next })
        .eq('id', profile.id);
    }
  }, [isAuthenticated, profile?.id]);

  const tBound = useCallback((key: string) => tFn(key, locale), [locale]);

  return { locale, setLanguage, t: tBound, isLoading };
}
