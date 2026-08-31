'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import { useLanguageSettings } from '@/lib/use-language-settings';
import { LOCALE_FLAGS, LOCALE_LABELS, LOCALES, DEFAULT_LOCALE } from '@/lib/i18n/config';
import { supabase } from '@/lib/supabase';
import { useLanguage } from '@/hooks/useLanguage';
import {
  Globe, Check, Clock, EyeOff, Lock, Eye,
  Users, TrendingUp, Mail, ExternalLink, RefreshCw, ChevronDown,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────

interface WaitlistEntry {
  id: string;
  created_at: string;
  email: string;
  language: string;
  page_url: string | null;
  notified: boolean;
  source: string;
}

interface LangStats {
  total: number;
  notified: number;
  topPages: { page: string; count: number }[];
  recentEntries: WaitlistEntry[];
  byDay: { date: string; count: number }[];
}

// ─── Helpers ─────────────────────────────────────────────────

function fmt(d: string, dateLocale: string) {
  return new Intl.DateTimeFormat(dateLocale, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(d));
}

function fmtShort(d: string, dateLocale: string) {
  return new Intl.DateTimeFormat(dateLocale, { day: 'numeric', month: 'short' }).format(new Date(d));
}

function computeStats(entries: WaitlistEntry[], language: string, dateLocale: string): LangStats {
  const filtered = entries.filter(e => e.language === language);
  const pageCount: Record<string, number> = {};
  for (const e of filtered) {
    const page = e.page_url ?? '/';
    pageCount[page] = (pageCount[page] ?? 0) + 1;
  }
  const topPages = Object.entries(pageCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([page, count]) => ({ page, count }));

  // Last 7 days
  const now = Date.now();
  const byDay: { date: string; count: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now - i * 86400_000);
    const label = fmtShort(d.toISOString(), dateLocale);
    const count = filtered.filter(e => {
      const ed = new Date(e.created_at);
      return ed.toDateString() === d.toDateString();
    }).length;
    byDay.push({ date: label, count });
  }

  return {
    total: filtered.length,
    notified: filtered.filter(e => e.notified).length,
    topPages,
    recentEntries: filtered.slice(0, 8),
    byDay,
  };
}

// ─── Mini sparkline bar chart ─────────────────────────────────

