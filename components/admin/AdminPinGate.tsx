'use client';

/**
 * Admin access gate.
 *
 * Access to the admin environment requires a real Supabase Auth session.
 * The former shared PIN was compared in the browser, which meant anyone who
 * opened the page source could unlock the admin shell, so it has been removed.
 */

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

interface AdminPinGateProps {
  children: React.ReactNode;
}

export default function AdminPinGate({ children }: AdminPinGateProps) {
  const [status, setStatus] = useState<'loading' | 'authed' | 'anon'>('loading');

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setStatus(data.session ? 'authed' : 'anon');
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setStatus(session ? 'authed' : 'anon');
    });

    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  if (status === 'authed') return <>{children}</>;

  return (
    <div className="min-h-screen bg-[#050709] flex items-center justify-center px-4">
      <div
        className="fixed inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at 50% 40%, rgba(249,115,22,0.04) 0%, transparent 65%)' }}
      />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-sm"
      >
        <div className="flex justify-center mb-10">
          <Image
            src="/HELP_LOGO_geel.png"
            alt="Project HELP"
            width={100}
            height={40}
            className="h-9 w-auto object-contain opacity-80"
          />
        </div>

        <div className="rounded-2xl border border-white/8 bg-white/[0.03] backdrop-blur-xl p-8 text-center">
          <h1 className="font-heading font-bold text-white text-xl mb-1 tracking-tight">
            Admin toegang
          </h1>
          <p className="text-white/35 font-body text-sm mb-8">
            {status === 'loading'
              ? 'Sessie controleren…'
              : 'Meld je aan met je persoonlijke account om verder te gaan.'}
          </p>

          {status === 'anon' && (
            <Link
              href="/admin/login"
              className="block w-full py-3.5 rounded-xl bg-gradient-to-r from-ember-600 to-ember-500 hover:from-ember-500 hover:to-ember-400 text-white text-sm font-semibold transition-all duration-200 shadow-lg shadow-ember-900/30"
            >
              Inloggen
            </Link>
          )}
        </div>

        <p className="text-center text-white/18 font-body text-xs mt-6">
          Project HELP · Beheeromgeving
        </p>
      </motion.div>
    </div>
  );
}
