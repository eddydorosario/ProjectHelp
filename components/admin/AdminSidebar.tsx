'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { BookOpen, Video, CalendarDays, Heart, Image as ImageIcon, Menu, X, LayoutDashboard, ArrowLeft, LayoutGrid, FileText, Images, ClipboardList, Languages, ChartBar as BarChart2, Ticket, Handshake, Wallpaper, Globe, Rocket, Inbox, Frame } from 'lucide-react';
import AdminAuthBadge from './AdminAuthBadge';
import AdminLanguageSwitcher from './AdminLanguageSwitcher';
import { useLanguage } from '@/hooks/useLanguage';

const NAV_KEYS = [
  { href: '/admin',                              tKey: 'nav.overview',        icon: LayoutDashboard },
  { href: '/admin/start',                        tKey: 'nav.start',           icon: Rocket          },
  { href: '/admin/analytics',                    tKey: 'nav.analytics',       icon: BarChart2       },
  { href: '/admin/events',                       tKey: 'nav.events',          icon: Ticket          },
  { href: '/admin/website-inhoud',               tKey: 'nav.websiteContent',  icon: FileText        },
  { href: '/admin/stories',                      tKey: 'nav.stories',         icon: BookOpen        },
  { href: '/admin/videos',                       tKey: 'nav.videoStories',    icon: Video           },
  { href: '/admin/workshops',                    tKey: 'nav.workshops',       icon: CalendarDays    },
  { href: '/admin/aanvragen',                    tKey: 'nav.requests',        icon: ClipboardList   },
  { href: '/admin/galerijen',                    tKey: 'nav.gallery',         icon: Images          },
  { href: '/admin/daily',                        tKey: 'nav.dailySupport',    icon: Heart           },
  { href: '/admin/helpwall',                     tKey: 'nav.helpwall',        icon: Wallpaper       },
  { href: '/admin/media',                        tKey: 'nav.media',           icon: ImageIcon       },
  { href: '/admin/modules',                      tKey: 'nav.siteModules',     icon: LayoutGrid      },
  { href: '/admin/languages',                    tKey: 'nav.languages',       icon: Languages       },
  { href: '/admin/partners',                     tKey: 'nav.partners',        icon: Handshake       },
  { href: '/admin/global-os',                    tKey: 'nav.globalOs',        icon: Globe           },
  { href: '/admin/global-os/access-requests',    tKey: 'nav.accessRequests',  icon: Inbox           },
  { href: '/admin/cover-studio',                  tKey: 'nav.coverStudio',     icon: Frame           },
];

// Admin-sidebar-specific labels not in the main dict
const SIDEBAR_LABELS: Record<string, Record<string, string>> = {
  nl: {
    'nav.overview': 'Overzicht', 'nav.start': 'Start', 'nav.analytics': 'Analytics', 'nav.events': 'Events',
    'nav.websiteContent': 'Website Inhoud', 'nav.stories': 'Verhalen',
    'nav.videoStories': 'Video verhalen', 'nav.workshops': 'Workshops',
    'nav.requests': 'Aanvragen', 'nav.gallery': 'Galerijen',
    'nav.dailySupport': 'Dagelijkse steun', 'nav.helpwall': 'Help Wall',
    'nav.media': 'Media', 'nav.siteModules': 'Site modules',
    'nav.languages': 'Talen', 'nav.partners': 'Partners', 'nav.globalOs': 'Global OS',
    'nav.accessRequests': 'Toegangsverzoeken',
    'nav.coverStudio': 'Cover Studio',
    'nav.backToSite': 'Terug naar website', 'nav.adminArea': 'Beheeromgeving',
  },
  fr: {
    'nav.overview': 'Vue d\'ensemble', 'nav.start': 'Démarrer', 'nav.analytics': 'Statistiques', 'nav.events': 'Événements',
    'nav.websiteContent': 'Contenu du site', 'nav.stories': 'Histoires',
    'nav.videoStories': 'Vidéo histoires', 'nav.workshops': 'Ateliers',
    'nav.requests': 'Demandes', 'nav.gallery': 'Galeries',
    'nav.dailySupport': 'Soutien quotidien', 'nav.helpwall': 'Mur d\'aide',
    'nav.media': 'Médias', 'nav.siteModules': 'Modules du site',
    'nav.languages': 'Langues', 'nav.partners': 'Partenaires', 'nav.globalOs': 'Global OS',
    'nav.accessRequests': 'Demandes d\'accès',
    'nav.coverStudio': 'Cover Studio',
    'nav.backToSite': 'Retour au site', 'nav.adminArea': 'Administration',
  },
  en: {
    'nav.overview': 'Overview', 'nav.start': 'Start', 'nav.analytics': 'Analytics', 'nav.events': 'Events',
    'nav.websiteContent': 'Website Content', 'nav.stories': 'Stories',
    'nav.videoStories': 'Video stories', 'nav.workshops': 'Workshops',
    'nav.requests': 'Requests', 'nav.gallery': 'Galleries',
    'nav.dailySupport': 'Daily support', 'nav.helpwall': 'Help Wall',
    'nav.media': 'Media', 'nav.siteModules': 'Site modules',
    'nav.languages': 'Languages', 'nav.partners': 'Partners', 'nav.globalOs': 'Global OS',
    'nav.accessRequests': 'Access Requests',
    'nav.coverStudio': 'Cover Studio',
    'nav.backToSite': 'Back to website', 'nav.adminArea': 'Administration',
  },
  pt: {
    'nav.overview': 'Visão geral', 'nav.start': 'Início', 'nav.analytics': 'Estatísticas', 'nav.events': 'Eventos',
    'nav.websiteContent': 'Conteúdo do site', 'nav.stories': 'Histórias',
    'nav.videoStories': 'Vídeo histórias', 'nav.workshops': 'Workshops',
    'nav.requests': 'Pedidos', 'nav.gallery': 'Galerias',
    'nav.dailySupport': 'Apoio diário', 'nav.helpwall': 'Mural de ajuda',
    'nav.media': 'Média', 'nav.siteModules': 'Módulos do site',
    'nav.languages': 'Idiomas', 'nav.partners': 'Parceiros', 'nav.globalOs': 'Global OS',
    'nav.accessRequests': 'Pedidos de acesso',
    'nav.coverStudio': 'Cover Studio',
    'nav.backToSite': 'Voltar ao site', 'nav.adminArea': 'Administração',
  },
  es: {
    'nav.overview': 'Resumen', 'nav.start': 'Inicio', 'nav.analytics': 'Estadísticas', 'nav.events': 'Eventos',
    'nav.websiteContent': 'Contenido web', 'nav.stories': 'Historias',
    'nav.videoStories': 'Vídeo historias', 'nav.workshops': 'Talleres',
    'nav.requests': 'Solicitudes', 'nav.gallery': 'Galerías',
    'nav.dailySupport': 'Apoyo diario', 'nav.helpwall': 'Muro de ayuda',
    'nav.media': 'Medios', 'nav.siteModules': 'Módulos del sitio',
    'nav.languages': 'Idiomas', 'nav.partners': 'Socios', 'nav.globalOs': 'Global OS',
    'nav.accessRequests': 'Solicitudes de acceso',
    'nav.coverStudio': 'Cover Studio',
    'nav.backToSite': 'Volver al sitio', 'nav.adminArea': 'Administración',
  },
};

