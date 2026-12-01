'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import {
  LOCALES, LOCALE_SHORT, LOCALE_LABELS, LOCALE_FLAGS, DEFAULT_LOCALE,
  parseLocaleFromPath, localePath, type Locale,
} from '@/lib/i18n/config';
import { switchLocalePath } from '@/lib/i18n/routes';
import { useLocale } from '@/lib/i18n/context';
import { useLanguageSettings } from '@/lib/use-language-settings';
import { usePublicLocale } from '@/hooks/usePublicLocale';

interface LanguageSwitcherProps {
  variant?: 'desktop' | 'mobile';
}

export default function LanguageSwitcher({ variant = 'desktop' }: LanguageSwitcherProps) {
  const { locale, international } = useLocale();
  const { settings } = useLanguageSettings();
  const { t } = usePublicLocale();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Only show locales that are enabled in admin
  const visibleLocales = LOCALES.filter(l => settings[l]?.enabled !== false);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const handleSelect = (next: Locale) => {
    setOpen(false);
    if (next === locale) return;

    // Build the new URL using the route registry to translate slugs
    const { pathname, search, hash } = window.location;
    const { path, locale: pathLocale } = parseLocaleFromPath(pathname);
    const localizedPath = switchLocalePath(path, pathLocale, next);
    const newHref = localePath(localizedPath, next);
    const origin = international && next === DEFAULT_LOCALE ? 'https://projecthelp.nl' : '';
    window.location.assign(origin + newHref + search + hash);
  };

  if (visibleLocales.length <= 1) return null;

  if (variant === 'mobile') {
    return (
      <div className="flex items-center gap-1.5 pt-4 border-t border-white/8 mt-2">
        <span className="text-xs text-white/30 font-body mr-1">{t('languageSwitcher.label')}</span>
        {visibleLocales.map(loc => (
          <button
            key={loc}
            onClick={() => handleSelect(loc)}
            className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg border font-body transition-all duration-200 ${
              locale === loc
                ? 'bg-ember-500/15 text-ember-300 border-ember-500/25'
                : 'bg-white/[0.04] text-white/45 border-white/8 hover:text-white/70 hover:bg-white/[0.07]'
            }`}
          >
            <span className="text-sm leading-none">{LOCALE_FLAGS[loc]}</span>
            {LOCALE_SHORT[loc]}
          </button>
        ))}
      </div>
    );
  }

  // Desktop dropdown
  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold font-body border transition-all duration-200 ${
          open
            ? 'bg-white/[0.08] text-white border-white/15'
            : 'bg-transparent text-white/50 border-transparent hover:text-white/80 hover:bg-white/[0.05]'
        }`}
        aria-label={t('languageSwitcher.selectAria')}
        aria-expanded={open}
      >
        <span className="text-sm leading-none">{LOCALE_FLAGS[locale]}</span>
        <span>{LOCALE_SHORT[locale]}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown className="w-3 h-3" />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-full mt-2 w-40 rounded-xl border border-white/10 overflow-hidden shadow-2xl shadow-black/50"
            style={{ background: 'rgba(10, 12, 18, 0.96)', backdropFilter: 'blur(20px)' }}
          >
            {visibleLocales.map((loc, i) => (
              <button
                key={loc}
                onClick={() => handleSelect(loc)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-body transition-colors duration-150 ${
                  locale === loc
                    ? 'text-ember-300 bg-ember-500/10'
                    : 'text-white/60 hover:text-white hover:bg-white/[0.06]'
                } ${i > 0 ? 'border-t border-white/5' : ''}`}
              >
                <span className="text-base leading-none flex-shrink-0">{LOCALE_FLAGS[loc]}</span>
                <span className="flex-1 text-left">{LOCALE_LABELS[loc]}</span>
                {locale === loc && (
                  <span className="w-1.5 h-1.5 rounded-full bg-ember-400 flex-shrink-0" />
                )}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
