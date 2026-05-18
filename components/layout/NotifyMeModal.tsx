'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, ArrowRight, Check, CircleAlert as AlertCircle } from 'lucide-react';
import { LOCALE_FLAGS, LOCALE_LABELS, type Locale } from '@/lib/i18n/config';
import { usePathname } from 'next/navigation';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

const COPY = {
  en: {
    eyebrow:     'English waitlist',
    headline:    'Get notified when the\nEnglish version launches',
    body:        "We'll send you one email the moment the full English version of Project HELP goes live.",
    placeholder: 'your@email.com',
    cta:         'Notify me',
    sending:     'Signing up…',
    success_h:   "You're on the list!",
    success_b:   "We'll email you the moment the English version of Project HELP is live. Check your inbox for a confirmation.",
    error_dup:   "You're already on this list.",
    error_gen:   'Something went wrong. Please try again.',
    label:       'Email address',
    privacy:     'No spam. One email when we launch.',
  },
  pt: {
    eyebrow:     'Lista de espera em português',
    headline:    'Seja notificado quando a\nversão em português for lançada',
    body:        'Enviaremos um e-mail assim que a versão completa em português do Project HELP estiver disponível.',
    placeholder: 'seu@email.com',
    cta:         'Me notificar',
    sending:     'Inscrevendo…',
    success_h:   'Você está na lista!',
    success_b:   'Enviaremos um e-mail quando a versão em português do Project HELP estiver disponível. Verifique sua caixa de entrada para a confirmação.',
    error_dup:   'Você já está nesta lista.',
    error_gen:   'Algo deu errado. Por favor, tente novamente.',
    label:       'Endereço de e-mail',
    privacy:     'Sem spam. Um e-mail quando lançarmos.',
  },
} as const;

interface Props {
  locale: Locale;
  open: boolean;
  onClose: () => void;
}

