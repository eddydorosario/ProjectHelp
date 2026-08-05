'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useSuperAdminOrg } from '@/components/super-admin/SuperAdminOrgContext';
import type { Organization } from '@/lib/types';
import { X } from 'lucide-react';

export default function SuperAdminSettings() {
  const { selectedOrg, organizations } = useSuperAdminOrg();
  const [org, setOrg] = useState<Organization | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  const orgData = organizations.find(o => o.id === selectedOrg);

  useEffect(() => {
    if (!selectedOrg) return;
    const found = organizations.find(o => o.id === selectedOrg);
    setOrg(found ?? null);
  }, [selectedOrg, organizations]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const handleSave = async () => {
    if (!org || !selectedOrg) return;
    setSaving(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('organizations') as any)
      .update({
        name: org.name,
        contact_email: org.contact_email,
        website_url: org.website_url,
        is_active: org.is_active,
      })
      .eq('id', selectedOrg);
    setSaving(false);
    if (error) {
      showToast('Update failed: ' + error.message);
      return;
    }
    showToast('Organization updated');
  };

  if (!selectedOrg || !org) {
    return <div className="px-5 sm:px-8 py-8"><p className="text-white/30 font-body text-sm">Select an organization from the overview first.</p></div>;
  }

  return (
    <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-2xl">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="font-heading font-bold text-white text-2xl sm:text-3xl tracking-tight mb-1">Organization Settings</h1>
        <p className="text-white/38 font-body text-sm">{orgData?.name} · {selectedOrg}</p>
      </motion.div>

      <div className="space-y-5 rounded-2xl border border-white/6 bg-white/[0.015] p-6">
        <div>
          <label className="block text-xs font-body text-white/40 mb-1.5 tracking-wide uppercase">Organization ID</label>
          <p className="text-white/50 font-body text-sm">{org.id}</p>
        </div>

        <div>
          <label className="block text-xs font-body text-white/40 mb-1.5 tracking-wide uppercase">Name</label>
          <input
            type="text"
            value={org.name}
            onChange={e => setOrg({ ...org, name: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-white text-sm font-body focus:border-ember-500/30 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-body text-white/40 mb-1.5 tracking-wide uppercase">Country</label>
          <p className="text-white/50 font-body text-sm">{org.country}</p>
        </div>

        <div>
          <label className="block text-xs font-body text-white/40 mb-1.5 tracking-wide uppercase">Language</label>
          <p className="text-white/50 font-body text-sm">{org.language}</p>
        </div>

        <div>
          <label className="block text-xs font-body text-white/40 mb-1.5 tracking-wide uppercase">Website URL</label>
          <input
            type="text"
            value={org.website_url ?? ''}
            onChange={e => setOrg({ ...org, website_url: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-white text-sm font-body focus:border-ember-500/30 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-body text-white/40 mb-1.5 tracking-wide uppercase">Contact Email</label>
          <input
            type="text"
            value={org.contact_email ?? ''}
            onChange={e => setOrg({ ...org, contact_email: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-white text-sm font-body focus:border-ember-500/30 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-body text-white/40 mb-1.5 tracking-wide uppercase">Active</label>
          <button
            onClick={() => setOrg({ ...org, is_active: !org.is_active })}
            className={`px-4 py-2 rounded-xl text-sm font-body transition-colors ${
              org.is_active
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                : 'bg-white/[0.03] text-white/50 border border-white/10'
            }`}
          >
            {org.is_active ? 'Active' : 'Inactive'}
          </button>
        </div>

        <div>
          <label className="block text-xs font-body text-white/40 mb-1.5 tracking-wide uppercase">Created</label>
          <p className="text-white/50 font-body text-sm">{new Date(org.created_at).toLocaleString('en-GB')}</p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-ember-600 to-ember-500 hover:from-ember-500 hover:to-ember-400 text-white text-sm font-semibold transition-all disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>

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
