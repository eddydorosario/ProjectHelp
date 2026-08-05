'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { supabase } from '@/lib/supabase';
import { Eye, EyeOff, LogIn, ArrowRight, Shield, Globe } from 'lucide-react';

export default function AdminLoginPage() {
  const { signIn } = useAdminAuth();
  const router = useRouter();

  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  // Support ?redirect= for Super Admin gate
  const redirectTarget = typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search).get('redirect')
    : null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim() || loading) return;
    setLoading(true);
    setError('');
    const { error: err } = await signIn(email.trim(), password.trim());
    if (err) {
      setError('Login failed. Check your email and password.');
      setLoading(false);
      return;
    }

    // Check if this is the user's first login
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const uid = session?.user?.id;
      if (uid) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data: profile } = await (supabase.from('user_profiles') as any)
          .select('first_login_at')
          .eq('id', uid)
          .maybeSingle();

        const isFirstLogin = !profile?.first_login_at;

        if (isFirstLogin) {
          // Mark first login timestamp
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          await (supabase.from('user_profiles') as any)
            .update({ first_login_at: new Date().toISOString(), updated_at: new Date().toISOString() })
            .eq('id', uid);

          // Mark any matching access request as accepted
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          await (supabase as any).rpc('mark_access_request_accepted', { p_email: email.trim().toLowerCase() });

          router.push(redirectTarget || '/admin/start');
          return;
        }
      }
    } catch {
      // If profile check fails, default to /admin
    }

    router.push(redirectTarget || '/admin');
  };

  return (
    <div className="min-h-screen bg-[#050709] flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-white/6">
        <Link href="/" className="flex items-center gap-2 opacity-70 hover:opacity-100 transition-opacity">
          <Image src="/HELP_LOGO_geel.png" alt="Project HELP" width={80} height={32} className="h-7 w-auto object-contain" />
        </Link>
        <Link href="/" className="text-xs text-white/30 hover:text-white/55 font-body transition-colors">
          Back to site
        </Link>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Header */}
            <div className="mb-8 text-center">
              <div className="flex items-center justify-center gap-3 mb-4">
                <div className="h-px w-8 bg-ember-500/40" />
                <span className="text-xs font-medium tracking-[0.2em] uppercase text-ember-400/50 font-body">
                  Admin
                </span>
                <div className="h-px w-8 bg-ember-500/40" />
              </div>
              <h1 className="font-heading font-bold text-white text-2xl sm:text-3xl tracking-tight mb-2">
                Sign in
              </h1>
              <p className="text-white/35 font-body text-sm">
                Project HELP Studio — admin environment
              </p>
            </div>

            {/* ── Section A: Login form ── */}
            <div className="rounded-2xl border border-white/8 bg-white/[0.025] p-6 mb-4">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-6 h-6 rounded-lg bg-ember-500/12 border border-ember-500/20 flex items-center justify-center">
                  <LogIn className="w-3 h-3 text-ember-400" />
                </div>
                <p className="text-sm font-semibold text-white font-heading">Already approved?</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-white/45 font-body mb-1.5">
                    Email address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    autoComplete="email"
                    className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 font-body focus:outline-none focus:border-ember-500/50 focus:bg-white/[0.06] transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white/45 font-body mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPw ? 'text' : 'password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3 pr-11 text-sm text-white placeholder-white/20 font-body focus:outline-none focus:border-ember-500/50 focus:bg-white/[0.06] transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw(v => !v)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/55 transition-colors"
                    >
                      {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <p className="text-xs text-rose-400 font-body text-center">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={!email.trim() || !password.trim() || loading}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-body font-semibold text-sm transition-all duration-200 disabled:opacity-40"
                  style={{
                    background: 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)',
                    color: '#fff',
                    boxShadow: '0 4px 20px rgba(249,115,22,0.15)',
                  }}
                >
                  {loading
                    ? <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    : <LogIn className="w-4 h-4" />
                  }
                  {loading ? 'Signing in…' : 'Sign in'}
                </button>
              </form>

              <div className="text-center mt-4">
                <Link
                  href="/admin/reset-password"
                  className="text-xs text-white/40 hover:text-white/65 font-body transition-colors"
                >
                  Wachtwoord vergeten?
                </Link>
              </div>
            </div>

            {/* ── Divider ── */}
            <div className="flex items-center gap-3 my-4">
              <div className="flex-1 h-px bg-white/6" />
              <span className="text-[11px] text-white/20 font-body">or</span>
              <div className="flex-1 h-px bg-white/6" />
            </div>

            {/* ── Section B: Request access ── */}
            <div className="rounded-2xl border border-white/6 bg-white/[0.015] p-6">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 rounded-lg bg-ocean-500/12 border border-ocean-500/20 flex items-center justify-center">
                  <Globe className="w-3 h-3 text-ocean-400" />
                </div>
                <p className="text-sm font-semibold text-white font-heading">Need access for your country?</p>
              </div>
              <p className="text-xs text-white/30 font-body leading-relaxed mb-4">
                Project HELP is expanding to new countries. Submit a request and Global Admin will review it before creating your account.
              </p>
              <div className="flex items-start gap-2 p-3 rounded-xl bg-white/[0.025] border border-white/6 mb-4">
                <Shield className="w-3.5 h-3.5 text-white/18 mt-0.5 flex-shrink-0" />
                <p className="text-[11px] text-white/22 font-body leading-relaxed">
                  Access is reviewed by Global Admin before approval. No account is created automatically.
                </p>
              </div>
              <Link
                href="/admin/request-access"
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold font-body border border-white/10 text-white/60 hover:text-white/90 hover:border-white/20 hover:bg-white/[0.04] transition-all duration-200"
              >
                Request access
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Footer */}
            <p className="text-center text-[11px] text-white/15 font-body mt-6">
              Project HELP · Admin environment · Not publicly accessible
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
