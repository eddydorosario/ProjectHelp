'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, Building2, Users, ShieldAlert, ShieldCheck, CircleAlert as AlertCircle, CircleCheck as CheckCircle2, Lock, KeyRound, Database, ArrowUpRight, LogIn, CircleUser as UserCircle2, Wifi, WifiOff, FlaskConical, Search, ClipboardList, Crown, Eye, BookOpen } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import AdminAuthGuard from '@/components/admin/AdminAuthGuard';
import { getGlobalOsStats, getOrganizations, getProfileByEmail, type GlobalOsStats } from '@/lib/global-os';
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

// ─── Auth test panel ──────────────────────────────────────────────────────────

const AUTH_TEST_STEPS = [
  { step: 1, action: 'Maak een testgebruiker aan', detail: 'Ga naar Supabase Dashboard → Authentication → Users → Invite user. Gebruik een test e-mailadres.' },
  { step: 2, action: 'Log in via Global OS', detail: 'Navigeer naar /admin/login en meld aan met de nieuwe gebruikersgegevens.' },
  { step: 3, action: 'Controleer auto-create trigger', detail: 'Gebruik de profielcheck hieronder. Het profiel moet direct na eerste inlog aanwezig zijn.' },
  { step: 4, action: 'Verifieer standaardwaarden', detail: 'Rol moet "viewer" zijn, land "NL", organisatie "project-help-nl", can_access_all_countries false.' },
  { step: 5, action: 'Controleer Auth Status hierboven', detail: 'De Auth infrastructuur kaart toont je actieve sessie en profieldetails.' },
];

function AuthTestPanel() {
  return (
    <AdminCard>
      <div className="flex items-center gap-2 mb-4">
        <FlaskConical className="w-4 h-4 text-ocean-400/70" />
        <h2 className="text-sm font-semibold text-white/65 font-body">Auth testworkflow</h2>
        <span className="ml-auto px-2 py-0.5 rounded-full text-[10px] font-body border border-white/[0.07] text-white/25">Handmatig</span>
      </div>
      <p className="text-[11px] text-white/32 font-body leading-snug mb-4">
        Volg deze stappen om te verifiëren dat Supabase Auth en de auto-create trigger correct werken voordat Sprint 2 begint.
      </p>
      <div className="space-y-2.5">
        {AUTH_TEST_STEPS.map(({ step, action, detail }) => (
          <div key={step} className="flex items-start gap-3 px-3 py-2.5 rounded-xl bg-white/[0.02] border border-white/[0.05]">
            <div className="w-5 h-5 rounded-full bg-ocean-500/15 border border-ocean-500/25 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-[9px] font-bold text-ocean-400/80 font-mono">{step}</span>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white/60 font-body">{action}</p>
              <p className="text-[10px] text-white/28 font-body leading-snug mt-0.5">{detail}</p>
            </div>
          </div>
        ))}
      </div>
    </AdminCard>
  );
}

// ─── Role explanation card ────────────────────────────────────────────────────

const ROLES = [
  {
    role: 'super_admin',
    label: 'Super Admin',
    icon: Crown,
    color: 'text-help-400',
    bg: 'bg-help-500/[0.07] border-help-500/20',
    desc: 'Volledige toegang tot alle landen, organisaties en inhoud. Kan gebruikersrollen beheren.',
  },
  {
    role: 'country_director',
    label: 'Country Director',
    icon: Globe,
    color: 'text-ocean-400',
    bg: 'bg-ocean-500/[0.06] border-ocean-500/18',
    desc: 'Beheert alles binnen een toegewezen land. Kan redacteurs en inhoud beheren.',
  },
  {
    role: 'editor',
    label: 'Editor',
    icon: BookOpen,
    color: 'text-green-400',
    bg: 'bg-green-500/[0.05] border-green-500/15',
    desc: 'Kan inhoud aanmaken en bewerken binnen de eigen organisatie. Geen gebruikersbeheer.',
  },
  {
    role: 'viewer',
    label: 'Viewer',
    icon: Eye,
    color: 'text-white/40',
    bg: 'bg-white/[0.03] border-white/[0.07]',
    desc: 'Alleen leestoegang. Standaardrol voor nieuwe gebruikers na eerste inlog.',
  },
];

function RoleExplanationCard() {
  return (
    <AdminCard>
      <div className="flex items-center gap-2 mb-4">
        <Users className="w-4 h-4 text-white/40" />
        <h2 className="text-sm font-semibold text-white/65 font-body">Gebruikersrollen</h2>
      </div>
      <div className="space-y-2.5">
        {ROLES.map(({ role, label, icon: Icon, color, bg, desc }) => (
          <div key={role} className={`flex items-start gap-3 px-3 py-2.5 rounded-xl border ${bg}`}>
            <Icon className={`w-4 h-4 flex-shrink-0 mt-0.5 ${color}`} />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className={`text-xs font-semibold font-body ${color}`}>{label}</p>
                <span className="text-[9px] font-mono text-white/20">{role}</span>
              </div>
              <p className="text-[10px] text-white/32 font-body leading-snug mt-0.5">{desc}</p>
            </div>
          </div>
        ))}
      </div>
      <p className="text-[10px] text-white/20 font-body mt-4 leading-snug">
        Rol instellen via Supabase Dashboard → Table Editor → user_profiles. Kolom: <span className="font-mono text-white/30">role</span>.
        Superadmins kunnen ook <span className="font-mono text-white/30">can_access_all_countries</span> activeren.
      </p>
    </AdminCard>
  );
}