export default function NotifyMeModal({ locale, open, onClose }: Props) {
  const pathname = usePathname();
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const copy = COPY[locale as keyof typeof COPY];

  // Focus input when modal opens, reset state on close
  useEffect(() => {
    if (open) {
      setState('idle');
      setEmail('');
      setErrorMsg('');
      setTimeout(() => inputRef.current?.focus(), 200);
    }
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!copy) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) return;
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrorMsg(locale === 'pt' ? 'Endereço de e-mail inválido.' : 'Invalid email address.');
      setState('error');
      return;
    }
    setState('sending');
    setErrorMsg('');
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/send-language-waitlist`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          language: locale,
          page_url: pathname,
          source: 'coming_soon_overlay',
          _hp: honeypot,
        }),
      });
      const data = await res.json();
      if (!res.ok && !data.ok) throw new Error(data.error ?? 'error');
      setState('success');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setErrorMsg(msg.includes('duplicate') || msg.includes('already') ? copy.error_dup : copy.error_gen);
      setState('error');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Scrim — sits above the coming-soon overlay (z-62) */}
          <motion.div
            className="fixed inset-0 z-[62] bg-black/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            className="fixed inset-0 z-[63] flex items-center justify-center p-5 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="relative w-full max-w-sm pointer-events-auto"
              initial={{ opacity: 0, y: 28, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.97 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Ambient glow */}
              <div
                className="absolute -inset-16 pointer-events-none rounded-full"
                style={{
                  background: 'radial-gradient(ellipse at 50% 50%, rgba(249,115,22,0.15) 0%, transparent 65%)',
                  filter: 'blur(32px)',
                }}
              />

              <div
                className="relative rounded-3xl border border-white/10 overflow-hidden"
                style={{
                  background: 'linear-gradient(160deg, rgba(13,15,22,0.98) 0%, rgba(9,11,17,0.99) 100%)',
                  boxShadow: '0 40px 100px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04) inset',
                }}
              >
                {/* Top line */}
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-ember-500/50 to-transparent" />

                {/* Close */}
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 w-8 h-8 rounded-xl bg-white/[0.04] border border-white/8 flex items-center justify-center text-white/35 hover:text-white/70 hover:bg-white/[0.08] transition-all duration-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>

                <div className="px-7 pt-8 pb-7">
                  <AnimatePresence mode="wait">
                    {state === 'success' ? (
                      /* ── Success state ── */
                      <motion.div
                        key="success"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.35 }}
                        className="text-center py-4"
                      >
                        <motion.div
                          initial={{ scale: 0.5, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ delay: 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                          className="flex justify-center mb-5"
                        >
                          <div
                            className="w-14 h-14 rounded-2xl flex items-center justify-center"
                            style={{
                              background: 'linear-gradient(135deg, rgba(16,185,129,0.2), rgba(16,185,129,0.08))',
                              border: '1px solid rgba(16,185,129,0.25)',
                              boxShadow: '0 0 40px rgba(16,185,129,0.12)',
                            }}
                          >
                            <Check className="w-6 h-6 text-emerald-400" />
                          </div>
                        </motion.div>
                        <h3 className="font-heading font-bold text-white text-lg mb-2">{copy.success_h}</h3>
                        <p className="text-white/45 font-body text-sm leading-[1.75]">{copy.success_b}</p>
                        <button
                          onClick={onClose}
                          className="mt-6 w-full py-2.5 rounded-xl text-sm font-medium text-white/50 border border-white/8 hover:text-white/75 hover:border-white/15 transition-all duration-200 font-body"
                        >
                          {locale === 'pt' ? 'Fechar' : 'Close'}
                        </button>
                      </motion.div>
                    ) : (
                      /* ── Form state ── */
                      <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        {/* Icon + eyebrow */}
                        <div className="flex items-center gap-3 mb-5">
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-xl"
                            style={{
                              background: 'linear-gradient(135deg, rgba(249,115,22,0.15), rgba(249,115,22,0.07))',
                              border: '1px solid rgba(249,115,22,0.22)',
                            }}
                          >
                            {LOCALE_FLAGS[locale]}
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-ember-400/70 font-body">{copy.eyebrow}</p>
                            <p className="text-white/30 font-body text-xs">{LOCALE_LABELS[locale]}</p>
                          </div>
                        </div>

                        <h2
                          className="font-heading font-bold text-white mb-3 whitespace-pre-line"
                          style={{ fontSize: 'clamp(1.1rem, 4vw, 1.3rem)', lineHeight: 1.25, letterSpacing: '-0.02em' }}
                        >
                          {copy.headline}
                        </h2>
                        <p className="text-white/40 font-body text-sm leading-[1.7] mb-6">{copy.body}</p>

                        <form onSubmit={handleSubmit} noValidate>
                          {/* Honeypot */}
                          <input
                            type="text"
                            name="_hp"
                            value={honeypot}
                            onChange={e => setHoneypot(e.target.value)}
                            tabIndex={-1}
                            autoComplete="off"
                            aria-hidden="true"
                            style={{ position: 'absolute', opacity: 0, pointerEvents: 'none', height: 0, width: 0 }}
                          />

                          <div className="mb-4">
                            <label className="block text-xs font-medium text-white/35 font-body mb-1.5 tracking-wide">
                              {copy.label}
                            </label>
                            <div className="relative">
                              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/20 pointer-events-none" />
                              <input
                                ref={inputRef}
                                type="email"
                                value={email}
                                onChange={e => { setEmail(e.target.value); if (state === 'error') setState('idle'); }}
                                placeholder={copy.placeholder}
                                autoComplete="email"
                                required
                                className="w-full bg-white/[0.04] border border-white/10 rounded-xl pl-9 pr-4 py-3 text-white font-body text-sm placeholder:text-white/20 outline-none focus:border-ember-500/40 focus:bg-white/[0.06] transition-all duration-200"
                              />
                            </div>
                            <AnimatePresence>
                              {state === 'error' && errorMsg && (
                                <motion.p
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  className="flex items-center gap-1.5 text-rose-400 text-xs font-body mt-1.5"
                                >
                                  <AlertCircle className="w-3 h-3 flex-shrink-0" />
                                  {errorMsg}
                                </motion.p>
                              )}
                            </AnimatePresence>
                          </div>

                          <button
                            type="submit"
                            disabled={state === 'sending' || !email.trim()}
                            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-semibold text-white transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                            style={{
                              background: state === 'sending'
                                ? 'rgba(249,115,22,0.5)'
                                : 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)',
                              boxShadow: state === 'sending' ? 'none' : '0 4px 20px rgba(249,115,22,0.25)',
                            }}
                          >
                            {state === 'sending' ? (
                              <>
                                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                                </svg>
                                {copy.sending}
                              </>
                            ) : (
                              <>
                                {copy.cta}
                                <ArrowRight className="w-4 h-4" />
                              </>
                            )}
                          </button>

                          <p className="text-center text-[11px] text-white/20 font-body mt-3">{copy.privacy}</p>
                        </form>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
