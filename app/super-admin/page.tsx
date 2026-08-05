'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useSuperAdminOrg } from '@/components/super-admin/SuperAdminOrgContext';
import type { Organization } from '@/lib/types';
import { Globe, Users, BookOpen, CalendarDays, Images, Check, X, ChevronDown } from 'lucide-react';

interface OrgStats {
  users: number;
  stories: number;
  workshops: number;
  gallery: number;
}

export default function SuperAdminOverview() {
  const { organizations, selectedOrg, setSelectedOrg, loading } = useSuperAdminOrg();
  const [stats, setStats] = useState<Record<string, OrgStats>>({});
  const [statsLoading, setStatsLoading] = useState(true);
  const [orgDropdown, setOrgDropdown] = useState(false);

  useEffect(() => {
    async function loadStats() {
      if (organizations.length === 0) return;
      setStatsLoading(true);
      const result: Record<string, OrgStats> = {};

      for (const org of organizations) {
        const [usersRes, storiesRes, workshopsRes, galleryRes] = await Promise.all([
          supabase.from('user_profiles').select('id', { count: 'exact', head: true }).eq('organization_id', org.id),
          supabase.from('stories').select('id', { count: 'exact', head: true }).eq('organization_id', org.id),
          supabase.from('workshops').select('id', { count: 'exact', head: true }).eq('organization_id', org.id),
          supabase.from('gallery_albums').select('id', { count: 'exact', head: true }).eq('organization_id', org.id),
        ]);
        result[org.id] = {
          users: usersRes.count ?? 0,
          stories: storiesRes.count ?? 0,
          workshops: workshopsRes.count ?? 0,
          gallery: galleryRes.count ?? 0,
        };
      }
      setStats(result);
      setStatsLoading(false);
    }
    loadStats();
  }, [organizations]);

  const selectedOrgData = organizations.find(o => o.id === selectedOrg);

  return (
    <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-5xl">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="mb-8"
      >
        <div className="flex items-center gap-3 mb-3">
          <div className="h-px w-8 bg-ember-500/40" />
          <span className="text-xs font-medium tracking-[0.2em] uppercase text-ember-400/50 font-body">
            Global Control Panel
          </span>
        </div>
        <h1 className="font-heading font-bold text-white text-3xl sm:text-4xl tracking-tight mb-2">
          Super Admin Overview
        </h1>
        <p className="text-white/38 font-body text-sm max-w-md">
          Manage all Project HELP country organizations from one place.
        </p>
      </motion.div>

      {/* Organization selector */}
      <div className="mb-8">
        <label className="block text-xs font-medium text-white/40 font-body mb-2 tracking-wide uppercase">
          Select Organization
        </label>
        <div className="relative max-w-xs">
          <button
            onClick={() => setOrgDropdown(!orgDropdown)}
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-white/10 bg-white/[0.03] text-white text-sm font-body hover:border-white/20 transition-colors"
          >
            <span className="truncate">
              {selectedOrgData ? `${selectedOrgData.name} (${selectedOrgData.country})` : 'Choose an organization…'}
            </span>
            <ChevronDown className={`w-4 h-4 text-white/40 transition-transform ${orgDropdown ? 'rotate-180' : ''}`} />
          </button>
          {orgDropdown && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15 }}
              className="absolute z-50 mt-1 w-full rounded-xl border border-white/10 bg-[#0a0d14] shadow-xl overflow-hidden max-h-64 overflow-y-auto"
            >
              {organizations.map(org => (
                <button
                  key={org.id}
                  onClick={() => { setSelectedOrg(org.id); setOrgDropdown(false); }}
                  className={`w-full flex items-center justify-between px-4 py-3 text-sm font-body transition-colors hover:bg-white/[0.04] ${
                    selectedOrg === org.id ? 'text-ember-400 bg-ember-500/5' : 'text-white/70'
                  }`}
                >
                  <span className="truncate">{org.name}</span>
                  <span className="text-xs text-white/30">{org.country}</span>
                </button>
              ))}
            </motion.div>
          )}
        </div>
      </div>

      {/* Organizations table */}
      <div className="rounded-2xl border border-white/6 bg-white/[0.015] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm font-body">
            <thead>
              <tr className="border-b border-white/6 text-white/40 text-xs uppercase tracking-wide">
                <th className="text-left px-4 py-3 font-medium">Organization</th>
                <th className="text-left px-4 py-3 font-medium">Country</th>
                <th className="text-left px-4 py-3 font-medium">Language</th>
                <th className="text-left px-4 py-3 font-medium">Website</th>
                <th className="text-center px-4 py-3 font-medium">Status</th>
                <th className="text-center px-4 py-3 font-medium">Users</th>
                <th className="text-center px-4 py-3 font-medium">Stories</th>
                <th className="text-center px-4 py-3 font-medium">Workshops</th>
                <th className="text-center px-4 py-3 font-medium">Gallery</th>
                <th className="text-left px-4 py-3 font-medium">Created</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={10} className="px-4 py-8 text-center text-white/30">Loading…</td></tr>
              ) : organizations.length === 0 ? (
                <tr><td colSpan={10} className="px-4 py-8 text-center text-white/30">No organizations found</td></tr>
              ) : organizations.map((org, i) => {
                const s = stats[org.id] ?? { users: 0, stories: 0, workshops: 0, gallery: 0 };
                return (
                  <motion.tr
                    key={org.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className={`border-b border-white/4 hover:bg-white/[0.02] transition-colors cursor-pointer ${
                      selectedOrg === org.id ? 'bg-ember-500/5' : ''
                    }`}
                    onClick={() => setSelectedOrg(org.id)}
                  >
                    <td className="px-4 py-3 text-white/80 font-medium">{org.name}</td>
                    <td className="px-4 py-3 text-white/50">{org.country}</td>
                    <td className="px-4 py-3 text-white/50">{org.language}</td>
                    <td className="px-4 py-3 text-white/40 text-xs truncate max-w-[160px]">{org.website_url}</td>
                    <td className="px-4 py-3 text-center">
                      {org.is_active ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 text-xs">
                          <Check className="w-3 h-3" /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-rose-400 text-xs">
                          <X className="w-3 h-3" /> Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center text-white/60">{statsLoading ? '…' : s.users}</td>
                    <td className="px-4 py-3 text-center text-white/60">{statsLoading ? '…' : s.stories}</td>
                    <td className="px-4 py-3 text-center text-white/60">{statsLoading ? '…' : s.workshops}</td>
                    <td className="px-4 py-3 text-center text-white/60">{statsLoading ? '…' : s.gallery}</td>
                    <td className="px-4 py-3 text-white/40 text-xs">
                      {new Date(org.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected org quick info */}
      {selectedOrgData && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 rounded-2xl border border-ember-500/15 bg-ember-500/[0.03] p-5"
        >
          <h3 className="font-heading font-semibold text-white text-sm mb-3">
            Selected: {selectedOrgData.name}
          </h3>
          <p className="text-white/40 font-body text-xs mb-4">
            Use the sidebar to manage this organization's stories, workshops, gallery, users and settings.
          </p>
          <div className="flex flex-wrap gap-2">
            <a href="/super-admin/stories" className="px-3 py-1.5 rounded-lg text-xs font-body bg-white/[0.04] border border-white/8 text-white/60 hover:text-white hover:border-white/15 transition-colors">
              Stories
            </a>
            <a href="/super-admin/workshops" className="px-3 py-1.5 rounded-lg text-xs font-body bg-white/[0.04] border border-white/8 text-white/60 hover:text-white hover:border-white/15 transition-colors">
              Workshops
            </a>
            <a href="/super-admin/gallery" className="px-3 py-1.5 rounded-lg text-xs font-body bg-white/[0.04] border border-white/8 text-white/60 hover:text-white hover:border-white/15 transition-colors">
              Gallery
            </a>
            <a href="/super-admin/users" className="px-3 py-1.5 rounded-lg text-xs font-body bg-white/[0.04] border border-white/8 text-white/60 hover:text-white hover:border-white/15 transition-colors">
              Users
            </a>
            <a href="/super-admin/settings" className="px-3 py-1.5 rounded-lg text-xs font-body bg-white/[0.04] border border-white/8 text-white/60 hover:text-white hover:border-white/15 transition-colors">
              Settings
            </a>
          </div>
        </motion.div>
      )}
    </div>
  );
}