function SparkBars({ data }: { data: { date: string; count: number }[] }) {
  const max = Math.max(...data.map(d => d.count), 1);
  return (
    <div className="flex items-end gap-1 h-10">
      {data.map((d, i) => (
        <div key={i} className="flex flex-col items-center gap-1 flex-1 group relative">
          <div
            className="w-full rounded-sm transition-all duration-300 group-hover:opacity-100"
            style={{
              height: `${Math.max((d.count / max) * 40, d.count > 0 ? 4 : 2)}px`,
              background: d.count > 0
                ? 'linear-gradient(to top, rgba(249,115,22,0.8), rgba(249,115,22,0.4))'
                : 'rgba(255,255,255,0.06)',
            }}
          />
          {d.count > 0 && (
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 hidden group-hover:flex items-center bg-black/80 text-white/80 text-[10px] px-1.5 py-0.5 rounded font-body whitespace-nowrap z-10">
              {d.date}: {d.count}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Language control card ────────────────────────────────────

function STATUS_CONFIG(locale: string, enabled: boolean, coming_soon: boolean, t: (key: string) => string) {
  if (locale === DEFAULT_LOCALE) return { label: t('adminLanguages.default'), cls: 'bg-teal-500/10 text-teal-400 border-teal-500/20', Icon: Lock };
  if (!enabled) return { label: t('adminLanguages.disabled'), cls: 'bg-white/5 text-white/30 border-white/8', Icon: EyeOff };
  if (coming_soon) return { label: t('adminLanguages.comingSoon'), cls: 'bg-amber-500/10 text-amber-400 border-amber-500/20', Icon: Clock };
  return { label: t('adminLanguages.active'), cls: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', Icon: Check };
}

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!on)}
      className={`relative rounded-full transition-colors duration-300 focus:outline-none flex-shrink-0`}
      style={{ width: 40, height: 22, background: on ? '#f97316' : 'rgba(255,255,255,0.10)' }}
    >
      <motion.span
        className="absolute top-[3px] w-4 h-4 rounded-full bg-white shadow-sm"
        animate={{ x: on ? 20 : 3 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      />
    </button>
  );
}

// ─── Main page ────────────────────────────────────────────────

export default function LanguagesAdmin() {
  const { t, locale } = useLanguage();
  const dateLocale = locale === 'pt' ? 'pt-PT' : 'nl-NL';
  const { settings, loading: settingsLoading, update } = useLanguageSettings();
  const [entries, setEntries] = useState<WaitlistEntry[]>([]);
  const [loadingEntries, setLoadingEntries] = useState(true);
  const [activeTab, setActiveTab] = useState<'settings' | 'en' | 'pt'>('settings');
  const [expandedEntry, setExpandedEntry] = useState<string | null>(null);

  const loadEntries = useCallback(async () => {
    setLoadingEntries(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase.from('language_waitlist') as any)
      .select('*')
      .order('created_at', { ascending: false });
    setEntries(data ?? []);
    setLoadingEntries(false);
  }, []);

  useEffect(() => { loadEntries(); }, [loadEntries]);

  const totalWaitlist = entries.length;
  const enStats = computeStats(entries, 'en', dateLocale);
  const ptStats = computeStats(entries, 'pt', dateLocale);

  const tabStats = activeTab === 'en' ? enStats : activeTab === 'pt' ? ptStats : null;

  return (
    <AdminShell>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-4xl">
        <div className="flex items-start justify-between mb-8">
          <AdminPageHeader
            title={t('adminLanguages.title')}
            description={t('adminLanguages.description')}
          />
          <button
            onClick={loadEntries}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-white/40 border border-white/8 hover:text-white/70 hover:border-white/15 transition-all font-body mt-1"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            {t('adminLanguages.refresh')}
          </button>
        </div>

        {/* Summary stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
          {[
            { label: t('adminLanguages.totalInterested'), value: totalWaitlist, icon: Users, color: 'text-white' },
            { label: t('adminLanguages.englishWaitlist'), value: enStats.total, icon: () => <span className="text-lg">🇬🇧</span>, color: 'text-sky-300', flag: true },
            { label: t('adminLanguages.portugueseWaitlist'), value: ptStats.total, icon: () => <span className="text-lg">🇧🇷</span>, color: 'text-emerald-300', flag: true },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="flex items-center gap-4 p-4 rounded-2xl border border-white/6 bg-white/[0.025]"
            >
              <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/8 flex items-center justify-center flex-shrink-0">
                {s.flag
                  ? <s.icon />
                  : <s.icon className={`w-4 h-4 ${s.color}`} />
                }
              </div>
              <div>
                <p className={`font-heading font-bold text-2xl leading-none ${s.color}`}>{s.value}</p>
                <p className="text-white/30 font-body text-xs mt-0.5">{s.label}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1.5 mb-6 flex-wrap">
          {[
            { key: 'settings' as const, label: t('adminLanguages.settings'), flag: null },
            { key: 'en' as const, label: t('adminLanguages.englishAnalytics'), flag: '🇬🇧' },
            { key: 'pt' as const, label: t('adminLanguages.portugueseAnalytics'), flag: '🇵🇹' },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium font-body transition-all duration-200 border ${
                activeTab === tab.key
                  ? 'bg-white/8 text-white border-white/15'
                  : 'bg-transparent text-white/40 border-white/6 hover:text-white/65 hover:border-white/12'
              }`}
            >
              {tab.flag ? <span>{tab.flag}</span> : <Globe className="w-3.5 h-3.5" />}
              {tab.label}
              {tab.key !== 'settings' && (
                <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold ${
                  activeTab === tab.key ? 'bg-white/10 text-white/70' : 'bg-white/5 text-white/25'
                }`}>
                  {tab.key === 'en' ? enStats.total : ptStats.total}
                </span>
              )}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">

          {/* ── SETTINGS TAB ── */}
          {activeTab === 'settings' && (
            <motion.div key="settings" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
              <div className="space-y-3 mb-8">
                {LOCALES.map((locale, i) => {
                  const s = settings[locale];
                  if (!s) return null;
                  const isDefault = locale === DEFAULT_LOCALE;
                  const cfg = STATUS_CONFIG(locale, s.enabled, s.coming_soon_mode, t);
                  const StatusIcon = cfg.Icon;

                  return (
                    <motion.div
                      key={locale}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }}
                      className={`rounded-2xl border p-5 transition-all duration-300 ${s.enabled ? 'border-white/8 bg-white/[0.025]' : 'border-white/4 bg-white/[0.012]'}`}
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-11 h-11 rounded-xl bg-white/[0.04] border border-white/8 flex items-center justify-center text-xl flex-shrink-0">
                          {LOCALE_FLAGS[locale]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2.5 mb-1">
                            <p className="font-heading font-semibold text-white text-sm">{LOCALE_LABELS[locale]}</p>
                            <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-lg border font-body ${cfg.cls}`}>
                              <StatusIcon className="w-2.5 h-2.5" />
                              {cfg.label}
                            </span>
                            {isDefault && <span className="text-[10px] text-white/25 font-body">({t('adminLanguages.standard')})</span>}
                          </div>
                          <p className="text-xs text-white/28 font-body mb-4">
                            /{locale !== DEFAULT_LOCALE ? locale : 'root'} ·{' '}
                            {isDefault ? t('adminLanguages.alwaysActive') : s.coming_soon_mode
                              ? t('adminLanguages.comingSoonOverlayActive')
                              : t('adminLanguages.fullyActive')}
                          </p>
                          {!isDefault && (
                            <div className="flex flex-wrap gap-5">
                              <label className="flex items-center gap-2.5 cursor-pointer">
                                <Toggle on={s.enabled} onChange={v => update(locale, { enabled: v })} />
                                <span className="text-xs text-white/40 font-body">
                                  {s.enabled ? <Eye className="w-3.5 h-3.5 text-emerald-400" /> : <EyeOff className="w-3.5 h-3.5 text-white/20" />}
                                </span>
                                <span className="text-xs text-white/35 font-body">{t('adminLanguages.visibleInNavigation')}</span>
                              </label>
                              {s.enabled && (
                                <label className="flex items-center gap-2.5 cursor-pointer">
                                  <Toggle on={s.coming_soon_mode} onChange={v => update(locale, { coming_soon_mode: v })} />
                                  <span className="text-xs text-white/40 font-body">
                                    {s.coming_soon_mode ? <Clock className="w-3.5 h-3.5 text-amber-400" /> : <Check className="w-3.5 h-3.5 text-white/20" />}
                                  </span>
                                  <span className="text-xs text-white/35 font-body">{t('adminLanguages.comingSoonOverlay')}</span>
                                </label>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      {!isDefault && (
                        <div className={`mt-4 px-3.5 py-2.5 rounded-xl text-xs font-body ${
                          !s.enabled ? 'bg-white/[0.02] text-white/22 border border-white/5' :
                          s.coming_soon_mode ? 'bg-amber-500/6 text-amber-400/55 border border-amber-500/10' :
                          'bg-emerald-500/6 text-emerald-400/55 border border-emerald-500/10'
                        }`}>
                          {!s.enabled
                            ? `${LOCALE_LABELS[locale]} ${t('adminLanguages.hiddenMessage')}`
                            : s.coming_soon_mode
                              ? t('adminLanguages.waitlistOverlayMessage')
                              : `${LOCALE_LABELS[locale]} ${t('adminLanguages.fullyActiveMessage')}`}
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>

              {/* Info block */}
              <div className="rounded-2xl border border-white/6 p-5 bg-white/[0.015]">
                <div className="flex items-start gap-3">
                  <Globe className="w-4 h-4 text-white/25 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-heading font-semibold text-white/45 text-sm mb-2">{t('adminLanguages.futureBulkNotification')}</p>
                    <p className="text-xs text-white/25 font-body leading-relaxed">
                      {t('adminLanguages.bulkNotificationBody')}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ── ANALYTICS TAB (en / pt) ── */}
          {(activeTab === 'en' || activeTab === 'pt') && tabStats && (
            <motion.div key={activeTab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>

              {/* Stats row */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
                {[
                  { label: t('adminLanguages.totalSignedUp'), value: tabStats.total, color: 'text-white' },
                  { label: t('adminLanguages.alreadyNotified'), value: tabStats.notified, color: 'text-teal-300' },
                  { label: t('adminLanguages.stillWaiting'), value: tabStats.total - tabStats.notified, color: 'text-amber-300' },
                ].map((s, i) => (
                  <div key={i} className="p-4 rounded-2xl border border-white/6 bg-white/[0.025]">
                    <p className={`font-heading font-bold text-2xl leading-none ${s.color}`}>{s.value}</p>
                    <p className="text-white/28 font-body text-xs mt-1">{s.label}</p>
                  </div>
                ))}
              </div>

              {/* Growth chart */}
              <div className="p-5 rounded-2xl border border-white/6 bg-white/[0.02] mb-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-3.5 h-3.5 text-ember-400" />
                    <p className="text-xs font-semibold text-white/50 font-body uppercase tracking-wide">{t('adminLanguages.last7Days')}</p>
                  </div>
                  <p className="text-xs text-white/25 font-body">
                    {tabStats.byDay.reduce((a, d) => a + d.count, 0)} {t('adminLanguages.newSignups')}
                  </p>
                </div>
                {tabStats.total === 0 ? (
                  <div className="flex items-center justify-center h-10 text-white/15 text-xs font-body">{t('adminLanguages.noSignups')}</div>
                ) : (
                  <SparkBars data={tabStats.byDay} />
                )}
                <div className="flex justify-between mt-1.5">
                  {tabStats.byDay.map((d, i) => (
                    <span key={i} className="text-[9px] text-white/15 font-body flex-1 text-center">{i === 0 || i === 3 || i === 6 ? d.date : ''}</span>
                  ))}
                </div>
              </div>

              {/* Top pages */}
              {tabStats.topPages.length > 0 && (
                <div className="p-5 rounded-2xl border border-white/6 bg-white/[0.02] mb-6">
                  <p className="text-xs font-semibold text-white/40 font-body uppercase tracking-wide mb-3">{t('adminLanguages.topSignupPages')}</p>
                  <div className="space-y-2">
                    {tabStats.topPages.map((p, i) => {
                      const pct = Math.round((p.count / tabStats.total) * 100);
                      return (
                        <div key={i} className="flex items-center gap-3">
                          <span className="text-[10px] font-semibold text-white/20 font-body w-4 flex-shrink-0">{i + 1}</span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs text-white/55 font-body truncate max-w-[200px]">{p.page || '/'}</span>
                              <span className="text-xs text-white/30 font-body ml-2 flex-shrink-0">{p.count}</span>
                            </div>
                            <div className="h-1 rounded-full bg-white/5 overflow-hidden">
                              <motion.div
                                className="h-full rounded-full"
                                style={{ background: 'linear-gradient(90deg, #ea580c, #f97316)' }}
                                initial={{ width: 0 }}
                                animate={{ width: `${pct}%` }}
                                transition={{ duration: 0.6, delay: i * 0.08 }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Recent signups list */}
              <div className="p-5 rounded-2xl border border-white/6 bg-white/[0.02]">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs font-semibold text-white/40 font-body uppercase tracking-wide">{t('adminLanguages.recentSignups')}</p>
                  {loadingEntries && <RefreshCw className="w-3.5 h-3.5 text-white/20 animate-spin" />}
                </div>
                {tabStats.recentEntries.length === 0 ? (
                  <div className="flex flex-col items-center py-10">
                    <Mail className="w-6 h-6 text-white/10 mb-2" />
                    <p className="text-white/20 font-body text-xs">{t('adminLanguages.noSignups')}</p>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {tabStats.recentEntries.map(entry => (
                      <div key={entry.id}>
                        <button
                          onClick={() => setExpandedEntry(expandedEntry === entry.id ? null : entry.id)}
                          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-white/[0.04] transition-colors duration-150 text-left"
                        >
                          <div className="w-7 h-7 rounded-lg bg-white/[0.04] border border-white/6 flex items-center justify-center flex-shrink-0">
                            <Mail className="w-3 h-3 text-white/25" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-white/70 font-body truncate">{entry.email}</p>
                            <p className="text-[10px] text-white/25 font-body">{fmt(entry.created_at, dateLocale)}</p>
                          </div>
                          {entry.notified && (
                            <span className="text-[10px] text-teal-400 font-body flex-shrink-0 flex items-center gap-1">
                              <Check className="w-2.5 h-2.5" />{t('adminLanguages.notified')}
                            </span>
                          )}
                          <ChevronDown className={`w-3.5 h-3.5 text-white/20 flex-shrink-0 transition-transform duration-200 ${expandedEntry === entry.id ? 'rotate-180' : ''}`} />
                        </button>
                        <AnimatePresence>
                          {expandedEntry === entry.id && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="mx-3.5 mb-2 px-3.5 py-3 rounded-xl bg-white/[0.025] border border-white/6 text-xs font-body space-y-1.5">
                                <div className="flex justify-between">
                                  <span className="text-white/30">{t('adminLanguages.page')}</span>
                                  <span className="text-white/55 truncate max-w-[180px]">{entry.page_url ?? '—'}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-white/30">{t('adminLanguages.source')}</span>
                                  <span className="text-white/55">{entry.source}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-white/30">{t('adminLanguages.email')}</span>
                                  <a
                                    href={`mailto:${entry.email}`}
                                    className="text-teal-400 hover:text-teal-300 flex items-center gap-1 transition-colors"
                                  >
                                    {entry.email}
                                    <ExternalLink className="w-2.5 h-2.5" />
                                  </a>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </AdminShell>
  );
}
