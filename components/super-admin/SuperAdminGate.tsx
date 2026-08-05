'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import type { UserProfile } from '@/lib/types';

export default function SuperAdminGate({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<'loading' | 'authed' | 'denied' | 'anon'>('loading');
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    let active = true;

    async function check() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!active) return;
      if (!session?.user) {
        setStatus('anon');
        return;
      }

      const { data } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', session.user.id)
        .maybeSingle();

      if (!active) return;

      const p = data as unknown as UserProfile | null;
      setProfile(p);

      if (p?.role === 'super_admin' && p.is_active) {
        setStatus('authed');
      } else {
        setStatus('denied');
      }
    }

    check();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      check();
    });

    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-[#050709] flex items-center justify-center">
        <p className="text-white/30 font-body text-sm">Checking access…</p>
      </div>
    );
  }

  if (status === 'anon') {
    return (
      <div className="min-h-screen bg-[#050709] flex items-center justify-center px-4">
        <div className="fixed inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 50% 40%, rgba(249,115,22,0.04) 0%, transparent 65%)' }} />
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-sm"
        >
          <div className="flex justify-center mb-10">
            <Image src="/HELP_LOGO_geel.png" alt="Project HELP" width={100} height={40}
              className="h-9 w-auto object-contain opacity-80" />
          </div>
          <div className="rounded-2xl border border-white/8 bg-white/[0.03] backdrop-blur-xl p-8 text-center">
            <h1 className="font-heading font-bold text-white text-xl mb-1 tracking-tight">
              Super Admin Access
            </h1>
            <p className="text-white/35 font-body text-sm mb-8">
              Sign in with your Super Admin account to continue.
            </p>
            <Link
              href="/admin/login?redirect=/super-admin"
              className="block w-full py-3.5 rounded-xl bg-gradient-to-r from-ember-600 to-ember-500 hover:from-ember-500 hover:to-ember-400 text-white text-sm font-semibold transition-all duration-200 shadow-lg shadow-ember-900/30"
            >
              Sign In
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  if (status === 'denied') {
    return (
      <div className="min-h-screen bg-[#050709] flex items-center justify-center px-4">
        <div className="w-full max-w-md text-center">
          <div className="flex justify-center mb-6">
            <Image src="/HELP_LOGO_geel.png" alt="Project HELP" width={80} height={32}
              className="h-7 w-auto object-contain opacity-60" />
          </div>
          <div className="rounded-2xl border border-rose-500/15 bg-rose-500/[0.03] p-8">
            <h1 className="font-heading font-bold text-white text-lg mb-2">Access Denied</h1>
            <p className="text-white/40 font-body text-sm mb-6">
              Your account does not have Super Admin permissions.
              {profile?.email && ` Signed in as ${profile.email}.`}
            </p>
            <Link href="/" className="text-ember-400/70 hover:text-ember-400 text-sm font-body transition-colors">
              Back to website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
