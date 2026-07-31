'use client';

/**
 * IDE admin access gate.
 *
 * Requires a real Supabase Auth session. The former shared PIN was compared in
 * the browser, so anyone reading the page source could unlock this area.
 */

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export async function ideAdminLogout() {
  await supabase.auth.signOut();
  window.location.href = '/admin/login';
}

export default function IdeAdminPinGate({ children }: { children: React.ReactNode }) {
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
    <div className="ide-ap-root">
      <div className="ide-ap-bg" />
      <motion.div
        className="ide-ap-glow"
        animate={{ opacity: [0.4, 0.8, 0.4] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="ide-ap-wrap"
      >
        <div className="ide-ap-logo">
          <span className="ide-ap-logo-text">IDE</span>
          <span className="ide-ap-logo-sub">Admin</span>
        </div>

        <div className="ide-ap-card">
          <h1 className="ide-ap-title">Toegang vereist</h1>
          <p className="ide-ap-body">
            {status === 'loading'
              ? 'Sessie controleren…'
              : 'Meld je aan met je persoonlijke account om verder te gaan.'}
          </p>

          {status === 'anon' && (
            <Link href="/admin/login" className="ide-ap-btn" style={{ display: 'block', textAlign: 'center' }}>
              Inloggen
            </Link>
          )}
        </div>

        <p className="ide-ap-footer">IDE Outreach Platform · Project HELP</p>
      </motion.div>
    </div>
  );
}