export default function AdminSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { locale } = useLanguage();

  function tl(key: string): string {
    return SIDEBAR_LABELS[locale]?.[key] ?? SIDEBAR_LABELS['nl'][key] ?? key;
  }

  const SidebarContent = ({ mobile = false }: { mobile?: boolean }) => (
    <div className="flex flex-col h-full">
      {/* Logo + title */}
      <div className="flex-shrink-0 px-5 py-6 border-b border-white/6">
        <Link href="/" className="flex items-center gap-2 group mb-1">
          <Image
            src="/HELP_LOGO_geel.png"
            alt="Project HELP"
            width={80}
            height={32}
            className="h-7 w-auto object-contain opacity-70 group-hover:opacity-100 transition-opacity"
          />
        </Link>
        <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-white/25 font-body mt-2">
          {tl('nav.adminArea')}
        </p>
      </div>

      {/* Nav — scrollable on mobile */}
      <nav
        className={`flex-1 min-h-0 px-3 py-4 space-y-0.5 ${mobile ? 'overflow-y-auto overscroll-contain' : ''}`}
        style={mobile ? { WebkitOverflowScrolling: 'touch' } : undefined}
      >
        {NAV_KEYS.map(({ href, tKey, icon: Icon }) => {
          const isActive = pathname === href || (href !== '/admin' && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={`
                relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                font-body transition-all duration-200 group
                ${isActive
                  ? 'text-white bg-white/[0.07] border border-white/8'
                  : 'text-white/45 hover:text-white/80 hover:bg-white/[0.04]'
                }
              `}
            >
              {isActive && (
                <motion.span
                  layoutId="admin-nav-active"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] h-5 rounded-full bg-ember-500"
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                />
              )}
              <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-ember-400' : 'text-white/35 group-hover:text-white/60'}`} />
              {tl(tKey)}
            </Link>
          );
        })}
      </nav>

      {/* Footer: language, auth, back to site */}
      <div className="flex-shrink-0" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 16px)' }}>
        <AdminLanguageSwitcher />
        <AdminAuthBadge />
        <div className="px-3 pb-4 border-t border-white/6 pt-4">
          <Link
            href="/"
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-white/30 hover:text-white/60 font-body transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {tl('nav.backToSite')}
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-56 flex-shrink-0 border-r border-white/6 bg-white/[0.015] min-h-screen sticky top-0">
        <SidebarContent />
      </aside>

      {/* Mobile top bar */}
      <div className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-white/6 bg-[#050709]/95 backdrop-blur-xl sticky top-0 z-40">
        <Link href="/">
          <Image src="/HELP_LOGO_geel.png" alt="Project HELP" width={70} height={28} className="h-6 w-auto" />
        </Link>
        <button
          onClick={() => setMobileOpen(true)}
          className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/10 text-white/60"
        >
          <Menu className="w-4 h-4" />
        </button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              className="fixed top-0 left-0 z-50 w-64 bg-[#060810] border-r border-white/8 flex flex-col"
              style={{ height: '100dvh', maxHeight: '100dvh', overflow: 'hidden' }}
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex-shrink-0 flex items-center justify-between px-4 py-4 border-b border-white/6">
                <span className="text-xs font-medium text-white/30 font-body tracking-widest uppercase">Menu</span>
                <button onClick={() => setMobileOpen(false)} className="w-7 h-7 flex items-center justify-center rounded-lg border border-white/10 text-white/50">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex-1 min-h-0 overflow-hidden">
                <SidebarContent mobile />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
