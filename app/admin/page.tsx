'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import AdminShell from '@/components/admin/AdminShell';
import { useLanguage } from '@/hooks/useLanguage';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { supabase } from '@/lib/supabase';
import { BookOpen, Video, CalendarDays, Heart, Image as ImageIcon, ArrowRight, LayoutGrid, FileText, Images, ClipboardList, Mail, Check, CircleAlert as AlertCircle, Loader as Loader2, Languages, ChartBar as BarChart2, Ticket, MapPin, Sparkles, CircleCheck as CheckCircle2, GraduationCap } from 'lucide-react';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

const ACCENT_STYLES: Record<string, { icon: string; border: string; bg: string; glow: string }> = {
  help:   { icon: 'text-yellow-400', border: 'border-yellow-500/20', bg: 'bg-yellow-500/8',  glow: 'hover:shadow-[0_0_30px_rgba(255,209,0,0.07)]' },
  ocean:  { icon: 'text-ocean-400',  border: 'border-ocean-500/20',  bg: 'bg-ocean-500/8',   glow: 'hover:shadow-[0_0_30px_rgba(59,130,246,0.08)]' },
  ember:  { icon: 'text-ember-400',  border: 'border-ember-500/20',  bg: 'bg-ember-500/8',   glow: 'hover:shadow-[0_0_30px_rgba(249,115,22,0.08)]' },
  teal:   { icon: 'text-teal-400',   border: 'border-teal-500/20',   bg: 'bg-teal-500/8',    glow: 'hover:shadow-[0_0_30px_rgba(20,184,166,0.08)]' },
  sky:    { icon: 'text-sky-400',    border: 'border-sky-500/20',    bg: 'bg-sky-500/8',     glow: 'hover:shadow-[0_0_30px_rgba(56,189,248,0.08)]' },
  rose:   { icon: 'text-rose-400',   border: 'border-rose-500/20',   bg: 'bg-rose-500/8',    glow: 'hover:shadow-[0_0_30px_rgba(244,63,94,0.08)]' },
  amber:  { icon: 'text-amber-400',  border: 'border-amber-500/20',  bg: 'bg-amber-500/8',   glow: 'hover:shadow-[0_0_30px_rgba(245,158,11,0.08)]' },
  slate:  { icon: 'text-slate-400',  border: 'border-slate-500/20',  bg: 'bg-slate-500/8',   glow: 'hover:shadow-[0_0_30px_rgba(148,163,184,0.06)]' },
};

interface GuidanceCounts {
  stories: number;
  events: number;
  galleries: number;
}

type GuidanceState = 'loading' | 'no_stories' | 'no_events' | 'no_galleries' | 'complete';

function getGuidanceState(counts: GuidanceCounts | null): GuidanceState {
  if (!counts) return 'loading';
  if (counts.stories === 0) return 'no_stories';
  if (counts.events === 0) return 'no_events';
  if (counts.galleries === 0) return 'no_galleries';
  return 'complete';
}

