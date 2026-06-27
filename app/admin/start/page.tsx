'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import AdminShell from '@/components/admin/AdminShell';
import AdminAuthGuard from '@/components/admin/AdminAuthGuard';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { useOrgFilter } from '@/hooks/useOrgFilter';
import { useLanguage } from '@/hooks/useLanguage';
import { supabase } from '@/lib/supabase';
import { BookOpen, CalendarDays, Images, ArrowRight, CircleCheck as CheckCircle2, Circle, Globe, Rocket, Sparkles } from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────

interface ContentCounts {
  stories: number;
  events: number;
  galleries: number;
}

type StepStatus = 'done' | 'current' | 'upcoming';

interface SetupStep {
  key: string;
  icon: React.ElementType;
  href: string;
  status: StepStatus;
  count: number;
}

// ─── Labels (all 5 locales inline — keeps the page self-contained) ─────────

const LABELS: Record<string, Record<string, string>> = {
  nl: {
    subtitle:       'Country Start',
    title:          'Aan de slag',
    description:    'Volg deze stappen om je land klaar te maken voor de publieke lancering.',
    org:            'Organisatie',
    loadingCounts:  'Laden…',
    stepStories:    'Hidden Battle verhalen',
    stepStoriesDesc:'Publiceer minstens één verhaal om jongeren te bereiken.',
    stepEvents:     'Events & workshops',
    stepEventsDesc: 'Plan een evenement of workshop en maak het zichtbaar.',
    stepGalleries:  'Galerijen',
    stepGalleriesDesc:'Voeg foto\'s toe om de sfeer te tonen.',
    badgeDone:      'Compleet',
    badgeCurrent:   'Volgende stap',
    badgeUpcoming:  'Later',
    countLabel:     'gepubliceerd',
    actionAdd:      'Toevoegen',
    actionView:     'Bekijken',
    completeTitle:  'Land setup compleet',
    completeBody:   'Alle basis content is aanwezig. Je land is klaar voor de publieke lancering!',
    launchLabel:    'Klaar voor lancering',
  },
  fr: {
    subtitle:       'Démarrage pays',
    title:          'Commencer',
    description:    'Suivez ces étapes pour préparer votre pays au lancement public.',
    org:            'Organisation',
    loadingCounts:  'Chargement…',
    stepStories:    'Histoires Hidden Battle',
    stepStoriesDesc:'Publiez au moins une histoire pour toucher les jeunes.',
    stepEvents:     'Événements & ateliers',
    stepEventsDesc: 'Planifiez un événement ou un atelier et rendez-le visible.',
    stepGalleries:  'Galeries',
    stepGalleriesDesc:'Ajoutez des photos pour montrer l\'ambiance.',
    badgeDone:      'Terminé',
    badgeCurrent:   'Prochaine étape',
    badgeUpcoming:  'Plus tard',
    countLabel:     'publié(s)',
    actionAdd:      'Ajouter',
    actionView:     'Voir',
    completeTitle:  'Configuration du pays terminée',
    completeBody:   'Tout le contenu de base est présent. Votre pays est prêt pour le lancement public !',
    launchLabel:    'Prêt pour le lancement',
  },
  en: {
    subtitle:       'Country Start',
    title:          'Get started',
    description:    'Follow these steps to prepare your country for the public launch.',
    org:            'Organisation',
    loadingCounts:  'Loading…',
    stepStories:    'Hidden Battle stories',
    stepStoriesDesc:'Publish at least one story to reach young people.',
    stepEvents:     'Events & workshops',
    stepEventsDesc: 'Schedule an event or workshop and make it visible.',
    stepGalleries:  'Galleries',
    stepGalleriesDesc:'Add photos to show the atmosphere.',
    badgeDone:      'Complete',
    badgeCurrent:   'Next step',
    badgeUpcoming:  'Later',
    countLabel:     'published',
    actionAdd:      'Add',
    actionView:     'View',
    completeTitle:  'Country setup complete',
    completeBody:   'All core content is present. Your country is ready for public launch!',
    launchLabel:    'Ready for launch',
  },
  pt: {
    subtitle:       'Início do país',
    title:          'Começar',
    description:    'Siga estes passos para preparar o seu país para o lançamento público.',
    org:            'Organização',
    loadingCounts:  'A carregar…',
    stepStories:    'Histórias Hidden Battle',
    stepStoriesDesc:'Publique pelo menos uma história para alcançar os jovens.',
    stepEvents:     'Eventos e workshops',
    stepEventsDesc: 'Agende um evento ou workshop e torne-o visível.',
    stepGalleries:  'Galerias',
    stepGalleriesDesc:'Adicione fotos para mostrar a atmosfera.',
    badgeDone:      'Completo',
    badgeCurrent:   'Próximo passo',
    badgeUpcoming:  'Mais tarde',
    countLabel:     'publicado(s)',
    actionAdd:      'Adicionar',
    actionView:     'Ver',
    completeTitle:  'Configuração do país completa',
    completeBody:   'Todo o conteúdo principal está presente. O seu país está pronto para o lançamento público!',
    launchLabel:    'Pronto para lançar',
  },
  es: {
    subtitle:       'Inicio del país',
    title:          'Comenzar',
    description:    'Sigue estos pasos para preparar tu país para el lanzamiento público.',
    org:            'Organización',
    loadingCounts:  'Cargando…',
    stepStories:    'Historias Hidden Battle',
    stepStoriesDesc:'Publica al menos una historia para llegar a los jóvenes.',
    stepEvents:     'Eventos y talleres',
    stepEventsDesc: 'Planifica un evento o taller y hazlo visible.',
    stepGalleries:  'Galerías',
    stepGalleriesDesc:'Añade fotos para mostrar el ambiente.',
    badgeDone:      'Completo',
    badgeCurrent:   'Siguiente paso',
    badgeUpcoming:  'Más tarde',
    countLabel:     'publicado(s)',
    actionAdd:      'Añadir',
    actionView:     'Ver',
    completeTitle:  'Configuración del país completa',
    completeBody:   'Todo el contenido principal está presente. ¡Tu país está listo para el lanzamiento público!',
    launchLabel:    'Listo para el lanzamiento',
  },
};