// ─── Profile checker ──────────────────────────────────────────────────────────

function ProfileCheckerCard() {
  const [email,   setEmail]   = useState('');
  const [checking, setChecking] = useState(false);
  const [result,  setResult]  = useState<import('@/lib/types').UserProfile | null | 'not_found' | 'error'>(null);
  const [errMsg,  setErrMsg]  = useState('');

  async function handleCheck() {
    if (!email.trim()) return;
    setChecking(true);
    setResult(null);
    setErrMsg('');
    try {
      const profile = await getProfileByEmail(email.trim());
      setResult(profile ?? 'not_found');
    } catch (e) {
      setResult('error');
      setErrMsg(e instanceof Error ? e.message : 'Onbekende fout.');
    } finally {
      setChecking(false);
    }
  }

  return (
    <AdminCard>
      <div className="flex items-center gap-2 mb-4">
        <Search className="w-4 h-4 text-white/40" />
        <h2 className="text-sm font-semibold text-white/65 font-body">Profielcheck op e-mail</h2>
        <span className="ml-auto px-2 py-0.5 rounded-full text-[10px] font-body border border-white/[0.07] text-white/25">Alleen lezen</span>
      </div>
      <p className="text-[11px] text-white/28 font-body leading-snug mb-4">
        Voer een e-mailadres in om het bijbehorende <span className="font-mono text-white/38">user_profile</span> te bekijken.
        Dit maakt geen wijzigingen.
      </p>

      <div className="flex gap-2 mb-3">
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleCheck()}
          placeholder="gebruiker@voorbeeld.nl"
          className="flex-1 px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/75 font-body text-xs placeholder:text-white/22 outline-none focus:border-white/18 transition-colors"
        />
        <button
          type="button"
          onClick={handleCheck}
          disabled={checking || !email.trim()}
          className="px-4 py-2.5 rounded-xl bg-white/[0.06] border border-white/[0.09] text-white/55 hover:text-white/80 hover:bg-white/[0.09] font-body text-xs transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
        >
          {checking ? (
            <span className="w-3 h-3 rounded-full border border-white/25 border-t-white/60 animate-spin" />
          ) : (
            <Search className="w-3 h-3" />
          )}
          Controleer
        </button>
      </div>

      <AnimatePresence mode="wait">
        {result && typeof result === 'object' && (
          <motion.div
            key="found"
            initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="px-3 py-3 rounded-xl bg-green-500/[0.05] border border-green-500/15 space-y-1.5 text-[11px] font-body"
          >
            <div className="flex items-center gap-1.5 mb-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-green-400/80" />
              <span className="text-xs font-semibold text-green-400/80">Profiel gevonden</span>
            </div>
            {([
              ['E-mail',      result.email         ?? '—'],
              ['Naam',        result.full_name      ?? '—'],
              ['Rol',         result.role],
              ['Auth rol',    result.auth_role      ?? '—'],
              ['Land',        result.country],
              ['Organisatie', result.organization_id],
              ['Actief',      result.is_active ? 'Ja' : 'Nee'],
              ['Global access', result.can_access_all_countries ? 'Ja' : 'Nee'],
              ['ID',          result.id],
            ] as [string, string][]).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <span className="text-white/28 flex-shrink-0">{k}</span>
                <span className={`text-right font-mono truncate max-w-[55%] ${k === 'ID' ? 'text-white/22 text-[10px]' : 'text-white/55'}`}>{v}</span>
              </div>
            ))}
          </motion.div>
        )}
        {result === 'not_found' && (
          <motion.div
            key="notfound"
            initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-amber-500/[0.05] border border-amber-500/15 text-amber-400/70 text-[11px] font-body"
          >
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            Geen profiel gevonden voor dit e-mailadres. Heeft de gebruiker al ingelogd?
          </motion.div>
        )}
        {result === 'error' && (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-red-500/[0.06] border border-red-500/18 text-red-400/70 text-[11px] font-body"
          >
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            {errMsg || 'Fout bij ophalen profiel.'}
          </motion.div>
        )}
      </AnimatePresence>
    </AdminCard>
  );
}

// ─── Safety checklist ─────────────────────────────────────────────────────────

