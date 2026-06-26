'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { Mail, Lock, LogIn, CircleAlert as AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

export default function AdminLoginPage() {
  const router = useRouter();
  const { signIn, isAuthenticated, loading: authLoading } = useAuth();

  const [email,       setEmail]       = useState('');
  const [password,    setPassword]    = useState('');
  const [showPass,    setShowPass]    = useState(false);
  const [submitting,  setSubmitting]  = useState(false);
  const [error,       setError]       = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  // If already authenticated, redirect immediately
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.replace('/admin/global-os');
    }
  }, [authLoading, isAuthenticated, router]);

  function validate(): boolean {
    const errs: typeof fieldErrors = {};
    if (!email.trim())    errs.email    = 'E-mailadres is verplicht.';
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = 'Voer een geldig e-mailadres in.';
    if (!password.trim()) errs.password = 'Wachtwoord is verplicht.';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setError('');
    setSubmitting(true);
    const { error: signInError } = await signIn(email.trim(), password);
    setSubmitting(false);
    if (signInError) {
      setError('E-mailadres of wachtwoord is onjuist. Probeer opnieuw.');
    } else {
      router.replace('/admin/global-os');
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#050709] flex items-center justify-center">
        <div className="w-5 h-5 rounded-full border-2 border-white/20 border-t-white/60 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050709] flex items-center justify-center px-4">
      {/* Ambient glow */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at 50% 35%, rgba(255,209,0,0.04) 0%, transparent 65%)' }}
      />

      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-sm"
      >
        {/* Logo */}
        <div className="flex justify-center mb-10">
          <Image
            src="/HELP_LOGO_geel.png"
            alt="Project HELP"
            width={100}
            height={40}
            className="h-9 w-auto object-contain opacity-80"
          />
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl p-8">
          <h1 className="font-heading font-bold text-white text-xl tracking-tight mb-1">
            Global OS
          </h1>
          <p className="text-white/35 font-body text-sm mb-8">
            Meld aan met je organisatie-account.
          </p>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">

            {/* Email */}
            <div>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/22 pointer-events-none" />
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setFieldErrors(f => ({ ...f, email: undefined })); }}
                  placeholder="E-mailadres"
                  className={`w-full pl-10 pr-4 py-3.5 rounded-xl bg-white/[0.05] border text-white font-body text-sm placeholder:text-white/22 outline-none transition-all duration-200 ${
                    fieldErrors.email
                      ? 'border-rose-500/50 focus:border-rose-500/70'
                      : 'border-white/[0.09] focus:border-help-500/50'
                  }`}
                />
              </div>
              <AnimatePresence>
                {fieldErrors.email && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-rose-400/80 text-xs font-body mt-1.5 ml-1"
                  >
                    {fieldErrors.email}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Password */}
            <div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/22 pointer-events-none" />
                <input
                  type={showPass ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={e => { setPassword(e.target.value); setFieldErrors(f => ({ ...f, password: undefined })); }}
                  placeholder="Wachtwoord"
                  className={`w-full pl-10 pr-10 py-3.5 rounded-xl bg-white/[0.05] border text-white font-body text-sm placeholder:text-white/22 outline-none transition-all duration-200 ${
                    fieldErrors.password
                      ? 'border-rose-500/50 focus:border-rose-500/70'
                      : 'border-white/[0.09] focus:border-help-500/50'
                  }`}
                />
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setShowPass(v => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/22 hover:text-white/55 transition-colors"
                  aria-label={showPass ? 'Wachtwoord verbergen' : 'Wachtwoord tonen'}
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <AnimatePresence>
                {fieldErrors.password && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-rose-400/80 text-xs font-body mt-1.5 ml-1"
                  >
                    {fieldErrors.password}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Global error */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-rose-500/[0.08] border border-rose-500/20 text-rose-400/85 text-xs font-body"
                >
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-help-600 hover:bg-help-500 disabled:opacity-50 disabled:cursor-not-allowed text-[#050709] font-body font-semibold text-sm transition-all duration-200 hover:shadow-[0_0_24px_rgba(255,209,0,0.18)]"
            >
              {submitting ? (
                <span className="w-4 h-4 rounded-full border-2 border-[#050709]/30 border-t-[#050709]/80 animate-spin" />
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Aanmelden
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer note */}
        <div className="mt-5 space-y-2">
          <p className="text-center text-white/18 font-body text-xs">
            Project HELP · Global OS
          </p>
          <p className="text-center text-white/12 font-body text-[10px] leading-snug">
            Deze inlogpagina is voor Global OS beheerders.
            De reguliere admin gebruikt een PIN-code via <span className="font-mono text-white/20">/admin</span>.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
