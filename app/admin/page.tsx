'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import AdminShell from '@/components/admin/AdminShell';
import { BookOpen, Video, CalendarDays, Heart, Image as ImageIcon, ArrowRight, LayoutGrid, FileText, Images, ClipboardList, Mail, Check, CircleAlert as AlertCircle, Loader as Loader2, Languages, ChartBar as BarChart2, Ticket } from 'lucide-react';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

const SECTIONS = [
  {
    href: '/admin/analytics',
    icon: BarChart2,
    title: 'Analytics',
    description: 'Bezoekersstatistieken, populaire content, taalinteresse en device gebruik.',
    accent: 'ocean',
  },
  {
    href: '/admin/events',
    icon: Ticket,
    title: 'Events',
    description: 'Maak en beheer workshops en evenementen. Bekijk inschrijvingen en capaciteit.',
    accent: 'ember',
  },
  {
    href: '/admin/website-inhoud',
    icon: FileText,
    title: 'Website Inhoud',
    description: 'Bewerk titels, teksten en CTA-knoppen op de homepage, Over ons en andere pagina\'s.',
    accent: 'help',
  },
  {
    href: '/admin/stories',
    icon: BookOpen,
    title: 'Verhalen',
    description: 'Schrijf en publiceer Hidden Battles verhalen. Beheer secties, reveals en categorieën.',
    accent: 'ocean',
  },
  {
    href: '/admin/videos',
    icon: Video,
    title: 'Video verhalen',
    description: 'Voeg video succesverhalen toe. Stel intro tekst en reflecties in.',
    accent: 'ember',
  },
  {
    href: '/admin/workshops',
    icon: CalendarDays,
    title: 'Workshops',
    description: 'Publiceer workshops, galerijen en beheer aanvragen.',
    accent: 'teal',
  },
  {
    href: '/admin/aanvragen',
    icon: ClipboardList,
    title: 'Workshop aanvragen',
    description: 'Bekijk en beheer alle binnengekomen workshop aanvragen van scholen en organisaties.',
    accent: 'sky',
  },
  {
    href: '/admin/galerijen',
    icon: Images,
    title: 'Galerijen',
    description: 'Beheer foto- en videogalerijen. Koppel albums aan workshops en evenementen.',
    accent: 'teal',
  },
  {
    href: '/admin/daily',
    icon: Heart,
    title: 'Dagelijkse steun',
    description: 'Beheer dagelijkse tips, nachtgedachten en motivatiemomenten.',
    accent: 'rose',
  },
  {
    href: '/admin/media',
    icon: ImageIcon,
    title: 'Media bibliotheek',
    description: 'Bekijk en beheer alle afbeeldingen en media bestanden.',
    accent: 'amber',
  },
  {
    href: '/admin/modules',
    icon: LayoutGrid,
    title: 'Site modules',
    description: 'Schakel pagina\'s en functies in of uit. Bepaal wat zichtbaar is op de website.',
    accent: 'slate',
  },
  {
    href: '/admin/languages',
    icon: Languages,
    title: 'Taalinstellingen',
    description: 'Beheer actieve talen, coming soon overlays en de meertalige configuratie.',
    accent: 'ocean',
  },
];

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

function EmailStatusWidget() {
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
      if (data.ok) { setStatus('ok'); setMsg('Test e-mail verstuurd naar info@projecthelp.nl'); }
      else { setStatus('error'); setMsg(data.error ?? 'Onbekende fout'); }
    } catch (e: unknown) {
      setStatus('error');
      setMsg(e instanceof Error ? e.message : 'Verbindingsfout');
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
          <p className="font-heading font-semibold text-white text-sm">E-mail systeem</p>
          <p className="text-white/30 font-body text-xs">Resend · info@projecthelp.nl</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-emerald-400 font-body text-xs">Actief</span>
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
        {status === 'loading' ? 'Versturen…' : status === 'ok' ? 'Verstuurd!' : status === 'error' ? 'Mislukt' : 'Test e-mail versturen'}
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
              Beheeromgeving
            </span>
          </div>
          <h1 className="font-heading font-bold text-white text-3xl sm:text-4xl tracking-tight mb-2">
            Project HELP Studio
          </h1>
          <p className="text-white/38 font-body text-sm max-w-md">
            Publiceer verhalen, video getuigenissen en dagelijkse steun content voor jongeren.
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

        {/* Email status */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="mt-8"
        >
          <EmailStatusWidget />
        </motion.div>

        {/* Footer note */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-white/15 font-body text-xs mt-6"
        >
          Project HELP · Beheeromgeving · Niet publiekelijk toegankelijk
        </motion.p>
      </div>
    </AdminShell>
  );
}
