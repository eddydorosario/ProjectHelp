'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShieldAlert, LogIn, KeyRound } from 'lucide-react';
import { useAdminAuth } from '@/hooks/useAdminAuth';

interface AdminAuthGuardProps {
  children: React.ReactNode;
  /**
   * When true (default), renders children only when a real Supabase
   * Auth session is present. PIN-only admins see the login wall.
   * When false, any unlocked state (PIN or Auth) is sufficient.
   */
  requireAuth?: boolean;
}

/**
 * Wraps a page body and blocks rendering unless the user has a real
 * Supabase Auth session. Shows a clear login prompt to PIN-only admins.
 * Must be rendered inside AdminShell (AdminPinGate already handles
 * the outer unauthenticated case).
 */
export default function AdminAuthGuard({ children, requireAuth = true }: AdminAuthGuardProps) {
  const { mode, loading } = useAdminAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-5 h-5 rounded-full border-2 border-white/15 border-t-white/50 animate-spin" />
      </div>
    );
  }

  // Auth mode: full access
  if (mode === 'auth') return <>{children}</>;

  // PIN mode or no auth — show blocking wall if auth is required
  if (requireAuth && (mode === 'pin' || mode === 'none')) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] px-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-sm"
        >
          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.04] p-8 text-center">
            {/* Icon */}
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto mb-5">
              <ShieldAlert className="w-7 h-7 text-amber-400/80" />
            </div>

            <h2 className="font-heading font-bold text-white text-lg mb-2">
              Supabase Auth sessie vereist
            </h2>

            <p className="text-white/40 font-body text-sm leading-relaxed mb-2">
              Deze pagina vereist een actieve Supabase Auth-sessie.
            </p>

            {mode === 'pin' && (
              <div className="flex items-center justify-center gap-1.5 mb-6">
                <KeyRound className="w-3.5 h-3.5 text-amber-400/60 flex-shrink-0" />
                <p className="text-amber-400/70 font-body text-xs">
                  Je bent momenteel ingelogd met PIN-code.
                </p>
              </div>
            )}

            {mode !== 'pin' && <div className="mb-6" />}

            <Link
              href="/admin/login"
              className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-help-600 hover:bg-help-500 text-[#050709] font-body font-semibold text-sm transition-all duration-200 hover:shadow-[0_0_20px_rgba(255,209,0,0.15)]"
            >
              <LogIn className="w-4 h-4" />
              Inloggen via Global OS
            </Link>

            <p className="text-white/18 font-body text-xs mt-4 leading-snug">
              Na het inloggen heb je volledige toegang tot deze pagina.
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  return <>{children}</>;
}
