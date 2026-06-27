'use client';

import { motion } from 'framer-motion';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminAuthGuard from '@/components/admin/AdminAuthGuard';
import { useSiteModules } from '@/lib/site-modules';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { BookOpen, Video, Heart, CalendarDays, Radio, Users, Images, Eye, EyeOff, Loader as Loader2, Wallpaper, ShieldAlert } from 'lucide-react';

const MODULE_META: Record<string, { icon: typeof BookOpen; description: string; color: string }> = {
  hidden_battles:   { icon: BookOpen,    description: 'Tekstverhalen van jongeren op /verborgen-gevechten.',    color: 'ocean' },
  video_verhalen:   { icon: Video,       description: 'Video getuigenissen op /video-verhalen.',                 color: 'ember' },
  dagelijkse_steun: { icon: Heart,       description: 'Dagelijkse steun, stemming check en tools op /dagelijks.', color: 'rose' },
  help_wall:        { icon: Wallpaper,   description: 'Een muur vol hoop, kracht en positieve woorden op /HelpWall.', color: 'purple' },
  workshops:        { icon: CalendarDays, description: 'Workshops en aanvraagformulier op /groei.',               color: 'teal' },
  galerijen:        { icon: Images,       description: 'Foto- en videogalerijen op /galerijen.',                  color: 'amber' },
  live:             { icon: Radio,        description: 'Live sessies pagina op /live.',                           color: 'amber' },
  samen_verder:     { icon: Users,        description: 'Samen Verder programma (binnenkort).',                    color: 'slate' },
};

const COLOR_MAP: Record<string, string> = {
  ocean:  'bg-sky-500/10 border-sky-500/20 text-sky-400',
  ember:  'bg-orange-500/10 border-orange-500/20 text-orange-400',
  rose:   'bg-rose-500/10 border-rose-500/20 text-rose-400',
  teal:   'bg-teal-500/10 border-teal-500/20 text-teal-400',
  amber:  'bg-amber-500/10 border-amber-500/20 text-amber-400',
  purple: 'bg-violet-500/10 border-violet-500/20 text-violet-400',
  slate:  'bg-white/5 border-white/10 text-white/40',
};

export default function SiteModulesAdmin() {
  const { raw, loading, toggle } = useSiteModules();
  const { profile } = useAdminAuth();

  // super_admin and country_director may toggle modules; viewer and editor may only read.
  const canToggle = profile?.role === 'super_admin' || profile?.role === 'country_director';

  return (
    <AdminShell>
      <AdminAuthGuard>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-3xl">
        <AdminPageHeader
          title="Site modules"
          description="Schakel functionaliteiten van de website in of uit. Uitgeschakelde modules worden verborgen in de navigatie en zijn niet toegankelijk."
        />

        {loading ? (
          <div className="flex items-center gap-2 text-white/30 font-body text-sm py-8">
            <Loader2 className="w-4 h-4 animate-spin" />
            Modules laden…
          </div>
        ) : (
          <div className="space-y-3">
            {raw.map((mod, i) => {
              const meta = MODULE_META[mod.slug];
              if (!meta) return null;
              const Icon = meta.icon;
              const colorCls = COLOR_MAP[meta.color] ?? COLOR_MAP.slate;

              return (
                <motion.div
                  key={mod.slug}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`flex items-center gap-4 p-5 rounded-2xl border transition-all duration-300 ${
                    mod.enabled ? 'border-white/8 bg-white/[0.025]' : 'border-white/4 bg-white/[0.012]'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0 ${colorCls}`}>
                    <Icon className="w-4 h-4" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className={`font-heading font-semibold text-sm transition-colors ${mod.enabled ? 'text-white' : 'text-white/40'}`}>
                        {mod.label}
                      </p>
                      <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded font-body ${mod.enabled ? 'bg-emerald-500/12 text-emerald-400' : 'bg-white/6 text-white/30'}`}>
                        {mod.enabled ? 'Ingeschakeld' : 'Uitgeschakeld'}
                      </span>
                    </div>
                    <p className="text-xs text-white/30 font-body">{meta.description}</p>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-[10px] text-white/20 font-body hidden sm:block">
                      {mod.enabled ? 'Zichtbaar' : 'Verborgen'}
                    </span>
                    {canToggle ? (
                      <button
                        onClick={() => toggle(mod.slug, !mod.enabled)}
                        className={`relative w-11 h-6 rounded-full transition-colors duration-300 focus:outline-none ${mod.enabled ? 'bg-emerald-500' : 'bg-white/12'}`}
                        aria-label={mod.enabled ? `${mod.label} uitschakelen` : `${mod.label} inschakelen`}
                      >
                        <motion.span
                          className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm"
                          animate={{ x: mod.enabled ? 22 : 2 }}
                          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </button>
                    ) : (
                      <div
                        className="relative w-11 h-6 rounded-full bg-white/6 cursor-not-allowed opacity-50"
                        title="Onvoldoende rechten — vereist super_admin of country_director rol"
                      >
                        <span className={`absolute top-1 w-4 h-4 rounded-full bg-white/60 shadow-sm ${mod.enabled ? 'left-[22px]' : 'left-[2px]'}`} />
                      </div>
                    )}
                    <span className={`${mod.enabled ? 'text-emerald-400' : 'text-white/20'}`}>
                      {mod.enabled ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        <div className="mt-8 p-4 rounded-xl bg-white/[0.02] border border-white/6">
          <p className="text-xs text-white/30 font-body leading-relaxed">
            Wijzigingen worden direct doorgevoerd op de live website. Uitgeschakelde modules verdwijnen uit de navigatiebalk en bezoekers worden omgeleid als ze de URL direct bezoeken.
          </p>
        </div>

        {!canToggle && profile && (
          <div className="mt-4 flex items-start gap-2.5 px-4 py-3 rounded-xl bg-amber-500/[0.06] border border-amber-500/18">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400/70 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-amber-400/70 font-body leading-snug">
              Jouw rol (<span className="font-mono">{profile.role}</span>) heeft geen schrijfrechten op site modules. Neem contact op met een super_admin.
            </p>
          </div>
        )}
      </div>
      </AdminAuthGuard>
    </AdminShell>
  );
}
