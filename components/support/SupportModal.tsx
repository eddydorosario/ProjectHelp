'use client';

import { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MessageCircle, Heart, Shield } from 'lucide-react';
import { useTawk } from '@/lib/tawk-context';
import { usePublicLocale } from '@/hooks/usePublicLocale';

interface SupportModalProps {
  open: boolean;
  onClose: () => void;
  message?: string;
}

export default function SupportModal({ open, onClose, message }: SupportModalProps) {
  const { openChat, isOnline } = useTawk();
  const { t } = usePublicLocale();

  const ASSURANCES = [
    { icon: Shield,        label: t('common.anonymous'),  sub: t('contact.hero.feat1Desc') },
    { icon: Heart,         label: t('common.noJudgment'), sub: t('contact.hero.feat2Desc') },
    { icon: MessageCircle, label: t('common.realPeople'), sub: t('contact.hero.feat3Desc') },
  ];

  // Lock / restore body scroll
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  // ESC key to close
  const handleKey = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, handleKey]);

  // Close modal first, then open Tawk after exit animation completes
  const handleStartChat = useCallback(() => {
    onClose();
    setTimeout(openChat, 350);
  }, [onClose, openChat]);

  // "Liever anoniem blijven" — same as above but sends anonymous tag
  const handleAnonymousChat = useCallback(() => {
    onClose();
    setTimeout(() => {
      if (window.Tawk_API) {
        window.Tawk_API.addTags?.(['anonymous_user']);
        window.Tawk_API.showWidget?.();
        window.Tawk_API.maximize?.();
      }
    }, 350);
  }, [onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/*
           * Backdrop — direct motion.div child of AnimatePresence.
           * AnimatePresence tracks each direct child by key and runs
           * exit animations before unmounting.
           */}
          <motion.div
            key="support-backdrop"
            className="fixed inset-0 z-[200]"
            style={{
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              background: 'rgba(0,0,0,0.70)',
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
            aria-hidden="true"
          />

          {/*
           * Card wrapper — also a direct motion.div child of AnimatePresence.
           * pointer-events-none on the centering shell, auto on the card itself,
           * so clicks on the empty space around the card fall through to the backdrop.
           */}
          <motion.div
            key="support-card"
            className="fixed inset-0 z-[201] flex items-center justify-center p-4 sm:p-6 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              className="relative w-full max-w-lg rounded-3xl overflow-hidden pointer-events-auto"
              initial={{ y: 40, scale: 0.95 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 24, scale: 0.97 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              style={{
                background: 'linear-gradient(160deg, rgba(11,13,20,0.99) 0%, rgba(7,9,14,1) 100%)',
                border: '1px solid rgba(255,255,255,0.07)',
                boxShadow: '0 40px 120px rgba(0,0,0,0.85), 0 0 0 1px rgba(249,115,22,0.06)',
              }}
            >
              {/* Atmospheric glows — purely decorative */}
              <div
                aria-hidden="true"
                className="absolute -top-16 -right-16 w-64 h-64 pointer-events-none"
                style={{
                  background: 'radial-gradient(circle, rgba(249,115,22,0.10) 0%, transparent 65%)',
                  filter: 'blur(20px)',
                }}
              />
              <div
                aria-hidden="true"
                className="absolute -bottom-16 -left-12 w-48 h-48 pointer-events-none"
                style={{
                  background: 'radial-gradient(circle, rgba(59,130,246,0.07) 0%, transparent 65%)',
                  filter: 'blur(20px)',
                }}
              />

              {/* ── Close button ── */}
              <button
                type="button"
                onClick={onClose}
                aria-label={t('common.close')}
                className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full flex items-center justify-center text-white/35 hover:text-white/80 hover:bg-white/8 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
              >
                <X className="w-4 h-4" strokeWidth={2.5} />
              </button>

              {/* ── Content ── */}
              <div className="relative z-10 px-7 py-9 sm:px-10 sm:py-11">

                {/* Online status pill */}
                <motion.div
                  className="flex justify-center mb-8"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1, duration: 0.45 }}
                >
                  <div
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-body font-medium"
                    style={{
                      background:  isOnline ? 'rgba(16,185,129,0.08)' : 'rgba(255,255,255,0.04)',
                      borderColor: isOnline ? 'rgba(16,185,129,0.22)' : 'rgba(255,255,255,0.08)',
                      color:       isOnline ? 'rgba(52,211,153,0.90)' : 'rgba(255,255,255,0.28)',
                    }}
                  >
                    <motion.span
                      className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                      style={{ background: isOnline ? '#34d399' : 'rgba(255,255,255,0.22)' }}
                      animate={isOnline ? { opacity: [1, 0.35, 1] } : {}}
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                    />
                    {isOnline
                      ? t('supportModal.online')
                      : t('supportModal.offline')}
                  </div>
                </motion.div>

                {/* Headline */}
                <motion.div
                  className="text-center mb-5"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h2
                    className="font-heading font-bold text-white mb-3 leading-tight"
                    style={{ fontSize: 'clamp(1.5rem, 4vw, 2rem)', letterSpacing: '-0.02em' }}
                  >
                    {t('supportModal.headline')}
                  </h2>
                  <p className="text-white/45 font-body text-sm leading-relaxed max-w-sm mx-auto">
                    {message ?? t('supportModal.defaultBody')}
                  </p>
                </motion.div>

                {/* Separator */}
                <motion.div
                  className="h-px mx-auto mb-7 max-w-[200px]"
                  style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.07), transparent)' }}
                  initial={{ scaleX: 0, opacity: 0 }}
                  animate={{ scaleX: 1, opacity: 1 }}
                  transition={{ delay: 0.25, duration: 0.65 }}
                />

                {/* Assurances */}
                <motion.div
                  className="grid grid-cols-3 gap-3 mb-8"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.22, duration: 0.55 }}
                >
                  {ASSURANCES.map(({ icon: Icon, label, sub }) => (
                    <div key={label} className="flex flex-col items-center text-center gap-1.5">
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center mb-0.5"
                        style={{ background: 'rgba(249,115,22,0.08)', border: '1px solid rgba(249,115,22,0.14)' }}
                      >
                        <Icon className="w-4 h-4 text-ember-400/80" />
                      </div>
                      <span className="text-white/75 font-body text-[11px] font-medium leading-snug">{label}</span>
                      <span className="text-white/28 font-body text-[10px] leading-snug hidden sm:block">{sub}</span>
                    </div>
                  ))}
                </motion.div>

                {/* CTAs */}
                <motion.div
                  className="flex flex-col gap-3"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                >
                  {/* Primary — opens Tawk */}
                  <motion.button
                    type="button"
                    onClick={handleStartChat}
                    className="relative w-full py-3.5 rounded-xl text-sm font-semibold text-white overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400/60"
                    style={{
                      background: 'linear-gradient(135deg, #ea580c 0%, #f97316 55%, #fb923c 100%)',
                      boxShadow: '0 6px 24px rgba(249,115,22,0.28)',
                    }}
                    whileHover={{ scale: 1.016, boxShadow: '0 8px 32px rgba(249,115,22,0.40)' }}
                    whileTap={{ scale: 0.984 }}
                  >
                    <span className="flex items-center justify-center gap-2">
                      <MessageCircle className="w-4 h-4" />
                      {t('supportModal.ctaPrimary')}
                    </span>
                  </motion.button>

                  {/* Secondary — anonymous, also opens Tawk with tag */}
                  <motion.button
                    type="button"
                    onClick={handleAnonymousChat}
                    className="w-full py-3 rounded-xl text-sm font-medium text-white/55 border transition-colors duration-200 hover:text-white/80 hover:bg-white/[0.04] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/20"
                    style={{ borderColor: 'rgba(255,255,255,0.08)' }}
                    whileHover={{ scale: 1.008, borderColor: 'rgba(255,255,255,0.16)' }}
                    whileTap={{ scale: 0.988 }}
                  >
                    {t('supportModal.ctaSecondary')}
                  </motion.button>

                  {/* Tertiary — also opens Tawk */}
                  <motion.button
                    type="button"
                    onClick={handleStartChat}
                    className="w-full py-2.5 rounded-xl text-xs font-medium transition-colors duration-200 hover:text-white/50 focus:outline-none"
                    style={{ color: 'rgba(255,255,255,0.28)' }}
                    whileTap={{ scale: 0.99 }}
                  >
                    {t('supportModal.ctaTertiary')}
                  </motion.button>
                </motion.div>

                <motion.p
                  className="text-center text-[10px] font-body mt-6"
                  style={{ color: 'rgba(255,255,255,0.15)' }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.48 }}
                >
                  Project HELP &mdash; {t('navExtra.tagline')}
                </motion.p>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
