'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, CartesianGrid,
} from 'recharts';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminAuthGuard from '@/components/admin/AdminAuthGuard';
import { supabase } from '@/lib/supabase';
import { useOrgFilter } from '@/hooks/useOrgFilter';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { useLanguage } from '@/hooks/useLanguage';
import { Users, Eye, Video, BookOpen, CalendarDays, Mail, Globe, Smartphone, Monitor, Tablet, TrendingUp, RefreshCw, CircleAlert as AlertCircle, Building2 } from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────

interface DailyRow {
  date: string;
  organization_id?: string;
  country?: string;
  page_views: number;
  unique_sessions: number;
  video_views: number;
  story_views: number;
  workshop_views: number;
  contact_submits: number;
  workshop_requests: number;
  lang_en_interest: number;
  lang_pt_interest: number;
}

interface EventRow {
  created_at: string;
  event_type: string;
  page: string;
  slug: string | null;
  language: string;
  device_type: string;
  organization_id?: string;
}

interface OrgInfo {
  id: string;
  name: string;
  country: string;
  language: string;
}

interface OrgDailyTotal {
  orgId: string;
  orgName: string;
  country: string;
  sessions: number;
  pageViews: number;
  videoViews: number;
  storyViews: number;
  workshopRequests: number;
  contactSubmits: number;
}

interface AnalyticsData {
  daily: DailyRow[];
  recentEvents: EventRow[];
  topPages: { page: string; views: number }[];
  topStories: { slug: string; views: number }[];
  topVideos: { slug: string; views: number }[];
  topWorkshops: { slug: string; views: number }[];
  deviceBreakdown: { name: string; value: number; color: string }[];
  langBreakdown: { name: string; value: number; color: string }[];
  orgBreakdown: OrgDailyTotal[];
  totals: {
    pageViews: number;
    sessions: number;
    videoViews: number;
    storyViews: number;
    workshopRequests: number;
    contactSubmits: number;
    langEnInterest: number;
    langPtInterest: number;
  };
  today: Omit<DailyRow, 'date'>;
  thisWeek: Omit<DailyRow, 'date'>;
}

// ─── Helpers ─────────────────────────────────────────────────

type RangeKey = '7d' | '30d' | '90d';

function sumRows(rows: DailyRow[]): Omit<DailyRow, 'date'> {
  return rows.reduce((acc, r) => ({
    page_views:        acc.page_views + r.page_views,
    unique_sessions:   acc.unique_sessions + r.unique_sessions,
    video_views:       acc.video_views + r.video_views,
    story_views:       acc.story_views + r.story_views,
    workshop_views:    acc.workshop_views + r.workshop_views,
    contact_submits:   acc.contact_submits + r.contact_submits,
    workshop_requests: acc.workshop_requests + r.workshop_requests,
    lang_en_interest:  acc.lang_en_interest + r.lang_en_interest,
    lang_pt_interest:  acc.lang_pt_interest + r.lang_pt_interest,
  }), {
    page_views: 0, unique_sessions: 0, video_views: 0, story_views: 0,
    workshop_views: 0, contact_submits: 0, workshop_requests: 0,
    lang_en_interest: 0, lang_pt_interest: 0,
  });
}

function fmt(d: string, dateLocale: string) {
  return new Intl.DateTimeFormat(dateLocale, { day: 'numeric', month: 'short' }).format(new Date(d));
}

function slugLabel(slug: string) {
  return slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()).slice(0, 32);
}

const COUNTRY_FLAGS: Record<string, string> = {
  NL: '🇳🇱', FR: '🇫🇷', PT: '🇵🇹', ES: '🇪🇸', BE: '🇧🇪', EN: '🇬🇧',
};

const COUNTRY_NAMES: Record<string, string> = {
  NL: 'Netherlands', FR: 'France', PT: 'Portugal', ES: 'Spain', BE: 'Belgium', EN: 'English',
};

// ─── Custom tooltip ───────────────────────────────────────────

