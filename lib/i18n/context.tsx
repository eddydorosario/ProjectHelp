'use client';

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { DEFAULT_LOCALE, isValidLocale, parseLocaleFromPath, type Locale } from './config';

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: DEFAULT_LOCALE,
  setLocale: () => {},
});

const STORAGE_KEY = 'ph_locale';

export function LocaleProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  // Derive locale from URL path first, then fall back to stored preference
  useEffect(() => {
    const { locale: pathLocale } = parseLocaleFromPath(pathname ?? '/');
    if (pathLocale !== DEFAULT_LOCALE) {
      setLocaleState(pathLocale);
      return;
    }
    // Default locale path — check stored preference
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored && isValidLocale(stored)) {
        setLocaleState(stored);
      } else {
        setLocaleState(DEFAULT_LOCALE);
      }
    } catch {
      setLocaleState(DEFAULT_LOCALE);
    }
  }, [pathname]);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    try { localStorage.setItem(STORAGE_KEY, next); } catch { /* noop */ }
  };

  return (
    <LocaleContext.Provider value={{ locale, setLocale }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}
