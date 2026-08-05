'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import type { UserProfile } from '@/lib/types';
import { Shield, ShieldOff, X, Check, Search, UserPlus, UserMinus, Power } from 'lucide-react';

interface AdminUser {
  id: string;
  email: string | null;
  full_name: string | null;
  role: string;
  is_active: boolean;
  created_at: string;
}

export default function SuperAdminAdminsPage() {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<UserProfile[]>([]);
  const [searching, setSearching] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{ type: 'promote' | 'demote' | 'toggle'; user: AdminUser } | null>(null);
  const [processing, setProcessing] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const loadAdmins = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from('user_profiles')
      .select('id, email, full_name, role, is_active, created_at')
      .eq('role', 'super_admin')
      .order('created_at', { ascending: false });
    setAdmins((data as AdminUser[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { loadAdmins(); }, [loadAdmins]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    const { data } = await supabase
      .from('user_profiles')
      .select('*')
      .ilike('email', `%${searchQuery.trim()}%`)
      .neq('role', 'super_admin')
      .limit(10);
    setSearchResults((data as UserProfile[]) ?? []);
    setSearching(false);
  };

  const executeAction = async () => {
    if (!confirmAction) return;
    setProcessing(true);
    const { user, type } = confirmAction;
    const email = user.email ?? '';

    let result: { error: { message: string } | null; data: unknown } | null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rpc = supabase.rpc as any;
    if (type === 'promote') {
      result = await rpc('promote_to_super_admin', { p_target_email: email });
    } else if (type === 'demote') {
      result = await rpc('demote_super_admin', { p_target_email: email });
    } else {
      result = await rpc('toggle_super_admin_active', { p_target_email: email, p_active: !user.is_active });
    }

    setProcessing(false);
    setConfirmAction(null);

    if (result?.error) {
      showToast(result.error.message);
      return;
    }

    const data = result?.data as { ok?: boolean; error?: string } | null;
    if (data?.ok === false) {
      showToast(data.error ?? 'Action failed');
      return;
    }

    showToast(`${type === 'promote' ? 'Promoted' : type === 'demote' ? 'Demoted' : user.is_active ? 'Disabled' : 'Enabled'} successfully`);
    loadAdmins();
    setSearchResults([]);
    setSearchQuery('');
  };

  const activeCount = admins.filter(a => a.is_active).length;

  return (
    <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-4xl">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Shield className="w-5 h-5 text-ember-400" />
          <h1 className="font-heading font-bold text-white text-2xl sm:text-3xl tracking-tight">Super Admins</h1>
        </div>
        <p className="text-white/38 font-body text-sm">Manage who has global Super Admin access.</p>
      </motion.div>

      {/* Current admins */}
      <div className="mb-8">
        <h2 className="text-xs font-medium text-white/40 font-body mb-3 tracking-wide uppercase">
          Current Super Admins ({activeCount} active)
        </h2>
        <div className="space-y-2">
          {loading ? (
            <p className="text-white/30 font-body text-sm">Loading…</p>
          ) : admins.length === 0 ? (
            <p className="text-white/30 font-body text-sm">No Super Admins found.</p>
          ) : admins.map(admin => (
            <div key={admin.id} className="flex items-center justify-between rounded-xl border border-white/6 bg-white/[0.02] px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-white/80 font-body text-sm font-medium truncate">
                  {admin.full_name ?? 'Unknown'}
                  {!admin.is_active && <span className="ml-2 text-xs text-rose-400/60">(disabled)</span>}
                </p>
                <p className="text-white/30 font-body text-xs mt-0.5 truncate">{admin.email}</p>
                <p className="text-white/20 font-body text-xs mt-0.5">
                  Created {new Date(admin.created_at).toLocaleDateString('en-GB')}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => setConfirmAction({ type: 'toggle', user: admin })}
                  disabled={admin.is_active && activeCount <= 1}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-body text-white/60 bg-white/[0.03] hover:bg-white/[0.06] hover:text-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  title={admin.is_active && activeCount <= 1 ? 'Cannot disable the last active Super Admin' : ''}
                >
                  <Power className="w-3 h-3 inline mr-1" />
                  {admin.is_active ? 'Disable' : 'Enable'}
                </button>
                <button
                  onClick={() => setConfirmAction({ type: 'demote', user: admin })}
                  disabled={activeCount <= 1}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-body text-rose-400/70 bg-rose-500/5 hover:bg-rose-500/10 hover:text-rose-400 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  title={activeCount <= 1 ? 'Cannot remove the last Super Admin' : ''}
                >
                  <ShieldOff className="w-3 h-3 inline mr-1" />
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Promote new admin */}
      <div className="rounded-2xl border border-white/6 bg-white/[0.015] p-5">
        <h2 className="text-xs font-medium text-white/40 font-body mb-3 tracking-wide uppercase">
          Promote Existing User to Super Admin
        </h2>
        <p className="text-white/30 font-body text-xs mb-4">
          Search for a registered user by email. Only existing users can be promoted.
        </p>
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            placeholder="Enter email address…"
            className="flex-1 px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-white text-sm font-body focus:border-ember-500/30 focus:outline-none"
          />
          <button
            onClick={handleSearch}
            disabled={searching || !searchQuery.trim()}
            className="px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-white/70 text-sm font-body hover:bg-white/[0.08] transition-colors disabled:opacity-50"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>

        {searchResults.length > 0 && (
          <div className="space-y-2">
            {searchResults.map(user => (
              <div key={user.id} className="flex items-center justify-between rounded-lg border border-white/6 bg-white/[0.02] px-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="text-white/70 font-body text-sm truncate">{user.full_name ?? 'Unknown'}</p>
                  <p className="text-white/30 font-body text-xs truncate">{user.email} · {user.role}</p>
                </div>
                <button
                  onClick={() => setConfirmAction({ type: 'promote', user: { id: user.id, email: user.email, full_name: user.full_name, role: user.role, is_active: user.is_active, created_at: user.created_at } })}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-body text-ember-400 bg-ember-500/10 hover:bg-ember-500/15 transition-colors flex-shrink-0"
                >
                  <UserPlus className="w-3 h-3 inline mr-1" />
                  Promote
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Confirmation modal */}
      <AnimatePresence>
        {confirmAction && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setConfirmAction(null)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative w-full max-w-md rounded-2xl border border-white/8 bg-[#0a0d14] p-6"
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-heading font-semibold text-white text-base">
                  {confirmAction.type === 'promote' ? 'Promote to Super Admin' :
                   confirmAction.type === 'demote' ? 'Remove Super Admin Access' :
                   confirmAction.user.is_active ? 'Disable Super Admin' : 'Enable Super Admin'}
                </h2>
                <button onClick={() => setConfirmAction(null)} className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/10 text-white/50">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-white/50 font-body text-sm mb-6">
                {confirmAction.type === 'promote' ? (
                  <>Are you sure you want to grant Super Admin access to <span className="text-white/80">{confirmAction.user.full_name ?? confirmAction.user.email}</span>? This gives full access to all organizations.</>
                ) : confirmAction.type === 'demote' ? (
                  <>Are you sure you want to remove Super Admin access from <span className="text-white/80">{confirmAction.user.full_name ?? confirmAction.user.email}</span>? They will be set to viewer role.</>
                ) : (
                  <>Are you sure you want to {confirmAction.user.is_active ? 'disable' : 'enable'} Super Admin access for <span className="text-white/80">{confirmAction.user.full_name ?? confirmAction.user.email}</span>?</>
                )}
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => setConfirmAction(null)}
                  className="flex-1 py-2.5 rounded-xl text-sm font-body text-white/60 bg-white/[0.03] border border-white/10 hover:bg-white/[0.06] transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={executeAction}
                  disabled={processing}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all disabled:opacity-50 ${
                    confirmAction.type === 'demote'
                      ? 'bg-gradient-to-r from-rose-600 to-rose-500 text-white'
                      : confirmAction.type === 'promote'
                        ? 'bg-gradient-to-r from-ember-600 to-ember-500 text-white'
                        : 'bg-gradient-to-r from-amber-600 to-amber-500 text-white'
                  }`}
                >
                  {processing ? 'Processing…' : 'Confirm'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#11141c] border border-white/10 text-white/80 text-sm font-body shadow-xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
