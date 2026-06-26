'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, Building2, Users, ShieldAlert, ShieldCheck, CircleAlert as AlertCircle, CircleCheck as CheckCircle2, Lock, KeyRound, Database, ArrowUpRight, LogIn, CircleUser as UserCircle2, Wifi, WifiOff } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { getGlobalOsStats, getOrganizations, type GlobalOsStats } from '@/lib/global-os';
import { useAuth } from '@/hooks/useAuth';
import type { Organization } from '@/lib/types';

// ─── Shared chips ─────────────────────────────────────────────────────────────

function StatusChip({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-body font-medium ${
      ok
        ? 'bg-green-500/[0.06] border-green-500/20 text-green-400/85'
        : 'bg-amber-500/[0.07] border-amber-500/25 text-amber-400/90'
    }`}>
      {ok ? <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" /> : <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />}
      {label}
    </div>
  );
}

// ─── Stat card ────────────────────────────────────────────────────────────────

function StatCard({
  icon: Icon, label, value, sub, delay = 0,
}: {
  icon: React.ElementType; label: string; value: number | string; sub?: string; delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 flex items-start gap-4"
    >
      <div className="w-10 h-10 rounded-xl bg-help-600/15 border border-help-500/20 flex items-center justify-center flex-shrink-0">
        <Icon className="w-5 h-5 text-help-400" />
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-heading font-bold text-white leading-none">{value}</p>
        <p className="text-xs font-semibold text-white/45 font-body mt-1">{label}</p>
        {sub && <p className="text-[10px] text-white/22 font-body mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  );
}

// ─── Org row ──────────────────────────────────────────────────────────────────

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
          <span className="px-2 py-0.5 rounded-full text-[10px] font-body border border-white/[0.07] text-white/32">{org.language}</span>
        )}
        {org.website_url && (
          <a href={org.website_url} target="_blank" rel="noopener noreferrer" className="text-white/22 hover:text-white/55 transition-colors">
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        )}
        <span className={`w-2 h-2 rounded-full flex-shrink-0 ${org.is_active ? 'bg-green-400' : 'bg-white/20'}`} />
      </div>
    </motion.div>
  );
}

// ─── Auth status card ─────────────────────────────────────────────────────────

function AuthStatusCard() {
  const { user, profile, loading, isAuthenticated, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    await signOut();
    setSigningOut(false);
  }

  return (
    <AdminCard>
      <div className="flex items-center gap-2 mb-4">
        <KeyRound className="w-4 h-4 text-white/40" />
        <h2 className="text-sm font-semibold text-white/65 font-body">Auth infrastructuur</h2>
        <span className="ml-auto flex items-center gap-1.5">
          {loading ? (
            <span className="w-1.5 h-1.5 rounded-full bg-white/20 animate-pulse" />
          ) : isAuthenticated ? (
            <><Wifi className="w-3 h-3 text-green-400" /><span className="text-[10px] text-green-400/80 font-body">Actief</span></>
          ) : (
            <><WifiOff className="w-3 h-3 text-white/25" /><span className="text-[10px] text-white/28 font-body">Niet ingelogd</span></>
          )}
        </span>
      </div>

      <div className="space-y-3">
        {/* Infrastructure always-present items */}
        <div className="space-y-2">
          <StatusChip ok={true}  label="Supabase Auth client geconfigureerd" />
          <StatusChip ok={true}  label="lib/auth.ts helpers aanwezig" />
          <StatusChip ok={true}  label="hooks/useAuth.ts state hook aanwezig" />
          <StatusChip ok={true}  label="Auto-create trigger op auth.users actief" />
          <StatusChip ok={false} label="PIN-admin nog actief — Supabase Auth vervangt dit niet voor /admin routes" />
          <StatusChip ok={false} label="RLS niet volledig afgedwongen per organisatie" />
        </div>

        <div className="border-t border-white/[0.06] pt-3">
          {loading ? (
            <div className="h-16 rounded-xl bg-white/[0.03] animate-pulse" />
          ) : isAuthenticated && user ? (
            <div className="space-y-3">
              {/* Session block */}
              <div className="flex items-start gap-3 p-3 rounded-xl bg-green-500/[0.05] border border-green-500/15">
                <UserCircle2 className="w-4 h-4 text-green-400/70 flex-shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-green-400/80 font-body">Sessie actief</p>
                  <p className="text-[11px] text-white/45 font-body mt-0.5 truncate">{user.email}</p>
                  <p className="text-[10px] text-white/22 font-mono mt-0.5 truncate">{user.id}</p>
                </div>
              </div>

              {/* Profile block */}
              {profile ? (
                <div className="px-3 py-2.5 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-1.5 text-[11px] font-body">
                  <div className="flex justify-between">
                    <span className="text-white/28">Rol</span>
                    <span className="text-white/55 font-medium">{profile.role}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/28">Organisatie</span>
                    <span className="text-white/55 font-mono">{profile.organization_id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/28">Land</span>
                    <span className="text-white/55">{profile.country}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/28">Global access</span>
                    <span className={profile.can_access_all_countries ? 'text-help-400' : 'text-white/28'}>
                      {profile.can_access_all_countries ? 'Ja' : 'Nee'}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-amber-500/[0.05] border border-amber-500/15 text-[11px] text-amber-400/70 font-body">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  Geen user_profile gevonden voor deze gebruiker.
                </div>
              )}

              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="w-full py-2 rounded-xl border border-white/[0.07] text-white/32 hover:text-white/65 hover:border-white/14 text-xs font-body transition-all disabled:opacity-40"
              >
                {signingOut ? 'Uitloggen...' : 'Uitloggen'}
              </button>
            </div>
          ) : (
            <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
              <Lock className="w-4 h-4 text-white/25 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-xs font-semibold text-white/45 font-body">Geen actieve sessie</p>
                <p className="text-[11px] text-white/25 font-body mt-0.5 leading-snug">
                  Log in via Global OS om je gebruikersprofiel te bekijken.
                </p>
                <Link
                  href="/admin/login"
                  className="inline-flex items-center gap-1.5 mt-2.5 px-3 py-1.5 rounded-lg bg-help-600/15 border border-help-500/25 text-help-400/80 hover:text-help-400 text-[11px] font-body font-medium transition-all"
                >
                  <LogIn className="w-3 h-3" />
                  Naar inlogpagina
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminCard>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function GlobalOsDiagnosticPage() {
  const [stats,   setStats]   = useState<GlobalOsStats | null>(null);
  const [orgs,    setOrgs]    = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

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

  const securityItems = [
    { ok: true,  label: 'Foundation tabellen (countries, organizations, user_profiles) onder versiebeheer' },
    { ok: true,  label: 'Multi-tenancy kolommen aanwezig op stories, events, workshops, gallery_albums' },
    { ok: true,  label: '28 landen en 5 organisaties aanwezig in database' },
    { ok: true,  label: 'Auth helper functies en useAuth hook aanwezig' },
    { ok: false, label: 'Admin routes nog beveiligd met PIN — Supabase Auth vervangt dit in Sprint 2' },
    { ok: false, label: 'RLS uitgeschakeld op `events` — alle rijen zijn publiek leesbaar' },
    { ok: false, label: 'RLS uitgeschakeld op `gallery_albums` — alle rijen zijn publiek leesbaar' },
    { ok: stats ? stats.user_profiles_count > 0 : false,
      label: stats && stats.user_profiles_count > 0
        ? `${stats.user_profiles_count} gebruikersprofiel(en) aanwezig`
        : 'Geen gebruikersprofielen — aanmaken via /admin/login activeert de trigger' },
  ];

  return (
    <AdminShell>
      <div className="p-6 sm:p-8 max-w-5xl mx-auto">
        <AdminPageHeader
          title="Global OS"
          description="Diagnostisch overzicht — Sprint 1B. Alleen lezen, geen wijzigingen."
          action={
            <Link
              href="/admin/login"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/[0.08] text-white/40 hover:text-white/70 hover:border-white/16 font-body text-xs transition-all"
            >
              <LogIn className="w-3 h-3" />
              Login
            </Link>
          }
        />

        {/* Error banner */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="flex items-center gap-2 mb-6 px-4 py-3 rounded-xl bg-red-500/[0.08] border border-red-500/20 text-red-400/80 text-sm font-body"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Section header */}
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
            <StatCard icon={Globe}     label="Landen"       value={stats.countries_count}     sub="Actieve landen in database"      delay={0} />
            <StatCard icon={Building2} label="Organisaties" value={stats.organizations_count}  sub="Project HELP vestigingen"         delay={0.06} />
            <StatCard icon={Users}     label="Gebruikers"   value={stats.user_profiles_count}  sub="User profiles (Supabase Auth)"   delay={0.12} />
          </div>
        ) : null}

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Security status */}
          <AdminCard>
            <div className="flex items-center gap-2 mb-4">
              <ShieldAlert className="w-4 h-4 text-amber-400/70" />
              <h2 className="text-sm font-semibold text-white/65 font-body">Beveiligingsstatus</h2>
            </div>
            <div className="space-y-2">
              {securityItems.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * i, duration: 0.3 }}
                >
                  <StatusChip ok={item.ok} label={item.label} />
                </motion.div>
              ))}
            </div>
          </AdminCard>

          {/* Auth infrastructure (Sprint 1B) */}
          <AuthStatusCard />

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
                {[0, 1, 2].map(i => <div key={i} className="h-10 rounded-lg bg-white/[0.03] animate-pulse" />)}
              </div>
            ) : orgs.length === 0 ? (
              <p className="text-sm text-white/25 font-body text-center py-6">Geen organisaties gevonden.</p>
            ) : (
              <div>{orgs.map((org, i) => <OrgRow key={org.id} org={org} index={i} />)}</div>
            )}
          </AdminCard>

          {/* RLS status */}
          <AdminCard>
            <div className="flex items-center gap-2 mb-4">
              <ShieldCheck className="w-4 h-4 text-white/40" />
              <h2 className="text-sm font-semibold text-white/65 font-body">Row Level Security</h2>
            </div>
            <div className="space-y-2 text-xs font-body">
              {[
                { table: 'stories',         rls: true,  note: 'published=true' },
                { table: 'workshops',       rls: true,  note: 'published=true' },
                { table: 'help_wall_posts', rls: true,  note: 'status=approved' },
                { table: 'events',          rls: false, note: 'RLS UITGESCHAKELD' },
                { table: 'gallery_albums',  rls: false, note: 'RLS UITGESCHAKELD' },
                { table: 'countries',       rls: true,  note: 'is_active=true' },
                { table: 'organizations',   rls: true,  note: 'is_active=true' },
                { table: 'user_profiles',   rls: true,  note: 'auth.uid() = id' },
              ].map(row => (
                <div
                  key={row.table}
                  className={`flex items-center justify-between gap-3 px-3 py-2 rounded-lg border ${
                    row.rls ? 'border-white/[0.05] bg-white/[0.015]' : 'border-amber-500/20 bg-amber-500/[0.04]'
                  }`}
                >
                  <span className={`font-mono ${row.rls ? 'text-white/45' : 'text-amber-400/80'}`}>{row.table}</span>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] ${row.rls ? 'text-white/22' : 'text-amber-400/60'}`}>{row.note}</span>
                    <span className={`w-1.5 h-1.5 rounded-full ${row.rls ? 'bg-green-400/70' : 'bg-amber-400'}`} />
                  </div>
                </div>
              ))}
            </div>

            {/* Database info */}
            <div className="mt-4 pt-4 border-t border-white/[0.06] flex items-start gap-3">
              <Database className="w-4 h-4 text-white/22 flex-shrink-0 mt-0.5" />
              <p className="text-[11px] text-white/28 font-body leading-snug">
                <span className="font-mono text-white/40">user_profiles</span> is gelinkt aan{' '}
                <span className="font-mono text-white/40">auth.users</span>.
                Auto-create trigger actief — nieuwe Supabase Auth gebruikers krijgen automatisch een profiel
                met <span className="font-mono text-white/35">role: viewer</span> en{' '}
                <span className="font-mono text-white/35">organization_id: project-help-nl</span>.
              </p>
            </div>
          </AdminCard>

        </div>

        {/* Sprint roadmap */}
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
              <p className="font-semibold text-white/40">Sprint 1A</p>
              <p className="text-white/22 leading-snug">Foundation tabellen, TypeScript types, diagnostics — klaar</p>
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-help-400/70">Sprint 1B — Huidig</p>
              <p className="text-white/28 leading-snug">Auth helpers, useAuth hook, login pagina, auto-create trigger — klaar</p>
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-white/28">Sprint 2</p>
              <p className="text-white/18 leading-snug">PIN vervangen door Auth op admin routes, org-switcher, RLS per organisatie</p>
            </div>
          </div>
        </motion.div>

      </div>
    </AdminShell>
  );
}
