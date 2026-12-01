'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, ArrowLeft, Bell } from 'lucide-react';
import { useLocale } from '@/lib/i18n/context';
import { useLanguageSettings } from '@/lib/use-language-settings';
import { DEFAULT_LOCALE, LOCALE_FLAGS, LOCALE_LABELS, localePath, parseLocaleFromPath } from '@/lib/i18n/config';
import { switchLocalePath } from '@/lib/i18n/routes';
import NotifyMeModal from './NotifyMeModal';

const COPY = {
  fr: {
    eyebrow:  'Traduction en cours',
    headline: 'Version française bientôt disponible',
    body:     "Nous travaillons sur la traduction de cette page en français. En attendant, vous pouvez continuer en néerlandais.",
    cta:      'Continuer en néerlandais',
    notify:   'Me prévenir quand c\'est prêt',
  },
  en: {
    eyebrow:  'Translation in progress',
    headline: 'English version coming soon',
    body:     "We're working on translating this page into English. In the meantime, you can continue in Dutch.",
    cta:      'Continue in Dutch',
    notify:   'Notify me when ready',
  },
  pt: {
    eyebrow:  'Tradução em andamento',
    headline: 'Versão em português em breve',
    body:     'Estamos trabalhando na tradução desta página para o português. Enquanto isso, você pode continuar em holandês.',
    cta:      'Continuar em holandês',
    notify:   'Me avise quando estiver pronto',
  },
  es: {
    eyebrow:  'Traducción en curso',
    headline: 'Versión en español próximamente',
    body:     'Estamos trabajando en la traducción de esta página al español. Mientras tanto, puedes continuar en neerlandés.',
    cta:      'Continuar en neerlandés',
    notify:   'Notificarme cuando esté listo',
  },
} as const;

export default function ComingSoonOverlay() {
  const { locale, international } = useLocale();
  const { isComingSoon, loading } = useLanguageSettings();
  const [visible, setVisible] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const shouldShow = !loading && locale !== DEFAULT_LOCALE && isComingSoon(locale);

  useEffect(() => {
    if (shouldShow) {
      const t = setTimeout(() => setVisible(true), 120);
      return () => clearTimeout(t);
    } else {
      setVisible(false);
    }
  }, [shouldShow]);

  const copy = COPY[locale as keyof typeof COPY];

  const handleContinueDutch = () => {
    const { pathname, search, hash } = window.location;
    const { path } = parseLocaleFromPath(pathname);
    const href = localePath(switchLocalePath(path, locale, DEFAULT_LOCALE), DEFAULT_LOCALE);
    const origin = international ? 'https://projecthelp.nl' : '';
    window.location.assign(origin + href + search + hash);
  };

  if (!copy) return null;

  return (
    <>
      <AnimatePresence>
        {visible && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 z-[60] pointer-events-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              style={{
                backdropFilter: 'blur(18px) saturate(0.6)',
                WebkitBackdropFilter: 'blur(18px) saturate(0.6)',
                background: 'rgba(4, 6, 10, 0.75)',
              }}
            />

            {/* Card */}
            <motion.div
              className="fixed inset-0 z-[61] flex items-center justify-center p-5 pointer-events-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <motion.div
                initial={{ opacity: 0, y: 32, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.98 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
                className="relative w-full max-w-md"
              >
                {/* Glow */}
                <div
                  className="absolute -inset-12 pointer-events-none rounded-full"
                  style={{
                    background: 'radial-gradient(ellipse at 50% 50%, rgba(249,115,22,0.12) 0%, transparent 70%)',
                    filter: 'blur(30px)',
                  }}
                />

                <div
                  className="relative rounded-3xl border border-white/10 overflow-hidden"
                  style={{
                    background: 'linear-gradient(160deg, rgba(12,14,20,0.97) 0%, rgba(8,10,15,0.98) 100%)',
                    boxShadow: '0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04) inset',
                  }}
                >
                  <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-ember-500/40 to-transparent" />

                  <div className="px-8 pt-10 pb-8">
                    {/* Icon */}
                    <motion.div
                      initial={{ scale: 0.7, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.2, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                      className="flex justify-center mb-7"
                    >
                      <div className="relative">
                        <div
                          className="w-16 h-16 rounded-2xl flex items-center justify-center"
                          style={{
                            background: 'linear-gradient(135deg, rgba(249,115,22,0.15) 0%, rgba(249,115,22,0.08) 100%)',
                            border: '1px solid rgba(249,115,22,0.22)',
                            boxShadow: '0 0 40px rgba(249,115,22,0.12)',
                          }}
                        >
                          <Globe className="w-7 h-7 text-ember-400" />
                        </div>
                        <div className="absolute -bottom-1.5 -right-1.5 text-xl leading-none">
                          {LOCALE_FLAGS[locale]}
                        </div>
                      </div>
                    </motion.div>

                    {/* Text */}
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.25, duration: 0.5 }}
                      className="text-center mb-8"
                    >
                      <p className="text-xs font-semibold tracking-[0.22em] uppercase text-ember-400/70 font-body mb-3">
                        {copy.eyebrow}
                      </p>
                      <h2
                        className="font-heading font-bold text-white mb-4"
                        style={{ fontSize: 'clamp(1.25rem, 4vw, 1.55rem)', lineHeight: 1.2, letterSpacing: '-0.02em' }}
                      >
                        {copy.headline}
                      </h2>
                      <p className="text-white/45 font-body text-sm leading-[1.75] max-w-sm mx-auto">
                        {copy.body}
                      </p>
                    </motion.div>

                    {/* Actions */}
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.35, duration: 0.45 }}
                      className="flex flex-col gap-3"
                    >
                      <button
                        onClick={handleContinueDutch}
                        className="group flex items-center justify-center gap-2.5 w-full py-3.5 rounded-xl text-sm font-semibold text-white transition-all duration-200"
                        style={{
                          background: 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)',
                          boxShadow: '0 4px 24px rgba(249,115,22,0.22)',
                        }}
                      >
                        <motion.span whileHover={{ x: -2 }} transition={{ duration: 0.15 }}>
                          <ArrowLeft className="w-4 h-4" />
                        </motion.span>
                        {copy.cta}
                        <span className="text-xs opacity-60 ml-0.5">{LOCALE_FLAGS.nl}</span>
                      </button>

                      <button
                        onClick={() => setModalOpen(true)}
                        className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-medium text-white/55 border border-white/10 hover:text-white/80 hover:border-white/20 hover:bg-white/[0.04] transition-all duration-200 font-body"
                      >
                        <Bell className="w-3.5 h-3.5" />
                        {copy.notify}
                      </button>
                    </motion.div>
                  </div>

                  <div className="px-8 pb-6 text-center">
                    <p className="text-white/18 font-body text-[11px]">
                      {LOCALE_LABELS[locale]} · Project HELP
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <NotifyMeModal
        locale={locale}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}
