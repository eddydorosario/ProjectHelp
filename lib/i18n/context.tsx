'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { DEFAULT_LOCALE, getLocaleLangTag, parseLocaleFromPath, type Locale } from './config';

const LocaleContext = createContext({
  locale: DEFAULT_LOCALE as Locale,
  international: false,
});

interface LocaleProviderProps {
  children: ReactNode;
  initialLocale: Locale;
  international?: boolean;
}

export function LocaleProvider({ children, initialLocale, international }: LocaleProviderProps) {
  const pathname = usePathname();
  const parent = useContext(LocaleContext);
  const [locale, setLocale] = useState(initialLocale);
  const [browserInternational, setBrowserInternational] = useState(false);

  useEffect(() => {
    // Use the address bar after navigation. Next.js may resolve a rewrite to an internal path.
    const { locale: currentLocale } = parseLocaleFromPath(window.location.pathname);
    setLocale(currentLocale);
    const hostname = window.location.hostname;
    setBrowserInternational(hostname === 'projecthelpeu.com' || hostname.endsWith('.projecthelpeu.com'));
    document.documentElement.lang = getLocaleLangTag(currentLocale);
  }, [pathname]);

  return (
    <LocaleContext.Provider value={{ locale, international: international ?? (parent.international || browserInternational) }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  return useContext(LocaleContext);
}
