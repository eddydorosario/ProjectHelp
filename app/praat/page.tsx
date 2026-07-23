'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, Shield, Heart, MessageCircle } from 'lucide-react';
import { usePublicLocale } from '@/hooks/usePublicLocale';

const TAWK_PROPERTY_ID = '638cc31cb0d6371309d2915d';
const TAWK_WIDGET_ID   = '1gjetkaco';
const TAWK_EMBED_URL   = `https://tawk.to/chat/${TAWK_PROPERTY_ID}/${TAWK_WIDGET_ID}`;

const REASSURANCE_KEYS = [
  { icon: Shield,        textKey: 'common.anonymous' },
  { icon: Heart,         textKey: 'supportModal.noJudgment' },
  { icon: MessageCircle, textKey: 'supportModal.realPeople' },
];

type LoadState = 'intro' | 'loading' | 'ready';

export default function PraatPage() {
  const { t } = usePublicLocale();
  const [phase, setPhase] = useState<LoadState>('intro');
  const [iframeMounted, setIframeMounted] = useState(false);

  // Begin the iframe load silently while still showing intro
  useEffect(() => {
    const t = setTimeout(() => setIframeMounted(true), 400);
    return () => clearTimeout(t);
  }, []);

  const handleStart = () => {
    setPhase('loading');
    // Give the iframe a moment to respond, then show it
    setTimeout(() => setPhase('ready'), 1800);
  };

  return (
    <div
      className="fixed inset-0 flex flex-col overflow-hidden"
      style={{ background: 'linear-gradient(160deg, #04060d 0%, #07090f 50%, #080a0e 100%)' }}
    >
      {/* ── Atmospheric glows ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          className="absolute top-0 right-0 w-[60vw] h-[60vh]"
          animate={{ opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          style={{ background: 'radial-gradient(ellipse at 75% 20%, rgba(249,115,22,0.07) 0%, transparent 60%)' }}
        />
        <motion.div
          className="absolute bottom-0 left-0 w-[50vw] h-[50vh]"
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
          style={{ background: 'radial-gradient(ellipse at 20% 80%, rgba(59,130,246,0.05) 0%, transparent 55%)' }}
        />
        {/* film grain */}
        <div
          className="absolute inset-0 opacity-[0.022]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
            backgroundSize: '160px',
          }}
        />
      </div>

      {/* ── Header bar ── */}
      <motion.div
        className="relative z-20 flex items-center justify-between px-5 sm:px-8 pt-5 pb-3 flex-shrink-0"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <Link
          href="/"
          className="flex items-center gap-2 text-white/35 hover:text-white/70 transition-colors duration-200 text-sm font-body"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">{t('praat.backToHelp')}</span>
          <span className="sm:hidden">{t('praat.back')}</span>
        </Link>

        {/* Centre badge */}
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2">
            <motion.span
              className="w-1.5 h-1.5 rounded-full bg-emerald-400"
              animate={{ opacity: [1, 0.35, 1] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            />
            <span className="text-xs font-medium text-white/45 font-body tracking-wide">{t('praat.safeSpace')}</span>
          </div>
        </div>

        {/* Right spacer to balance header */}
        <div className="w-24 sm:w-28" />
      </motion.div>

      {/* ── Main area ── */}
      <div className="relative z-10 flex-1 flex flex-col overflow-hidden">

        {/* ── INTRO phase ── */}
        <AnimatePresence>
          {phase === 'intro' && (
            <motion.div
              key="intro"
              className="absolute inset-0 flex flex-col items-center justify-center px-5 sm:px-8 pb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
            >
              <motion.div
                className="w-full max-w-md text-center"
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
              >
                {/* Icon */}
                <motion.div
                  className="flex justify-center mb-8"
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center"
                    style={{
                      background: 'radial-gradient(circle at 40% 38%, rgba(249,115,22,0.18) 0%, rgba(249,115,22,0.06) 100%)',
                      border: '1px solid rgba(249,115,22,0.22)',
                      boxShadow: '0 8px 32px rgba(249,115,22,0.15)',
                    }}
                  >
                    <Heart className="w-7 h-7 text-ember-400 fill-ember-400/25" />
                  </div>
                </motion.div>

                {/* Headline */}
                <h1
                  className="font-heading font-bold text-white mb-4 leading-tight"
                  style={{ fontSize: 'clamp(1.75rem, 5vw, 2.5rem)', letterSpacing: '-0.025em' }}
                >
                  {t('praat.headline1')}<br />
                  <span style={{
                    background: 'linear-gradient(135deg, #fb923c 0%, #f97316 45%, #ea580c 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}>
                    {t('praat.headline2')}
                  </span>
                </h1>

                <p className="text-white/45 font-body text-base leading-relaxed mb-10 max-w-sm mx-auto">
                  {t('praat.subline')}
                </p>

                {/* Reassurance row */}
                <div className="flex items-center justify-center gap-6 sm:gap-8 mb-10">
                  {REASSURANCE_KEYS.map(({ icon: Icon, textKey }) => (
                    <div key={textKey} className="flex flex-col items-center gap-1.5">
                      <div
                        className="w-8 h-8 rounded-xl flex items-center justify-center"
                        style={{ background: 'rgba(249,115,22,0.07)', border: '1px solid rgba(249,115,22,0.12)' }}
                      >
                        <Icon className="w-3.5 h-3.5 text-ember-400/70" />
                      </div>
                      <span className="text-white/32 font-body text-[11px]">{t(textKey)}</span>
                    </div>
                  ))}
                </div>

                {/* Primary CTA */}
                <motion.button
                  onClick={handleStart}
                  className="w-full sm:w-auto sm:px-10 py-4 rounded-2xl text-sm font-semibold text-white relative overflow-hidden"
                  style={{
                    background: 'linear-gradient(135deg, #ea580c 0%, #f97316 55%, #fb923c 100%)',
                    boxShadow: '0 8px 32px rgba(249,115,22,0.32), 0 2px 8px rgba(249,115,22,0.20)',
                  }}
                  whileHover={{ scale: 1.025, boxShadow: '0 12px 40px rgba(249,115,22,0.42)' }}
                  whileTap={{ scale: 0.975 }}
                >
                  <motion.span
                    className="absolute inset-0 bg-white/10"
                    initial={{ x: '-100%', skewX: -15 }}
                    whileHover={{ x: '120%' }}
                    transition={{ duration: 0.55, ease: 'easeInOut' }}
                  />
                  <span className="relative flex items-center justify-center gap-2">
                    <MessageCircle className="w-4 h-4" />
                    {t('praat.cta')}
                  </span>
                </motion.button>

                <p className="text-white/18 font-body text-[11px] mt-5">
                  {t('praat.helper')}
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── LOADING phase ── */}
        <AnimatePresence>
          {phase === 'loading' && (
            <motion.div
              key="loading"
              className="absolute inset-0 flex flex-col items-center justify-center gap-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              {/* Breathing loader ring */}
              <div className="relative flex items-center justify-center">
                <motion.div
                  className="absolute rounded-full"
                  animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ width: 72, height: 72, border: '1px solid rgba(249,115,22,0.3)' }}
                />
                <motion.div
                  className="absolute rounded-full"
                  animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0, 0.4] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                  style={{ width: 56, height: 56, border: '1px solid rgba(249,115,22,0.2)' }}
                />
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ background: 'rgba(249,115,22,0.10)', border: '1px solid rgba(249,115,22,0.22)' }}
                >
                  <Heart className="w-4.5 h-4.5 text-ember-400" />
                </div>
              </div>
              <p className="text-white/35 font-body text-sm">
                {t('praat.connecting')}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── CHAT iframe — pre-mounted, shown on ready ── */}
        <AnimatePresence>
          {phase === 'ready' && iframeMounted && (
            <motion.div
              key="chat"
              className="absolute inset-0 flex flex-col"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            >
              {/* Context strip above chat */}
              <motion.div
                className="flex-shrink-0 px-5 sm:px-8 py-3 flex items-center gap-3"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}
              >
                <motion.span
                  className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0"
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <p className="text-white/35 font-body text-xs">
                  {t('praat.connected')}
                </p>
              </motion.div>

              {/* Chat iframe — fills remaining space */}
              <div className="flex-1 relative">
                <iframe
                  src={TAWK_EMBED_URL}
                  title={t('praat.iframeTitle')}
                  className="absolute inset-0 w-full h-full"
                  allow="microphone; camera"
                  style={{ border: 'none', background: '#080a0e' }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hidden pre-load iframe (invisible, starts loading connection) */}
        {iframeMounted && phase !== 'ready' && (
          <div className="absolute inset-0 pointer-events-none opacity-0" aria-hidden>
            <iframe
              src={TAWK_EMBED_URL}
              title=""
              className="w-full h-full"
              style={{ border: 'none' }}
              tabIndex={-1}
            />
          </div>
        )}
      </div>

      {/* ── Bottom safe-area footer (intro only) ── */}
      <AnimatePresence>
        {phase === 'intro' && (
          <motion.div
            key="footer"
            className="relative z-20 flex-shrink-0 pb-6 pt-2 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <p className="text-white/15 font-body text-[10px]">
              {t('praat.footer')}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
