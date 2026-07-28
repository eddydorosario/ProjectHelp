'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { Mail, ArrowLeft, CircleCheck as CheckCircle } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { requestPasswordReset } from '@/lib/auth';

export default function ResetPasswordPage() {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || loading) return;
    setLoading(true);
    setError('');
    const { error: err } = await requestPasswordReset(email.trim());
    setLoading(false);
    // Always show success message — never reveal whether email exists
    setSent(true);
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
                {t('auth.resetTitle')}
              </h1>
              <p className="text-white/35 font-body text-sm">
                {t('auth.resetSubtitle')}
              </p>
            </div>

            <div className="rounded-2xl border border-white/8 bg-white/[0.025] p-6">
              {sent ? (
                <div className="text-center py-4">
                  <div className="flex items-center justify-center mb-4">
                    <CheckCircle className="w-8 h-8 text-emerald-400" />
                  </div>
                  <p className="text-sm text-white/60 font-body leading-relaxed">
                    {t('auth.resetSuccess')}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-white/45 font-body mb-1.5">
                      {t('auth.resetEmailLabel')}
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                      <input
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder={t('auth.resetEmailPlaceholder')}
                        autoComplete="email"
                        autoFocus
                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl pl-11 pr-4 py-3 text-sm text-white placeholder-white/20 font-body focus:outline-none focus:border-ember-500/50 focus:bg-white/[0.06] transition-all"
                      />
                    </div>
                  </div>

                  {error && (
                    <p className="text-xs text-rose-400 font-body text-center">{error}</p>
                  )}

                  <button
                    type="submit"
                    disabled={!email.trim() || loading}
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-body font-semibold text-sm transition-all duration-200 disabled:opacity-40"
                    style={{
                      background: 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)',
                      color: '#fff',
                      boxShadow: '0 4px 20px rgba(249,115,22,0.15)',
                    }}
                  >
                    {loading
                      ? <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                      : <Mail className="w-4 h-4" />
                    }
                    {loading ? t('auth.resetSending') : t('auth.resetButton')}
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