// ─── Step card ───────────────────────────────────────────────────────────────

function StepCard({
  step, index, l,
}: {
  step: SetupStep;
  index: number;
  l: Record<string, string>;
}) {
  const Icon = step.icon;
  const isDone     = step.status === 'done';
  const isCurrent  = step.status === 'current';

  const badgeLabel = isDone ? l.badgeDone : isCurrent ? l.badgeCurrent : l.badgeUpcoming;

  const badgeCls = isDone
    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
    : isCurrent
      ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
      : 'bg-white/[0.04] text-white/25 border-white/8';

  const borderCls = isDone
    ? 'border-emerald-500/20'
    : isCurrent
      ? 'border-amber-500/20'
      : 'border-white/6';

  const iconBgCls = isDone
    ? 'bg-emerald-500/10 border-emerald-500/20'
    : isCurrent
      ? 'bg-amber-500/10 border-amber-500/20'
      : 'bg-white/[0.04] border-white/8';

  const iconCls = isDone
    ? 'text-emerald-400'
    : isCurrent
      ? 'text-amber-400'
      : 'text-white/20';

  const stepLabels: [string, string][] = [
    [l.stepStories, l.stepStoriesDesc],
    [l.stepEvents, l.stepEventsDesc],
    [l.stepGalleries, l.stepGalleriesDesc],
  ];

  const [label, desc] = stepLabels[index] ?? [step.key, ''];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      className={`rounded-2xl border ${borderCls} bg-white/[0.02] p-5`}
    >
      <div className="flex items-start gap-4">
        {/* Step number + icon */}
        <div className="flex flex-col items-center gap-2 flex-shrink-0">
          <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${iconBgCls}`}>
            {isDone
              ? <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              : <Icon className={`w-5 h-5 ${iconCls}`} />
            }
          </div>
          <span className="text-[10px] font-semibold text-white/18 font-body">
            {String(index + 1).padStart(2, '0')}
          </span>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h3 className="font-heading font-semibold text-white text-sm">{label}</h3>
            <span className={`inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-lg border font-body ${badgeCls}`}>
              {badgeLabel}
            </span>
          </div>
          <p className="text-white/35 font-body text-xs leading-relaxed mb-3">{desc}</p>

          {/* Count + action */}
          <div className="flex items-center justify-between gap-3">
            {step.count > 0 ? (
              <span className="text-xs font-body text-emerald-400/70">
                {step.count} {l.countLabel}
              </span>
            ) : (
              <span className="text-xs font-body text-white/18">0 {l.countLabel}</span>
            )}
            <Link
              href={step.href}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold font-body transition-all duration-200 border ${
                isDone
                  ? 'border-emerald-500/20 text-emerald-400/60 hover:text-emerald-400 hover:border-emerald-500/40'
                  : isCurrent
                    ? 'border-amber-500/25 bg-amber-500/8 text-amber-400 hover:bg-amber-500/12 hover:border-amber-500/40'
                    : 'border-white/8 text-white/25 hover:text-white/45 hover:border-white/15'
              }`}
            >
              <ArrowRight className="w-3 h-3" />
              {isDone ? l.actionView : l.actionAdd}
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Page body (requires auth) ───────────────────────────────────────────────