function CountryGuidanceEngine({ orgId, t }: { orgId: string | null; t: (key: string) => string }) {
  const [counts, setCounts] = useState<GuidanceCounts | null>(null);

  useEffect(() => {
    if (!orgId) return;

    async function fetchCounts() {
      const [storiesRes, eventsRes, galleriesRes] = await Promise.all([
        supabase.from('stories').select('id', { count: 'exact', head: true }).eq('organization_id', orgId!),
        supabase.from('events').select('id', { count: 'exact', head: true }).eq('organization_id', orgId!),
        supabase.from('gallery_albums').select('id', { count: 'exact', head: true }).eq('organization_id', orgId!),
      ]);
      setCounts({
        stories:   storiesRes.count ?? 0,
        events:    eventsRes.count ?? 0,
        galleries: galleriesRes.count ?? 0,
      });
    }

    fetchCounts();
  }, [orgId]);

  const state = getGuidanceState(counts);

  const steps: Array<{ label: string; href: string; done: boolean }> = counts
    ? [
        { label: t('adminDashboard.guidanceStories'),   href: '/admin/stories',   done: counts.stories > 0 },
        { label: t('adminDashboard.guidanceEvents'),    href: '/admin/events',    done: counts.events > 0 },
        { label: t('adminDashboard.guidanceGalleries'), href: '/admin/galerijen', done: counts.galleries > 0 },
      ]
    : [];

  const recommendation =
    state === 'loading'      ? t('adminDashboard.guidanceLoading') :
    state === 'complete'     ? t('adminDashboard.guidanceComplete') :
    state === 'no_stories'   ? t('adminDashboard.guidanceNoStories') :
    state === 'no_events'    ? t('adminDashboard.guidanceNoEvents') :
                               t('adminDashboard.guidanceNoGalleries');

  const actionHref =
    state === 'no_stories'   ? '/admin/stories' :
    state === 'no_events'    ? '/admin/events' :
    state === 'no_galleries' ? '/admin/galerijen' : null;

  return (
    <div className="rounded-2xl border border-white/6 bg-white/[0.015] p-5">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/18 flex items-center justify-center">
          <MapPin className="w-4 h-4 text-amber-400" />
        </div>
        <div>
          <p className="font-heading font-semibold text-white text-sm">{t('adminDashboard.guidanceTitle')}</p>
        </div>
        {state === 'complete' && (
          <div className="ml-auto">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          </div>
        )}
      </div>

      {/* Progress steps */}
      {counts && (
        <div className="flex items-center gap-2 mb-4">
          {steps.map((step, i) => (
            <div key={step.label} className="flex items-center gap-2">
              {i > 0 && <div className={`h-px w-4 ${steps[i - 1].done ? 'bg-emerald-500/40' : 'bg-white/10'}`} />}
              <div className="flex items-center gap-1.5">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center border ${step.done ? 'bg-emerald-500/15 border-emerald-500/30' : 'bg-white/5 border-white/10'}`}>
                  {step.done
                    ? <Check className="w-2.5 h-2.5 text-emerald-400" />
                    : <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
                  }
                </div>
                <span className={`text-xs font-body ${step.done ? 'text-emerald-400' : 'text-white/30'}`}>{step.label}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Recommendation */}
      <div className={`rounded-xl p-3 mb-3 ${state === 'complete' ? 'bg-emerald-500/8 border border-emerald-500/15' : 'bg-amber-500/8 border border-amber-500/15'}`}>
        <div className="flex items-start gap-2">
          <Sparkles className={`w-3.5 h-3.5 mt-0.5 flex-shrink-0 ${state === 'complete' ? 'text-emerald-400' : 'text-amber-400'}`} />
          <p className={`text-xs font-body leading-relaxed ${state === 'complete' ? 'text-emerald-300' : 'text-amber-300'}`}>
            {recommendation}
          </p>
        </div>
      </div>

      {/* Action button */}
      {actionHref && (
        <Link
          href={actionHref}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold border border-amber-500/20 text-amber-400/70 hover:text-amber-400 hover:border-amber-500/40 transition-all font-body"
        >
          <ArrowRight className="w-3.5 h-3.5" />
          {t('adminDashboard.guidanceAction')}
        </Link>
      )}
    </div>
  );
}

function EmailStatusWidget({ t }: { t: (key: string) => string }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle');
  const [msg, setMsg] = useState('');

  const runTest = async () => {
    setStatus('loading');
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/send-test-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` },
        body: JSON.stringify({ to: 'info@projecthelp.nl' }),
      });
      const data = await res.json();
      if (data.ok) { setStatus('ok'); setMsg(t('adminDashboard.testEmailSuccess')); }
      else { setStatus('error'); setMsg(data.error ?? t('adminDashboard.testEmailError')); }
    } catch (e: unknown) {
      setStatus('error');
      setMsg(e instanceof Error ? e.message : t('adminDashboard.testEmailConnErr'));
    }
    setTimeout(() => setStatus('idle'), 5000);
  };

  return (
    <div className="rounded-2xl border border-white/6 bg-white/[0.015] p-5">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/18 flex items-center justify-center">
          <Mail className="w-4 h-4 text-emerald-400" />
        </div>
        <div>
          <p className="font-heading font-semibold text-white text-sm">{t('adminDashboard.emailSystem')}</p>
          <p className="text-white/30 font-body text-xs">{t('adminDashboard.emailAddress')}</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-emerald-400 font-body text-xs">{t('adminDashboard.emailActive')}</span>
        </div>
      </div>
      <button
        onClick={runTest}
        disabled={status === 'loading'}
        className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold border border-white/8 text-white/50 hover:text-white/80 hover:border-white/15 transition-all disabled:opacity-50 font-body"
      >
        {status === 'loading' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> :
         status === 'ok'      ? <Check className="w-3.5 h-3.5 text-emerald-400" /> :
         status === 'error'   ? <AlertCircle className="w-3.5 h-3.5 text-rose-400" /> :
         <Mail className="w-3.5 h-3.5" />}
        {status === 'loading' ? t('adminDashboard.testEmailSending') :
         status === 'ok'      ? t('adminDashboard.testEmailSent') :
         status === 'error'   ? t('adminDashboard.testEmailFailed') :
         t('adminDashboard.testEmail')}
      </button>
      <AnimatePresence>
        {msg && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`mt-2 text-xs font-body text-center ${status === 'ok' ? 'text-emerald-400' : 'text-rose-400'}`}
          >
            {msg}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AdminDashboard() {
  const { t } = useLanguage();
  const { profile } = useAdminAuth();

  const orgId = profile?.organization_id ?? null;

  const SECTIONS = [
    { href: '/admin/analytics',      icon: BarChart2,    title: t('adminDashboard.sectionAnalytics'),  description: t('adminDashboard.sectionAnalyticsDesc'),  accent: 'ocean' },
    { href: '/admin/events',         icon: Ticket,       title: t('adminDashboard.sectionEvents'),     description: t('adminDashboard.sectionEventsDesc'),     accent: 'ember' },
    { href: '/admin/website-inhoud', icon: FileText,     title: t('adminDashboard.sectionContent'),    description: t('adminDashboard.sectionContentDesc'),    accent: 'help' },
    { href: '/admin/stories',        icon: BookOpen,     title: t('adminDashboard.sectionStories'),    description: t('adminDashboard.sectionStoriesDesc'),    accent: 'ocean' },
    { href: '/admin/videos',         icon: Video,        title: t('adminDashboard.sectionVideos'),     description: t('adminDashboard.sectionVideosDesc'),     accent: 'ember' },
    { href: '/admin/workshops',      icon: CalendarDays, title: t('adminDashboard.sectionWorkshops'),  description: t('adminDashboard.sectionWorkshopsDesc'),  accent: 'teal' },
    { href: '/admin/aanvragen',      icon: ClipboardList,title: t('adminDashboard.sectionRequests'),   description: t('adminDashboard.sectionRequestsDesc'),   accent: 'sky' },
    { href: '/admin/galerijen',      icon: Images,       title: t('adminDashboard.sectionGalleries'),  description: t('adminDashboard.sectionGalleriesDesc'),  accent: 'teal' },
    { href: '/admin/daily',          icon: Heart,        title: t('adminDashboard.sectionDaily'),      description: t('adminDashboard.sectionDailyDesc'),      accent: 'rose' },
    { href: '/admin/media',          icon: ImageIcon,    title: t('adminDashboard.sectionMedia'),      description: t('adminDashboard.sectionMediaDesc'),      accent: 'amber' },
    { href: '/admin/modules',        icon: LayoutGrid,   title: t('adminDashboard.sectionModules'),    description: t('adminDashboard.sectionModulesDesc'),    accent: 'slate' },
    { href: '/admin/languages',      icon: Languages,    title: t('adminDashboard.sectionLanguages'),  description: t('adminDashboard.sectionLanguagesDesc'),  accent: 'ocean' },
    { href: '/admin/leer-vandaag',   icon: GraduationCap,title: 'Leer Vandaag',                          description: 'Materiaalbehoeften, aanbiedingen en workshops beheren',                   accent: 'teal'  },
  ];

  return (
    <AdminShell>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-4xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mb-10"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="h-px w-8 bg-ember-500/40" />
            <span className="text-xs font-medium tracking-[0.2em] uppercase text-ember-400/50 font-body">
              {t('adminDashboard.subtitle')}
            </span>
          </div>
          <h1 className="font-heading font-bold text-white text-3xl sm:text-4xl tracking-tight mb-2">
            {t('adminDashboard.title')}
          </h1>
          <p className="text-white/38 font-body text-sm max-w-md">
            {t('adminDashboard.description')}
          </p>
        </motion.div>

        {/* Section grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {SECTIONS.map((section, i) => {
            const acc = ACCENT_STYLES[section.accent] ?? ACCENT_STYLES.slate;
            const Icon = section.icon;
            return (
              <motion.div
                key={section.href}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link href={section.href} className={`group block rounded-2xl border ${acc.border} bg-white/[0.025] p-5 transition-all duration-300 hover:bg-white/[0.04] ${acc.glow}`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-10 h-10 rounded-xl ${acc.bg} border ${acc.border} flex items-center justify-center`}>
                      <Icon className={`w-5 h-5 ${acc.icon}`} />
                    </div>
                    <ArrowRight className="w-4 h-4 text-white/20 group-hover:text-white/50 group-hover:translate-x-1 transition-all duration-200" />
                  </div>
                  <h2 className="font-heading font-semibold text-white text-base mb-1.5 group-hover:text-ember-50 transition-colors">
                    {section.title}
                  </h2>
                  <p className="text-white/35 font-body text-xs leading-relaxed">
                    {section.description}
                  </p>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Widgets row */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <CountryGuidanceEngine orgId={orgId} t={t} />
          <EmailStatusWidget t={t} />
        </motion.div>

        {/* Footer note */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-white/15 font-body text-xs mt-6"
        >
          {t('adminDashboard.footerNote')}
        </motion.p>
      </div>
    </AdminShell>
  );
}