function ChartTooltip({ active, payload, label }: {
  active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/10 px-3 py-2 text-xs font-body shadow-xl"
      style={{ background: 'rgba(10,12,18,0.97)' }}>
      <p className="text-white/40 mb-1.5">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="flex items-center gap-2">
          <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ background: p.color }} />
          {p.name}: <strong>{p.value}</strong>
        </p>
      ))}
    </div>
  );
}

// ─── Stat card ────────────────────────────────────────────────

function StatCard({
  icon: Icon, label, value, sub, color = 'text-white', delay = 0,
}: {
  icon: React.ElementType; label: string; value: number | string;
  sub?: string; color?: string; delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="p-4 rounded-2xl border border-white/6 bg-white/[0.025] flex items-start gap-3"
    >
      <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/8 flex items-center justify-center flex-shrink-0">
        <Icon className={`w-4 h-4 ${color}`} />
      </div>
      <div className="min-w-0">
        <p className={`font-heading font-bold text-xl leading-none ${color}`}>{value}</p>
        <p className="text-white/35 font-body text-xs mt-0.5 truncate">{label}</p>
        {sub && <p className="text-white/20 font-body text-[10px] mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  );
}

// ─── Section header ───────────────────────────────────────────

function SectionHeader({ title, icon: Icon }: { title: string; icon: React.ElementType }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <Icon className="w-3.5 h-3.5 text-ember-400" />
      <p className="text-xs font-semibold font-body uppercase tracking-[0.18em] text-white/40">{title}</p>
    </div>
  );
}

// ─── Top content list ─────────────────────────────────────────

function TopList({ items, emptyMsg }: {
  items: { slug: string; views: number }[];
  emptyMsg: string;
}) {
  if (!items.length) return <p className="text-white/20 text-xs font-body py-4 text-center">{emptyMsg}</p>;
  const max = items[0].views;
  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={item.slug} className="flex items-center gap-3">
          <span className="text-[10px] font-semibold text-white/15 font-body w-4 flex-shrink-0">{i + 1}</span>
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-white/60 font-body truncate">{slugLabel(item.slug)}</span>
              <span className="text-xs text-white/30 font-body ml-2 flex-shrink-0">{item.views}</span>
            </div>
            <div className="h-1 rounded-full bg-white/5 overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ background: 'linear-gradient(90deg, #ea580c, #f97316)' }}
                initial={{ width: 0 }}
                animate={{ width: `${Math.round((item.views / max) * 100)}%` }}
                transition={{ duration: 0.5, delay: i * 0.07 }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────

const RANGE_DAYS: Record<RangeKey, number> = { '7d': 7, '30d': 30, '90d': 90 };
const CHART_COLORS = {
  primary: '#f97316',
  secondary: '#38bdf8',
  tertiary: '#34d399',
  muted: 'rgba(255,255,255,0.12)',
};

const ORG_CHART_COLORS = ['#f97316', '#38bdf8', '#34d399', '#fbbf24', '#a78bfa', '#f472b6'];

function AnalyticsAdminInner() {
  const { profile, isSuperAdmin } = useAdminAuth();
  const { orgId: ownOrgId, isGlobal } = useOrgFilter();

  // Super admin can override the org filter; non-super-admins are locked to their own org.
  const [selectedOrg, setSelectedOrg] = useState<string | null>(null);
  const [orgs, setOrgs] = useState<OrgInfo[]>([]);
  const [range, setRange] = useState<RangeKey>('30d');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [lastUpdate, setLastUpdate] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState(false);
  const { t, locale } = useLanguage();
  const dateLocale = locale === 'pt' ? 'pt-PT' : 'nl-NL';

  // Load organization list for super admin switcher
  useEffect(() => {
    if (!isSuperAdmin) return;
    (async () => {
      const { data: orgRows } = await supabase
        .from('organizations')
        .select('id,name,country,language')
        .eq('is_active', true)
        .order('name');
      if (orgRows) setOrgs(orgRows as unknown as OrgInfo[]);
    })();
  }, [isSuperAdmin]);

  // Resolve the effective org filter
  const effectiveOrgId = isSuperAdmin
    ? selectedOrg // null = global, or a specific org id
    : ownOrgId; // non-super-admin: locked to own org

  const load = useCallback(async () => {
    setLoading(true);
    setFetchError(false);
    const days = RANGE_DAYS[range];
    const since = new Date(Date.now() - days * 86400_000).toISOString().slice(0, 10);
    const today = new Date().toISOString().slice(0, 10);
    const weekAgo = new Date(Date.now() - 7 * 86400_000).toISOString().slice(0, 10);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sb = supabase as any;

    // Build queries — org-scoped or global
    let dailyQuery = sb.from('analytics_daily').select('*').gte('date', since).order('date');
    let eventsQuery = sb.from('analytics_events')
      .select('created_at,event_type,page,slug,language,device_type,organization_id')
      .gte('created_at', since + 'T00:00:00Z')
      .order('created_at', { ascending: false })
      .limit(2000);

    if (effectiveOrgId) {
      dailyQuery = dailyQuery.eq('organization_id', effectiveOrgId);
      eventsQuery = eventsQuery.eq('organization_id', effectiveOrgId);
    }

    const [dailyRes, eventsRes] = await Promise.all([dailyQuery, eventsQuery]);

    if (dailyRes.error || eventsRes.error) {
      setFetchError(true);
      setLoading(false);
      return;
    }

    const daily: DailyRow[] = dailyRes.data ?? [];
    const events: EventRow[] = eventsRes.data ?? [];

    // Totals
    const rawTotals = sumRows(daily);
    const totals = {
      pageViews:        rawTotals.page_views,
      sessions:         rawTotals.unique_sessions,
      videoViews:       rawTotals.video_views,
      storyViews:       rawTotals.story_views,
      workshopRequests: rawTotals.workshop_requests,
      contactSubmits:   rawTotals.contact_submits,
      langEnInterest:   rawTotals.lang_en_interest,
      langPtInterest:   rawTotals.lang_pt_interest,
    };

    // Today & this week from daily
    const todayRow = daily.find(r => r.date === today);
    const weekRows = daily.filter(r => r.date >= weekAgo);
    const todaySums = todayRow ? { ...todayRow } : sumRows([]);
    const weekSums = sumRows(weekRows);

    // Top pages (from events)
    const pageCounts: Record<string, number> = {};
    for (const e of events.filter(e => e.event_type === 'page_view')) {
      pageCounts[e.page] = (pageCounts[e.page] ?? 0) + 1;
    }
    const topPages = Object.entries(pageCounts)
      .sort((a, b) => b[1] - a[1]).slice(0, 8)
      .map(([page, views]) => ({ page, views }));

    // Top stories/videos/workshops
    const makeTopContent = (type: string) => {
      const counts: Record<string, number> = {};
      for (const e of events.filter(e => e.event_type === type && e.slug)) {
        counts[e.slug!] = (counts[e.slug!] ?? 0) + 1;
      }
      return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5)
        .map(([slug, views]) => ({ slug, views }));
    };

    const topStories = makeTopContent('story_view');
    const topVideos = makeTopContent('video_view');
    const topWorkshops = makeTopContent('workshop_view');

    // Device breakdown
    const devCounts: Record<string, number> = { mobile: 0, tablet: 0, desktop: 0 };
    for (const e of events) devCounts[e.device_type] = (devCounts[e.device_type] ?? 0) + 1;
    const deviceBreakdown = [
      { name: 'Mobile', value: devCounts.mobile, color: '#f97316' },
      { name: 'Tablet', value: devCounts.tablet, color: '#38bdf8' },
      { name: 'Desktop', value: devCounts.desktop, color: '#34d399' },
    ].filter(d => d.value > 0);

    // Language breakdown (page views by language)
    const langCounts: Record<string, number> = {};
    for (const e of events.filter(e => e.event_type === 'page_view')) {
      langCounts[e.language] = (langCounts[e.language] ?? 0) + 1;
    }
    const langColors: Record<string, string> = { nl: '#34d399', en: '#38bdf8', pt: '#f97316', fr: '#fbbf24', es: '#a78bfa' };
    const langBreakdown = Object.entries(langCounts)
      .map(([name, value]) => ({ name: name.toUpperCase(), value, color: langColors[name] ?? '#94a3b8' }))
      .sort((a, b) => b.value - a.value);

    // Org breakdown (only when viewing global)
    let orgBreakdown: OrgDailyTotal[] = [];
    if (!effectiveOrgId && orgs.length > 0) {
      const orgMap = new Map(orgs.map(o => [o.id, o]));
      const byOrg: Record<string, DailyRow[]> = {};
      for (const r of daily) {
        const oid = r.organization_id ?? 'project-help-nl';
        if (!byOrg[oid]) byOrg[oid] = [];
        byOrg[oid].push(r);
      }
      orgBreakdown = Object.entries(byOrg).map(([oid, rows]) => {
        const s = sumRows(rows);
        const info = orgMap.get(oid);
        return {
          orgId: oid,
          orgName: info?.name ?? oid,
          country: info?.country ?? 'NL',
          sessions: s.unique_sessions,
          pageViews: s.page_views,
          videoViews: s.video_views,
          storyViews: s.story_views,
          workshopRequests: s.workshop_requests,
          contactSubmits: s.contact_submits,
        };
      }).sort((a, b) => b.sessions - a.sessions);
    }

    setData({
      daily,
      recentEvents: events.slice(0, 50),
      topPages,
      topStories,
      topVideos,
      topWorkshops,
      deviceBreakdown,
      langBreakdown,
      orgBreakdown,
      totals,
      today: todaySums,
      thisWeek: weekSums,
    });
    setLoading(false);
    setLastUpdate(new Date().toLocaleTimeString(dateLocale, { hour12: false }));
  }, [range, effectiveOrgId, orgs.length]);

  useEffect(() => { load(); }, [load]);

  const chartData = data?.daily.map(r => ({
    date: fmt(r.date, dateLocale),
    [t('adminAnalytics.visitorsToday')]: r.unique_sessions,
    [t('adminAnalytics.pageViews')]: r.page_views,
    [t('adminAnalytics.video')]: r.video_views,
    [t('adminAnalytics.stories')]: r.story_views,
  })) ?? [];

  const langInterestData = [
    { name: 'EN', value: data?.totals.langEnInterest ?? 0, fill: '#38bdf8' },
    { name: 'PT', value: data?.totals.langPtInterest ?? 0, fill: '#f97316' },
  ];

  const viewLabel = effectiveOrgId
    ? (orgs.find(o => o.id === effectiveOrgId)?.name ?? effectiveOrgId)
    : t('adminAnalytics.global');

  return (
    <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-5xl">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
        <AdminPageHeader
          title={t('adminAnalytics.title')}
          description={t('adminAnalytics.description')}
        />
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Org switcher — super admin only */}
          {isSuperAdmin && (
            <div className="flex gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/8">
              <button
                onClick={() => setSelectedOrg(null)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium font-body transition-all duration-200 ${
                  selectedOrg === null ? 'bg-white/10 text-white' : 'text-white/35 hover:text-white/60'
                }`}
              >
                {t('adminAnalytics.global')}
              </button>
              {orgs.map(o => (
                <button
                  key={o.id}
                  onClick={() => setSelectedOrg(o.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium font-body transition-all duration-200 ${
                    selectedOrg === o.id ? 'bg-white/10 text-white' : 'text-white/35 hover:text-white/60'
                  }`}
                >
                  {COUNTRY_FLAGS[o.country] ?? ''} {o.country}
                </button>
              ))}
            </div>
          )}
          {/* Range selector */}
          <div className="flex gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/8">
            {(Object.keys(RANGE_DAYS) as RangeKey[]).map(r => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium font-body transition-all duration-200 ${
                  range === r ? 'bg-white/10 text-white' : 'text-white/35 hover:text-white/60'
                }`}
              >
                {r === '7d' ? t('adminAnalytics.range7d') : r === '30d' ? t('adminAnalytics.range30d') : t('adminAnalytics.range90d')}
              </button>
            ))}
          </div>
          <button
            onClick={load}
            className="w-8 h-8 rounded-xl border border-white/8 flex items-center justify-center text-white/30 hover:text-white/70 hover:border-white/18 transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* View badge + live status */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/8">
          {effectiveOrgId ? (
            <Building2 className="w-3.5 h-3.5 text-ocean-400" />
          ) : (
            <Globe className="w-3.5 h-3.5 text-ember-400" />
          )}
          <span className="text-xs font-body text-white/50">
            {effectiveOrgId ? t('adminAnalytics.organization') : t('adminAnalytics.reach')}: <span className="text-white/75">{viewLabel}</span>
          </span>
        </div>

        {/* Realtime status block */}
        <div className="inline-flex items-center gap-3 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/8">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-white/30 font-body">{t('analyticsStatus.lastUpdate')}</span>
            <span className="text-xs font-body text-white/70 tabular-nums">{lastUpdate ?? '--:--:--'}</span>
          </div>
          <div className="w-px h-3 bg-white/8" />
          <div className="flex items-center gap-1.5">
            {fetchError ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                <span className="text-[10px] font-body text-rose-400">{t('analyticsStatus.syncFailed')}</span>
              </>
            ) : loading ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                <span className="text-[10px] font-body text-amber-400">{t('analyticsStatus.refreshing')}</span>
              </>
            ) : (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-[10px] font-body text-emerald-400">{t('analyticsStatus.realtime')}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {loading && !data ? (
        <div className="flex items-center justify-center h-48 text-white/20">
          <RefreshCw className="w-5 h-5 animate-spin mr-2" />
          <span className="text-sm font-body">{t('adminAnalytics.loading')}</span>
        </div>
      ) : !data ? (
        <div className="flex items-center gap-2 text-rose-400 text-sm font-body">
          <AlertCircle className="w-4 h-4" />
          {t('adminAnalytics.loadFailed')}
        </div>
      ) : (
        <div className="space-y-8">

          {/* ── TODAY / THIS WEEK summary ── */}
          <div>
            <SectionHeader title={t('adminAnalytics.todayWeek')} icon={TrendingUp} />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
              <StatCard icon={Users}       label={t('adminAnalytics.visitorsToday')} value={data.today.unique_sessions}  color="text-white"       delay={0} />
              <StatCard icon={Eye}         label={t('adminAnalytics.pageViews')}     value={data.today.page_views}       color="text-sky-300"     delay={0.05} />
              <StatCard icon={Users}       label={t('adminAnalytics.visitorsWeek')}      value={data.thisWeek.unique_sessions} color="text-white"     delay={0.1} />
              <StatCard icon={Eye}         label={t('adminAnalytics.viewsWeek')}      value={data.thisWeek.page_views}    color="text-sky-300"     delay={0.15} />
            </div>
          </div>

          {/* ── TOTALS ── */}
          <div>
            <SectionHeader title={`${t('adminAnalytics.totals')} — ${range === '7d' ? t('adminAnalytics.range7d') : range === '30d' ? t('adminAnalytics.range30d') : t('adminAnalytics.range90d')}`} icon={TrendingUp} />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard icon={Users}       label={t('adminAnalytics.uniqueSessions')} value={data.totals.sessions}          color="text-white"       delay={0} />
              <StatCard icon={Eye}         label={t('adminAnalytics.pageViews')}     value={data.totals.pageViews}         color="text-sky-300"     delay={0.04} />
              <StatCard icon={Video}       label={t('adminAnalytics.videoViews')} value={data.totals.videoViews}        color="text-ember-400"   delay={0.08} />
              <StatCard icon={BookOpen}    label={t('adminAnalytics.storyViews')} value={data.totals.storyViews}        color="text-amber-300"   delay={0.12} />
              <StatCard icon={CalendarDays} label={t('adminAnalytics.workshopRequests')} value={data.totals.workshopRequests}  color="text-teal-300"    delay={0.16} />
              <StatCard icon={Mail}        label={t('adminAnalytics.contactRequests')} value={data.totals.contactSubmits}    color="text-emerald-300" delay={0.20} />
              <StatCard icon={Globe}       label={`${t('adminAnalytics.languageInterest')} (EN)`}        value={data.totals.langEnInterest}    color="text-sky-300"     delay={0.24} sub="language_interest clicks" />
              <StatCard icon={Globe}       label={`${t('adminAnalytics.languageInterest')} (PT)`}        value={data.totals.langPtInterest}    color="text-orange-300"  delay={0.28} sub="language_interest clicks" />
            </div>
          </div>

          {/* ── COUNTRY BREAKDOWN (global view only) ── */}
          {!effectiveOrgId && data.orgBreakdown.length > 0 && (
            <div>
              <SectionHeader title={t('adminAnalytics.countriesOverview')} icon={Globe} />
              <div className="space-y-3">
                {data.orgBreakdown.map((org, i) => (
                  <motion.div
                    key={org.orgId}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06, duration: 0.35 }}
                    className="p-4 rounded-2xl border border-white/6 bg-white/[0.02] flex items-center gap-4"
                  >
                    <div className="text-2xl flex-shrink-0">{COUNTRY_FLAGS[org.country] ?? '🏳️'}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-heading font-semibold text-white truncate">{COUNTRY_NAMES[org.country] ?? org.orgName}</p>
                      <p className="text-xs text-white/30 font-body truncate">{org.orgName}</p>
                    </div>
                    <div className="flex gap-4 flex-shrink-0">
                      <div className="text-center">
                        <p className="text-sm font-bold text-white">{org.sessions}</p>
                        <p className="text-[10px] text-white/30 font-body">{t('adminAnalytics.sessions')}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-bold text-sky-300">{org.pageViews}</p>
                        <p className="text-[10px] text-white/30 font-body">{t('adminAnalytics.views')}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-bold text-ember-400">{org.videoViews}</p>
                        <p className="text-[10px] text-white/30 font-body">{t('adminAnalytics.video')}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-bold text-amber-300">{org.storyViews}</p>
                        <p className="text-[10px] text-white/30 font-body">{t('adminAnalytics.stories')}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* ── VISITORS OVER TIME ── */}
          {chartData.length > 0 && (
            <div>
              <SectionHeader title={t('adminAnalytics.visitorsOverTime')} icon={TrendingUp} />
              <div className="p-5 rounded-2xl border border-white/6 bg-white/[0.02]">
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                    <defs>
                      <linearGradient id="gradVisitors" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f97316" stopOpacity={0.25} />
                        <stop offset="100%" stopColor="#f97316" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gradPages" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.2} />
                        <stop offset="100%" stopColor="#38bdf8" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis
                      dataKey="date"
                      tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10, fontFamily: 'var(--font-inter)' }}
                      tickLine={false} axisLine={false}
                      interval={Math.floor(chartData.length / 6)}
                    />
                    <YAxis tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} tickLine={false} axisLine={false} />
                    <Tooltip content={<ChartTooltip />} />
                    <Area type="monotone" dataKey={t('adminAnalytics.visitorsToday')} stroke={CHART_COLORS.primary} fill="url(#gradVisitors)" strokeWidth={2} dot={false} />
                    <Area type="monotone" dataKey={t('adminAnalytics.pageViews')} stroke={CHART_COLORS.secondary} fill="url(#gradPages)" strokeWidth={1.5} dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* ── CONTENT PERFORMANCE ── */}
          {chartData.length > 0 && (
            <div>
              <SectionHeader title={t('adminAnalytics.contentPerformance')} icon={Eye} />
              <div className="p-5 rounded-2xl border border-white/6 bg-white/[0.02]">
                <ResponsiveContainer width="100%" height={160}>
                  <BarChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} tickLine={false} axisLine={false} interval={Math.floor(chartData.length / 6)} />
                    <YAxis tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} tickLine={false} axisLine={false} />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey={t('adminAnalytics.video')} fill="#f97316" radius={[3, 3, 0, 0]} opacity={0.85} />
                    <Bar dataKey={t('adminAnalytics.stories')} fill="#fbbf24" radius={[3, 3, 0, 0]} opacity={0.85} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* ── TOP CONTENT + DEVICE ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {/* Top pages */}
            <div className="p-5 rounded-2xl border border-white/6 bg-white/[0.02]">
              <SectionHeader title={t('adminAnalytics.topPages')} icon={Eye} />
              {data.topPages.length === 0 ? (
                <p className="text-white/20 text-xs font-body text-center py-4">{t('adminAnalytics.noData')}</p>
              ) : (
                <div className="space-y-2">
                  {data.topPages.map((p, i) => {
                    const max = data.topPages[0].views;
                    return (
                      <div key={p.page} className="flex items-center gap-3">
                        <span className="text-[10px] text-white/15 font-body w-4 flex-shrink-0">{i + 1}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between mb-1">
                            <span className="text-xs text-white/55 font-body truncate max-w-[180px]">{p.page || '/'}</span>
                            <span className="text-xs text-white/30 font-body ml-2">{p.views}</span>
                          </div>
                          <div className="h-1 rounded-full bg-white/5 overflow-hidden">
                            <motion.div className="h-full rounded-full" style={{ background: 'linear-gradient(90deg,#ea580c,#f97316)' }}
                              initial={{ width: 0 }} animate={{ width: `${Math.round((p.views / max) * 100)}%` }}
                              transition={{ duration: 0.5, delay: i * 0.06 }} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Device + Language breakdown */}
            <div className="space-y-4">
              {/* Device pie */}
              <div className="p-5 rounded-2xl border border-white/6 bg-white/[0.02]">
                <SectionHeader title={t('adminAnalytics.deviceUsage')} icon={Monitor} />
                {data.deviceBreakdown.length === 0 ? (
                  <p className="text-white/20 text-xs font-body text-center py-3">{t('adminAnalytics.noData')}</p>
                ) : (
                  <div className="flex items-center gap-4">
                    <PieChart width={80} height={80}>
                      <Pie data={data.deviceBreakdown} cx={35} cy={35} innerRadius={22} outerRadius={35} dataKey="value" strokeWidth={0}>
                        {data.deviceBreakdown.map((d, i) => <Cell key={i} fill={d.color} />)}
                      </Pie>
                    </PieChart>
                    <div className="space-y-2 flex-1">
                      {data.deviceBreakdown.map(d => {
                        const total = data.deviceBreakdown.reduce((a, b) => a + b.value, 0);
                        const DevIcon = d.name === 'Mobile' ? Smartphone : d.name === 'Tablet' ? Tablet : Monitor;
                        return (
                          <div key={d.name} className="flex items-center gap-2">
                            <DevIcon className="w-3 h-3 flex-shrink-0" style={{ color: d.color }} />
                            <span className="text-xs text-white/50 font-body flex-1">{d.name}</span>
                            <span className="text-xs font-semibold font-body" style={{ color: d.color }}>
                              {total ? Math.round((d.value / total) * 100) : 0}%
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Language interest */}
              <div className="p-5 rounded-2xl border border-white/6 bg-white/[0.02]">
                <SectionHeader title={t('adminAnalytics.languageInterestClicks')} icon={Globe} />
                {langInterestData.every(d => d.value === 0) ? (
                  <p className="text-white/20 text-xs font-body text-center py-2">{t('adminAnalytics.noLanguageInterest')}</p>
                ) : (
                  <div className="space-y-2.5">
                    {langInterestData.map(d => {
                      const total = langInterestData.reduce((a, b) => a + b.value, 0);
                      return (
                        <div key={d.name}>
                          <div className="flex justify-between mb-1">
                            <span className="text-xs text-white/50 font-body">{d.name}</span>
                            <span className="text-xs font-body" style={{ color: d.fill }}>{d.value}</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                            <motion.div className="h-full rounded-full" style={{ background: d.fill }}
                              initial={{ width: 0 }} animate={{ width: total ? `${Math.round((d.value / total) * 100)}%` : '0%' }}
                              transition={{ duration: 0.6 }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── TOP CONTENT TABLES ── */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl border border-white/6 bg-white/[0.02]">
              <SectionHeader title={t('adminAnalytics.topStories')} icon={BookOpen} />
              <TopList items={data.topStories} emptyMsg={t('adminAnalytics.noStoryViews')} />
            </div>
            <div className="p-5 rounded-2xl border border-white/6 bg-white/[0.02]">
              <SectionHeader title={t('adminAnalytics.topVideos')} icon={Video} />
              <TopList items={data.topVideos} emptyMsg={t('adminAnalytics.noVideoViews')} />
            </div>
            <div className="p-5 rounded-2xl border border-white/6 bg-white/[0.02]">
              <SectionHeader title={t('adminAnalytics.topWorkshops')} icon={CalendarDays} />
              <TopList items={data.topWorkshops} emptyMsg={t('adminAnalytics.noWorkshopViews')} />
            </div>
          </div>

          {/* ── LANGUAGE BREAKDOWN CHART ── */}
          {data.langBreakdown.length > 0 && (
            <div>
              <SectionHeader title={t('adminAnalytics.visitorLanguage')} icon={Globe} />
              <div className="p-5 rounded-2xl border border-white/6 bg-white/[0.02]">
                <div className="flex items-center gap-6">
                  <PieChart width={120} height={120}>
                    <Pie data={data.langBreakdown} cx={55} cy={55} innerRadius={32} outerRadius={52} dataKey="value" strokeWidth={0}>
                      {data.langBreakdown.map((d, i) => <Cell key={i} fill={d.color} />)}
                    </Pie>
                  </PieChart>
                  <div className="space-y-3 flex-1">
                    {data.langBreakdown.map(d => {
                      const total = data.langBreakdown.reduce((a, b) => a + b.value, 0);
                      const pct = total ? Math.round((d.value / total) * 100) : 0;
                      return (
                        <div key={d.name}>
                          <div className="flex justify-between mb-1">
                            <span className="text-xs text-white/55 font-body">{d.name}</span>
                            <span className="text-xs font-semibold font-body" style={{ color: d.color }}>{pct}% · {d.value}</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                            <motion.div className="h-full rounded-full" style={{ background: d.color }}
                              initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.5 }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Empty state when no events yet */}
          {data.totals.pageViews === 0 && (
            <div className="flex flex-col items-center py-16 text-center">
              <div className="w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/6 flex items-center justify-center mb-4">
                <TrendingUp className="w-6 h-6 text-white/15" />
              </div>
              <p className="text-white/30 font-heading font-semibold text-base mb-1">{t('adminAnalytics.noAnalyticsData')}</p>
              <p className="text-white/18 font-body text-sm max-w-xs">
                {t('adminAnalytics.analyticsAutoTracked')}
              </p>
            </div>
          )}

        </div>
      )}
    </div>
  );
}

export default function AnalyticsAdmin() {
  return (
    <AdminShell>
      <AdminAuthGuard>
        <AnalyticsAdminInner />
      </AdminAuthGuard>
    </AdminShell>
  );
}