const CHECKLIST_ITEMS = [
  { label: 'Supabase Auth client geconfigureerd en werkend',                 note: 'lib/supabase.ts + lib/auth.ts' },
  { label: 'Auto-create trigger getest: nieuw profiel aangemaakt na inlog',  note: 'Verifieer via profielcheck hierboven' },
  { label: 'Minstens één super_admin gebruiker aanwezig',                    note: 'Stel in via user_profiles.role kolom' },
  { label: 'Auth Status kaart toont correcte sessie na inloggen',            note: '/admin/global-os Auth infrastructuur kaart' },
  { label: 'Testgebruiker aangemaakt en profielcheck uitgevoerd',             note: 'Zie Auth testworkflow hierboven' },
  { label: 'RLS-risico\'s op events en gallery_albums gedocumenteerd',       note: 'Sprint 2 taak: aanzetten per organisatie' },
  { label: 'PIN-admin op /admin nog intact voor bestaande beheerders',       note: 'Niet verwijderd tot Sprint 2 voltooid' },
  { label: '28 landen en 5 organisaties in database geverifieerd',           note: 'Zie Foundation Status statistieken boven' },
];

function SafetyChecklist() {
  const [checked, setChecked] = useState<Set<number>>(new Set());

  function toggle(i: number) {
    setChecked(prev => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  }

  const done = checked.size;
  const total = CHECKLIST_ITEMS.length;

  return (
    <AdminCard>
      <div className="flex items-center gap-2 mb-4">
        <ClipboardList className="w-4 h-4 text-white/40" />
        <h2 className="text-sm font-semibold text-white/65 font-body">Pre-Sprint 2 checklist</h2>
        <span className="ml-auto text-[10px] font-body text-white/28">
          <span className={done === total ? 'text-green-400/80' : 'text-white/40'}>{done}</span>
          <span className="text-white/20">/{total}</span>
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-1 bg-white/[0.05] rounded-full mb-4 overflow-hidden">
        <motion.div
          className="h-full bg-help-500 rounded-full"
          animate={{ width: `${(done / total) * 100}%` }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>

      <div className="space-y-1.5">
        {CHECKLIST_ITEMS.map((item, i) => (
          <button
            key={i}
            type="button"
            onClick={() => toggle(i)}
            className={`w-full flex items-start gap-3 px-3 py-2.5 rounded-xl border text-left transition-all duration-200 ${
              checked.has(i)
                ? 'bg-green-500/[0.05] border-green-500/15'
                : 'bg-white/[0.02] border-white/[0.05] hover:bg-white/[0.035]'
            }`}
          >
            <div className={`w-4 h-4 rounded flex-shrink-0 mt-0.5 border flex items-center justify-center transition-all ${
              checked.has(i)
                ? 'bg-green-500/25 border-green-500/40'
                : 'border-white/15 bg-white/[0.03]'
            }`}>
              {checked.has(i) && <CheckCircle2 className="w-3 h-3 text-green-400" />}
            </div>
            <div className="min-w-0">
              <p className={`text-xs font-body leading-snug ${checked.has(i) ? 'text-white/35 line-through' : 'text-white/60'}`}>
                {item.label}
              </p>
              <p className="text-[10px] text-white/20 font-body mt-0.5">{item.note}</p>
            </div>
          </button>
        ))}
      </div>

      <p className="text-[10px] text-white/18 font-body mt-4 leading-snug">
        Vinkjes worden niet opgeslagen — deze lijst is alleen bedoeld als handmatige kontrole voor Sprint 2.
      </p>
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
      <AdminAuthGuard>
      <div className="p-6 sm:p-8 max-w-5xl mx-auto">
        <AdminPageHeader
          title="Global OS"
          description="Diagnostisch overzicht — Sprint 1C. Alleen lezen, geen wijzigingen."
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

        {/* Sprint 1C section header */}
        <div className="flex items-center gap-2 mt-10 mb-6">
          <div className="w-1.5 h-5 rounded-full bg-ocean-500" />
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-white/35 font-body">
            Sprint 1C — Auth diagnostics
          </p>
        </div>

        {/* 1C grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AuthTestPanel />
          <RoleExplanationCard />
          <ProfileCheckerCard />
          <SafetyChecklist />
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
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs font-body">
            <div className="space-y-1">
              <p className="font-semibold text-white/40">Sprint 1A</p>
              <p className="text-white/22 leading-snug">Foundation tabellen, TypeScript types, diagnostics — klaar</p>
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-white/40">Sprint 1B</p>
              <p className="text-white/22 leading-snug">Auth helpers, useAuth hook, login pagina, auto-create trigger — klaar</p>
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-help-400/70">Sprint 1C — Huidig</p>
              <p className="text-white/28 leading-snug">Auth testworkflow, rollen, profielcheck, veiligheidschecklist — klaar</p>
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-white/28">Sprint 2</p>
              <p className="text-white/18 leading-snug">PIN vervangen door Auth op admin routes, org-switcher, RLS per organisatie</p>
            </div>
          </div>
        </motion.div>

      </div>
      </AdminAuthGuard>
    </AdminShell>
  );
}
