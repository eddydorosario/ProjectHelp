'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useSuperAdminOrg } from '@/components/super-admin/SuperAdminOrgContext';
import type { UserProfile, UserRole } from '@/lib/types';
import { Users, Shield, ShieldOff, X } from 'lucide-react';

const ROLES: { value: UserRole; label: string }[] = [
  { value: 'super_admin', label: 'Super Admin' },
  { value: 'country_director', label: 'Country Director' },
  { value: 'editor', label: 'Editor' },
  { value: 'viewer', label: 'Viewer' },
];

export default function SuperAdminUsers() {
  const { selectedOrg, organizations } = useSuperAdminOrg();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<UserProfile | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  const orgData = organizations.find(o => o.id === selectedOrg);

  const load = useCallback(async () => {
    if (!selectedOrg) return;
    setLoading(true);
    const { data } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('organization_id', selectedOrg)
      .order('created_at', { ascending: false });
    setUsers((data as unknown as UserProfile[]) ?? []);
    setLoading(false);
  }, [selectedOrg]);

  useEffect(() => { load(); }, [load]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const handleRoleChange = async () => {
    if (!editing || !selectedOrg) return;
    setSaving(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('user_profiles') as any)
      .update({
        role: editing.role,
        is_active: editing.is_active,
        updated_at: new Date().toISOString(),
      })
      .eq('id', editing.id)
      .eq('organization_id', selectedOrg);
    setSaving(false);
    if (error) {
      showToast('Update failed: ' + error.message);
      return;
    }
    showToast('User updated successfully');
    setUsers(prev => prev.map(u => u.id === editing.id ? editing : u));
    setEditing(null);
  };

  if (!selectedOrg) {
    return <div className="px-5 sm:px-8 py-8"><p className="text-white/30 font-body text-sm">Select an organization from the overview first.</p></div>;
  }

  return (
    <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-4xl">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="font-heading font-bold text-white text-2xl sm:text-3xl tracking-tight mb-1">Users</h1>
        <p className="text-white/38 font-body text-sm">{orgData?.name} · {selectedOrg}</p>
      </motion.div>

      {loading ? (
        <p className="text-white/30 font-body text-sm">Loading…</p>
      ) : users.length === 0 ? (
        <p className="text-white/30 font-body text-sm">No users found for this organization.</p>
      ) : (
        <div className="space-y-2">
          {users.map(user => (
            <div key={user.id} className="flex items-center justify-between rounded-xl border border-white/6 bg-white/[0.02] px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-white/80 font-body text-sm font-medium truncate">
                  {user.full_name ?? 'Unknown'}
                  {!user.is_active && <span className="ml-2 text-xs text-rose-400/60">(inactive)</span>}
                </p>
                <p className="text-white/30 font-body text-xs mt-0.5 truncate">{user.email}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className={`px-2.5 py-1 rounded-lg text-xs font-body ${
                  user.role === 'super_admin' ? 'text-ember-400 bg-ember-500/10' :
                  user.role === 'country_director' ? 'text-sky-400 bg-sky-500/10' :
                  user.role === 'editor' ? 'text-teal-400 bg-teal-500/10' :
                  'text-white/40 bg-white/[0.03]'
                }`}>
                  {user.role}
                </span>
                <button
                  onClick={() => setEditing(user)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-body text-white/60 bg-white/[0.03] hover:bg-white/[0.06] hover:text-white transition-colors"
                >
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setEditing(null)} />
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative w-full max-w-md rounded-2xl border border-white/8 bg-[#0a0d14] p-6"
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-heading font-semibold text-white text-base">Edit User</h2>
              <button onClick={() => setEditing(null)} className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/10 text-white/50">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs text-white/40 font-body mb-1">{editing.full_name}</p>
                <p className="text-xs text-white/30 font-body">{editing.email}</p>
              </div>

              <div>
                <label className="block text-xs font-body text-white/40 mb-1.5 tracking-wide uppercase">Role</label>
                <select
                  value={editing.role}
                  onChange={e => setEditing({ ...editing, role: e.target.value as UserRole })}
                  className="w-full px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-white text-sm font-body focus:border-ember-500/30 focus:outline-none"
                >
                  {ROLES.map(r => (
                    <option key={r.value} value={r.value} className="bg-[#0a0d14]">{r.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-body text-white/40 mb-1.5 tracking-wide uppercase">Active</label>
                <button
                  onClick={() => setEditing({ ...editing, is_active: !editing.is_active })}
                  className={`px-4 py-2 rounded-xl text-sm font-body transition-colors ${
                    editing.is_active
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-white/[0.03] text-white/50 border border-white/10'
                  }`}
                >
                  {editing.is_active ? 'Active' : 'Disabled'}
                </button>
              </div>

              <p className="text-xs text-white/30 font-body">
                Organization: <span className="text-white/50">{selectedOrg}</span>
              </p>

              <button
                onClick={handleRoleChange}
                disabled={saving}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-ember-600 to-ember-500 hover:from-ember-500 hover:to-ember-400 text-white text-sm font-semibold transition-all disabled:opacity-50"
              >
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#11141c] border border-white/10 text-white/80 text-sm font-body shadow-xl"
        >
          {toast}
        </motion.div>
      )}
    </div>
  );
}
