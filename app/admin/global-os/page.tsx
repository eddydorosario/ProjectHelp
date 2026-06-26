'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Globe, Building2, Users, ShieldAlert, ShieldCheck,
  CircleAlert as AlertCircle, CircleCheck as CheckCircle2,
  Lock, KeyRound, Database, ArrowUpRight,
} from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import {
  getGlobalOsStats, getOrganizations,
  type GlobalOsStats,
} from '@/lib/global-os';
import type { Organization } from '@/lib/types';

// ─── Warning / OK chips ───────────────────────────────────────────────────────

function StatusChip({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-body font-medium ${
      ok
        ? 'bg-green-500/[0.06] border-green-500/20 text-green-400/85'
        : 'bg-amber-500/[0.07] border-amber-500/25 text-amber-400/90'
    }`}>
      {ok
        ? <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
        : <AlertCircle  className="w-3.5 h-3.5 flex-shrink-0" />
      }
      {label}
    </div>
  );
}

// ─── Stat card ────────────────────────────────────────────────────────────────

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  delay = 0,
}: {
  icon: React.ElementType;
  label: string;
  value: number | string;
  sub?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 flex items-start gap-4"
    >
      <div className="w-10 h-10 rounded-xl bg-help-600/15 border border-help-500/20 flex items-center justify-center flex-shrink-0">
        <Icon className="w-4.5 h-4.5 text-help-400" />
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-heading font-bold text-white leading-none">{value}</p>
        <p className="text-xs font-semibold text-white/45 font-body mt-1">{label}</p>
        {sub && <p className="text-[10px] text-white/22 font-body mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  );
}

// ─── Organization row ─────────────────────────────────────────────────────────

function OrgRow({ org, index }: { org: Organization; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.35, delay: 0.05 * index, ease: [0.22, 1, 0.36, 1] }}
      className="flex items-center justify-between gap-4 py-3 border-b border-white/[0.05] last:border-0"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.07] flex items-center justify-center flex-shrink-0">
          <span className="text-[10px] font-bold text-white/50 font-mono uppercase">{org.country ?? '??'}</span>
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white/80 font-body truncate">{org.name}</p>
          <p className="text-[10px] text-white/28 font-mono mt-0.5">{org.id}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        {org.language && (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-body border border-white/[0.07] text-white/32">
            {org.language}
          </span>
        )}
        {org.website_url && (
          <a
            href={org.website_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-white/22 hover:text-white/55 transition-colors"
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        )}
        <span className={`w-2 h-2 rounded-full flex-shrink-0 ${org.is_active ? 'bg-green-400' : 'bg-white/20'}`} />
      </div>
    </motion.div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function GlobalOsDiagnosticPage() {
  const [stats, setStats]     = useState<GlobalOsStats | null>(null);
  const [orgs, setOrgs]       = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    async function load() {
      try {
        const [s, o] = await Promise.all([getGlobalOsStats(), getOrganizations()]);
        setStats(s);
        setOrgs(o);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Kon data niet laden.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // ── Security warnings derived from audit findings ──
  const warnings = [
    {
      ok: false,
      label: 'Admin authenticatie is PIN-based — Supabase Auth is niet actief',
    },
    {
      ok: false,
      label: 'RLS is uitgeschakeld op `events` tabel — alle rijen zijn publiek leesbaar',
    },
    {
      ok: false,
      label: 'RLS is uitgeschakeld op `gallery_albums` tabel — alle rijen zijn publiek leesbaar',
    },
    {
      ok: false,
      label: '`countries`, `organizations`, `user_profiles` hadden geen lokale migraties (nu toegevoegd)',
    },
    {
      ok: true,
      label: 'Multi-tenancy kolommen aanwezig op stories, events, workshops, gallery_albums',
    },
    {
      ok: true,
      label: '5 organisaties aanwezig in database',
    },
    {
      ok: true,
      label: '28 landen aanwezig in database',
    },
    {
      ok: stats ? stats.user_profiles_count > 0 : false,
      label: stats && stats.user_profiles_count > 0
        ? `${stats.user_profiles_count} gebruikersprofiel(en) aanwezig`
        : 'Geen gebruikersprofielen — user_profiles tabel is leeg',
    },
  ];

  return (
    <AdminShell>
      <div className="p-6 sm:p-8 max-w-5xl mx-auto">
        <AdminPageHeader
          title="Global OS"
          description="Diagnostisch overzicht van de Global OS foundation. Alleen lezen — geen wijzigingen mogelijk."
        />

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 mb-6 px-4 py-3 rounded-xl bg-red-500/[0.08] border border-red-500/20 text-red-400/80 text-sm font-body"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Foundation status header */}
        <div className="flex items-center gap-2 mb-6">
          <div className="w-1.5 h-5 rounded-full bg-help-500" />
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-white/35 font-body">
            Foundation Status
          </p>
        </div>

        {/* Stat cards */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            {[0, 1, 2].map(i => (
              <div key={i} className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 h-24 animate-pulse" />
            ))}
          </div>
        ) : stats ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <StatCard
              icon={Globe}
              label="Landen"
              value={stats.countries_count}
              sub="Actieve landen in database"
              delay={0}
            />
            <StatCard
              icon={Building2}
              label="Organisaties"
              value={stats.organizations_count}
              sub="Project HELP vestigingen"
              delay={0.06}
            />
            <StatCard
              icon={Users}
              label="Gebruikers"
              value={stats.user_profiles_count}
              sub="User profiles (Supabase Auth)"
              delay={0.12}
            />
          </div>
        ) : null}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Security & warnings */}
          <AdminCard>
            <div className="flex items-center gap-2 mb-4">
              <ShieldAlert className="w-4 h-4 text-amber-400/70" />
              <h2 className="text-sm font-semibold text-white/65 font-body">Beveiligingsstatus</h2>
            </div>
            <div className="space-y-2">
              {warnings.map((w, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * i, duration: 0.3 }}
                >
                  <StatusChip ok={w.ok} label={w.label} />
                </motion.div>
              ))}
            </div>
          </AdminCard>

          {/* Organizations */}
          <AdminCard>
            <div className="flex items-center gap-2 mb-4">
              <Building2 className="w-4 h-4 text-white/40" />
              <h2 className="text-sm font-semibold text-white/65 font-body">Organisaties</h2>
              <span className="ml-auto text-[10px] font-body text-white/22 border border-white/[0.07] px-2 py-0.5 rounded-full">
                {orgs.length} actief
              </span>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[0, 1, 2].map(i => (
                  <div key={i} className="h-10 rounded-lg bg-white/[0.03] animate-pulse" />
                ))}
              </div>
            ) : orgs.length === 0 ? (
              <p className="text-sm text-white/25 font-body text-center py-6">Geen organisaties gevonden.</p>
            ) : (
              <div>
                {orgs.map((org, i) => (
                  <OrgRow key={org.id} org={org} index={i} />
                ))}
              </div>
            )}
          </AdminCard>

          {/* Auth status */}
          <AdminCard>
            <div className="flex items-center gap-2 mb-4">
              <KeyRound className="w-4 h-4 text-white/40" />
              <h2 className="text-sm font-semibold text-white/65 font-body">Authenticatie</h2>
            </div>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-amber-500/[0.05] border border-amber-500/15">
                <Lock className="w-4 h-4 text-amber-400/70 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-amber-400/80 font-body">PIN-gebaseerde admin</p>
                  <p className="text-[11px] text-white/32 font-body mt-0.5 leading-snug">
                    De admin gebruikt een client-side PIN (sessionStorage). Supabase Auth is niet actief.
                    Voor Global OS is echte authenticatie vereist zodat per-organisatie toegang geregeld kan worden.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                <Database className="w-4 h-4 text-white/28 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-white/55 font-body">user_profiles tabel</p>
                  <p className="text-[11px] text-white/28 font-body mt-0.5 leading-snug">
                    Tabel aanwezig en gelinkt aan <span className="font-mono text-white/40">auth.users</span>.
                    Bevat velden: role, organization_id, country, can_access_all_countries, permissions (jsonb).
                    Klaar voor gebruik zodra Supabase Auth geactiveerd wordt.
                  </p>
                </div>
              </div>
            </div>
          </AdminCard>

          {/* RLS status */}
          <AdminCard>
            <div className="flex items-center gap-2 mb-4">
              <ShieldCheck className="w-4 h-4 text-white/40" />
              <h2 className="text-sm font-semibold text-white/65 font-body">Row Level Security</h2>
            </div>
            <div className="space-y-2 text-xs font-body">
              {[
                { table: 'stories',          rls: true,  note: 'published=true filter actief' },
                { table: 'workshops',        rls: true,  note: 'published=true filter actief' },
                { table: 'help_wall_posts',  rls: true,  note: 'status=approved filter actief' },
                { table: 'events',           rls: false, note: 'RLS UITGESCHAKELD — alle rijen leesbaar' },
                { table: 'gallery_albums',   rls: false, note: 'RLS UITGESCHAKELD — alle rijen leesbaar' },
                { table: 'countries',        rls: true,  note: 'is_active=true filter actief' },
                { table: 'organizations',    rls: true,  note: 'is_active=true filter actief' },
                { table: 'user_profiles',    rls: true,  note: 'auth.uid() = id filter actief' },
              ].map(row => (
                <div
                  key={row.table}
                  className={`flex items-center justify-between gap-3 px-3 py-2 rounded-lg border ${
                    row.rls
                      ? 'border-white/[0.05] bg-white/[0.015]'
                      : 'border-amber-500/20 bg-amber-500/[0.04]'
                  }`}
                >
                  <span className={`font-mono ${row.rls ? 'text-white/45' : 'text-amber-400/80'}`}>
                    {row.table}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] ${row.rls ? 'text-white/22' : 'text-amber-400/60'}`}>
                      {row.note}
                    </span>
                    <span className={`w-1.5 h-1.5 rounded-full ${row.rls ? 'bg-green-400/70' : 'bg-amber-400'}`} />
                  </div>
                </div>
              ))}
            </div>
          </AdminCard>

        </div>

        {/* Sprint roadmap footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 px-5 py-4 rounded-2xl border border-white/[0.05] bg-white/[0.015]"
        >
          <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-white/22 font-body mb-3">
            Sprint roadmap
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-body">
            <div className="space-y-1">
              <p className="font-semibold text-help-400/70">Sprint 1A — Huidig</p>
              <p className="text-white/28 leading-snug">Foundation tabellen, TypeScript types, diagnostics</p>
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-white/40">Sprint 1B — Volgende</p>
              <p className="text-white/22 leading-snug">Supabase Auth activeren, user_profiles koppelen, RLS per organisatie</p>
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-white/28">Sprint 2</p>
              <p className="text-white/18 leading-snug">Organisatie-switcher in admin, Country Director dashboard, org-gefilterde content</p>
            </div>
          </div>
        </motion.div>

      </div>
    </AdminShell>
  );
}
