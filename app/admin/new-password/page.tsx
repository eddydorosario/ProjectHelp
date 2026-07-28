'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Lock, CircleCheck as CheckCircle, ArrowLeft, CircleAlert as AlertCircle } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { updateNewPassword } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

function classifyError(message: string, t: (key: string) => string): string {
  const msg = message.toLowerCase();
  if (msg.includes('expired') || msg.includes('session_not_found') || msg.includes('session missing')) return t('auth.resetErrorExpired');
  if (msg.includes('invalid') || msg.includes('token') || msg.includes('not found')) return t('auth.resetErrorInvalid');
  if (msg.includes('already') || msg.includes('used')) return t('auth.resetErrorUsed');
  if (msg.includes('network') || msg.includes('fetch') || msg.includes('connection')) return t('auth.resetErrorNetwork');
  return t('auth.resetErrorGeneric');
}

function passwordStrength(pw: string): { score: number; label: string } {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  score = Math.min(score, 4);
  return { score, label: ['—', 'weak', 'fair', 'good', 'strong'][score] };
}

export default function NewPasswordPage() {
  const { t } = useLanguage();
  const router = useRouter();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [hasSession, setHasSession] = useState<boolean | null>(null);

  // Check if we have a valid session from the reset link
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setHasSession(!!data.session);
    });
  }, []);

  const strength = useMemo(() => passwordStrength(password), [password]);
  const strengthLabel = strength.score === 0 ? '' : t(`auth.passwordStrength${strength.label.charAt(0).toUpperCase()}${strength.label.slice(1)}`);
  const strengthColor = ['bg-white/10', 'bg-rose-500', 'bg-amber-500', 'bg-yellow-500', 'bg-emerald-500'][strength.score];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    if (password.length < 8) {
      setError(t('auth.passwordTooShort'));
      return;
    }
    if (password !== confirm) {
      setError(t('auth.passwordMismatch'));
      return;
    }

    setLoading(true);
    setError('');
    const { error: err } = await updateNewPassword(password);
    setLoading(false);

    if (err) {
      setError(classifyError(err, t));
      return;
    }

    setSuccess(true);
  };

  return (
    <div className="min-h-screen bg-[#050709] flex flex-col">
      <div className="flex items-center justify-between px-6 py-5 border-b border-white/6">
        <Link href="/" className="flex items-center gap-2 opacity-70 hover:opacity-100 transition-opacity">
          <Image src="/HELP_LOGO_geel.png" alt="Project HELP" width={80} height={32} className="h-7 w-auto object-contain" />
        </Link>
        <Link href="/" className="text-xs text-white/30 hover:text-white/55 font-body transition-colors">
          {t('nav.home')}
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-8 text-center">
              <div className="flex items-center justify-center gap-3 mb-4">
                <div className="h-px w-8 bg-ember-500/40" />
                <span className="text-xs font-medium tracking-[0.2em] uppercase text-ember-400/50 font-body">
                  Admin
                </span>
                <div className="h-px w-8 bg-ember-500/40" />
              </div>
              <h1 className="font-heading font-bold text-white text-2xl sm:text-3xl tracking-tight mb-2">
                {t('auth.newPasswordTitle')}
              </h1>
              <p className="text-white/35 font-body text-sm">
                {t('auth.newPasswordSubtitle')}
              </p>
            </div>

            <div className="rounded-2xl border border-white/8 bg-white/[0.025] p-6">
              {hasSession === false && !success ? (
                <div className="text-center py-6">
                  <div className="flex items-center justify-center mb-4">
                    <AlertCircle className="w-8 h-8 text-rose-400" />
                  </div>
                  <p className="text-sm text-white/55 font-body leading-relaxed mb-4">
                    {t('auth.resetErrorExpired')}
                  </p>
                  <Link
                    href="/admin/reset-password"
                    className="inline-flex items-center gap-1.5 text-xs text-ember-400 hover:text-ember-300 font-body transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    {t('auth.resetTitle')}
                  </Link>
                </div>
              ) : success ? (
                <div className="text-center py-4">
                  <div className="flex items-center justify-center mb-4">
                    <CheckCircle className="w-8 h-8 text-emerald-400" />
                  </div>
                  <p className="text-sm text-white/60 font-body leading-relaxed mb-6">
                    {t('auth.newPasswordSuccess')}
                  </p>
                  <button
                    onClick={() => router.push('/admin/login')}
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-body font-semibold text-sm transition-all duration-200"
                    style={{
                      background: 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)',
                      color: '#fff',
                      boxShadow: '0 4px 20px rgba(249,115,22,0.15)',
                    }}
                  >
                    {t('auth.goToLogin')}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-white/45 font-body mb-1.5">
                      {t('auth.newPasswordLabel')}
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                      <input
                        type={showPw ? 'text' : 'password'}
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        placeholder="••••••••"
                        autoComplete="new-password"
                        autoFocus
                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl pl-11 pr-11 py-3 text-sm text-white placeholder-white/20 font-body focus:outline-none focus:border-ember-500/50 focus:bg-white/[0.06] transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPw(v => !v)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/55 transition-colors"
                      >
                        {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {password.length > 0 && (
                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-white/8 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${strengthColor}`}
                            style={{ width: `${(strength.score / 4) * 100}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-white/40 font-body min-w-[3rem] text-right">
                          {strengthLabel}
                        </span>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-white/45 font-body mb-1.5">
                      {t('auth.confirmPasswordLabel')}
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                      <input
                        type={showConfirm ? 'text' : 'password'}
                        value={confirm}
                        onChange={e => setConfirm(e.target.value)}
                        placeholder="••••••••"
                        autoComplete="new-password"
                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl pl-11 pr-11 py-3 text-sm text-white placeholder-white/20 font-body focus:outline-none focus:border-ember-500/50 focus:bg-white/[0.06] transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm(v => !v)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/55 transition-colors"
                      >
                        {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {confirm.length > 0 && password !== confirm && (
                      <p className="mt-1.5 text-[11px] text-rose-400 font-body">
                        {t('auth.passwordMismatch')}
                      </p>
                    )}
                  </div>

                  {error && (
                    <p className="text-xs text-rose-400 font-body text-center">{error}</p>
                  )}

                  <button
                    type="submit"
                    disabled={!password || !confirm || loading}
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-body font-semibold text-sm transition-all duration-200 disabled:opacity-40"
                    style={{
                      background: 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)',
                      color: '#fff',
                      boxShadow: '0 4px 20px rgba(249,115,22,0.15)',
                    }}
                  >
                    {loading
                      ? <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                      : <Lock className="w-4 h-4" />
                    }
                    {loading ? t('auth.newPasswordUpdating') : t('auth.newPasswordButton')}
                  </button>
                </form>
              )}
            </div>

            <div className="text-center mt-4">
              <Link
                href="/admin/login"
                className="inline-flex items-center gap-1.5 text-xs text-white/40 hover:text-white/65 font-body transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {t('auth.backToLogin')}
              </Link>
            </div>

            <p className="text-center text-[11px] text-white/15 font-body mt-6">
              Project HELP · Admin environment · Not publicly accessible
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
