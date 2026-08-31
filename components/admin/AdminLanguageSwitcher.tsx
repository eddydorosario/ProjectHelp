'use client';

import { useLanguage } from '@/hooks/useLanguage';
import { LOCALES, LOCALE_FLAGS, LOCALE_SHORT, LOCALE_LABELS, type Locale } from '@/lib/i18n/config';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { ChevronUp } from 'lucide-react';

export default function AdminLanguageSwitcher() {
  const { locale, setLanguage, isLoading, t } = useLanguage();
  const [open, setOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="mx-3 mb-2 h-8 rounded-xl border border-white/[0.06] bg-white/[0.02] animate-pulse" />
    );
  }

  const handleSelect = async (next: Locale) => {
    setOpen(false);
    await setLanguage(next);
  };

  return (
    <div className="relative mx-3 mb-2">
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-white/[0.07] bg-white/[0.025] hover:bg-white/[0.04] transition-colors group"
        aria-label={t('adminNav.changeLanguage')}
      >
        <div className="flex items-center gap-2">
          <span className="text-sm" aria-hidden="true">{LOCALE_FLAGS[locale]}</span>
          <span className="text-xs font-semibold font-body text-white/40 group-hover:text-white/60 transition-colors">
            {LOCALE_SHORT[locale]}
          </span>
          <span className="text-[10px] font-body text-white/22 group-hover:text-white/38 transition-colors">
            {LOCALE_LABELS[locale]}
          </span>
        </div>
        <ChevronUp
          className={`w-3 h-3 text-white/22 transition-transform duration-200 ${open ? 'rotate-0' : 'rotate-180'}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-10"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.div
              className="absolute bottom-full mb-1.5 left-0 right-0 z-20 rounded-xl border border-white/[0.09] bg-[#0a0c12] shadow-2xl overflow-hidden"
              initial={{ opacity: 0, y: 6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.97 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            >
              {LOCALES.map((l) => {
                const active = l === locale;
                return (
                  <button
                    key={l}
                    onClick={() => handleSelect(l)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors ${
                      active
                        ? 'bg-white/[0.05] text-white/80'
                        : 'text-white/40 hover:bg-white/[0.03] hover:text-white/65'
                    }`}
                  >
                    <span className="text-sm w-5 text-center" aria-hidden="true">{LOCALE_FLAGS[l]}</span>
                    <span className="text-xs font-semibold font-body w-6">{LOCALE_SHORT[l]}</span>
                    <span className="text-[11px] font-body flex-1">{LOCALE_LABELS[l]}</span>
                    {active && (
                      <span className="w-1 h-1 rounded-full bg-help-400 flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