function StartPageBody() {
  const { profile } = useAdminAuth();
  const { ownOrgId } = useOrgFilter();
  const { locale } = useLanguage();

  const l = LABELS[locale] ?? LABELS.nl;

  const [counts, setCounts] = useState<ContentCounts | null>(null);

  useEffect(() => {
    if (!ownOrgId) return;
    async function load() {
      const [storiesRes, eventsRes, galleriesRes] = await Promise.all([
        supabase.from('stories').select('id', { count: 'exact', head: true }).eq('organization_id', ownOrgId).eq('published', true),
        supabase.from('events').select('id', { count: 'exact', head: true }).eq('organization_id', ownOrgId).eq('published', true),
        supabase.from('gallery_albums').select('id', { count: 'exact', head: true }).eq('organization_id', ownOrgId).eq('published', true),
      ]);
      setCounts({
        stories:   storiesRes.count ?? 0,
        events:    eventsRes.count ?? 0,
        galleries: galleriesRes.count ?? 0,
      });
    }
    load();
  }, [ownOrgId]);

  const isComplete = counts
    ? counts.stories > 0 && counts.events > 0 && counts.galleries > 0
    : false;

  function getStatus(idx: number): StepStatus {
    if (!counts) return idx === 0 ? 'current' : 'upcoming';
    if (idx === 0) return counts.stories > 0 ? 'done' : 'current';
    if (idx === 1) {
      if (counts.stories === 0) return 'upcoming';
      return counts.events > 0 ? 'done' : 'current';
    }
    if (counts.events === 0) return 'upcoming';
    return counts.galleries > 0 ? 'done' : 'current';
  }

  const steps: SetupStep[] = [
    { key: 'stories',   icon: BookOpen,    href: '/admin/stories',   status: getStatus(0), count: counts?.stories ?? 0 },
    { key: 'events',    icon: CalendarDays, href: '/admin/events',    status: getStatus(1), count: counts?.events ?? 0 },
    { key: 'galleries', icon: Images,      href: '/admin/galerijen', status: getStatus(2), count: counts?.galleries ?? 0 },
  ];

  return (
    <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-2xl">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="mb-10"
      >
        <div className="flex items-center gap-3 mb-3">
          <div className="h-px w-8 bg-ember-500/40" />
          <span className="text-xs font-medium tracking-[0.2em] uppercase text-ember-400/50 font-body">
            {l.subtitle}
          </span>
        </div>
        <h1 className="font-heading font-bold text-white text-3xl sm:text-4xl tracking-tight mb-2">
          {l.title}
        </h1>
        <p className="text-white/38 font-body text-sm max-w-md mb-4">
          {l.description}
        </p>

        {/* Org badge */}
        {profile?.organization_id && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/8">
            <Globe className="w-3.5 h-3.5 text-ocean-400" />
            <span className="text-xs font-body text-white/50">
              {l.org}: <span className="text-white/75">{profile.organization_id}</span>
            </span>
          </div>
        )}
      </motion.div>

      {/* Completion banner */}
      {isComplete && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.06] p-5 mb-8 flex items-start gap-4"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center flex-shrink-0">
            <Rocket className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h2 className="font-heading font-semibold text-emerald-300 text-sm">{l.completeTitle}</h2>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-lg border bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-body">
                <Sparkles className="w-2.5 h-2.5" />
                {l.launchLabel}
              </span>
            </div>
            <p className="text-emerald-400/60 font-body text-xs leading-relaxed">{l.completeBody}</p>
          </div>
        </motion.div>
      )}

      {/* Progress indicator */}
      {counts && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex items-center gap-3 mb-6"
        >
          {steps.map((step, i) => (
            <div key={step.key} className="flex items-center gap-3">
              {i > 0 && (
                <div className={`h-px w-8 ${steps[i - 1].status === 'done' ? 'bg-emerald-500/40' : 'bg-white/8'}`} />
              )}
              <div className={`w-2 h-2 rounded-full ${
                step.status === 'done'    ? 'bg-emerald-400' :
                step.status === 'current' ? 'bg-amber-400 ring-2 ring-amber-400/20' :
                'bg-white/12'
              }`} />
            </div>
          ))}
          <span className="text-xs font-body text-white/25 ml-1">
            {steps.filter(s => s.status === 'done').length} / {steps.length}
          </span>
        </motion.div>
      )}

      {/* Steps */}
      <div className="space-y-3">
        {counts === null ? (
          <div className="flex items-center gap-2 py-8 text-white/20 text-sm font-body">
            <Circle className="w-4 h-4 animate-spin opacity-40" />
            {l.loadingCounts}
          </div>
        ) : (
          steps.map((step, i) => (
            <StepCard key={step.key} step={step} index={i} l={l} />
          ))
        )}
      </div>
    </div>
  );
}

// ─── Route ───────────────────────────────────────────────────────────────────

export default function AdminStartPage() {
  return (
    <AdminShell>
      <AdminAuthGuard>
        <StartPageBody />
      </AdminAuthGuard>
    </AdminShell>
  );
}
