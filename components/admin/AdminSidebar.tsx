'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { BookOpen, Video, CalendarDays, Heart, Image as ImageIcon, Menu, X, LayoutDashboard, ArrowLeft, LayoutGrid, FileText, Images, ClipboardList, Languages, ChartBar as BarChart2, Ticket, Handshake, Wallpaper, Globe, Rocket, Inbox, Frame, GraduationCap, Shirt, Lightbulb } from 'lucide-react';
import AdminAuthBadge from './AdminAuthBadge';
import AdminLanguageSwitcher from './AdminLanguageSwitcher';
import { useLanguage } from '@/hooks/useLanguage';

const NAV_KEYS = [
  { href: '/admin',                              tKey: 'adminNav.overview',        icon: LayoutDashboard },
  { href: '/admin/start',                        tKey: 'adminNav.start',           icon: Rocket          },
  { href: '/admin/analytics',                    tKey: 'adminNav.analytics',       icon: BarChart2       },
  { href: '/admin/events',                       tKey: 'adminNav.events',          icon: Ticket          },
  { href: '/admin/website-inhoud',               tKey: 'adminNav.websiteContent',  icon: FileText        },
  { href: '/admin/stories',                      tKey: 'adminNav.stories',         icon: BookOpen        },
  { href: '/admin/videos',                       tKey: 'adminNav.videoStories',    icon: Video           },
  { href: '/admin/workshops',                    tKey: 'adminNav.workshops',       icon: CalendarDays    },
  { href: '/admin/aanvragen',                    tKey: 'adminNav.requests',        icon: ClipboardList   },
  { href: '/admin/galerijen',                    tKey: 'adminNav.gallery',         icon: Images          },
  { href: '/admin/daily',                        tKey: 'adminNav.dailySupport',    icon: Heart           },
  { href: '/admin/helpwall',                     tKey: 'adminNav.helpwall',        icon: Wallpaper       },
  { href: '/admin/media',                        tKey: 'adminNav.media',           icon: ImageIcon       },
  { href: '/admin/modules',                      tKey: 'adminNav.siteModules',     icon: LayoutGrid      },
  { href: '/admin/languages',                    tKey: 'adminNav.languages',       icon: Languages       },
  { href: '/admin/partners',                     tKey: 'adminNav.partners',        icon: Handshake       },
  { href: '/admin/global-os',                    tKey: 'adminNav.globalOs',        icon: Globe           },
  { href: '/admin/global-os/access-requests',    tKey: 'adminNav.accessRequests',  icon: Inbox           },
  { href: '/admin/cover-studio',                  tKey: 'adminNav.coverStudio',     icon: Frame               },
  { href: '/admin/leer-vandaag',                   tKey: 'adminNav.leerVandaag',    icon: GraduationCap      },
  { href: '/admin/formulieren',                    tKey: 'adminNav.formulieren',    icon: ClipboardList       },
  { href: '/admin/winterjassen',                   tKey: 'adminNav.winterjassen',   icon: Shirt                 },
  { href: '/admin/tips',                           tKey: 'adminNav.tips',           icon: Lightbulb             },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { t } = useLanguage();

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
          {t('adminNav.adminArea')}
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
              {t(tKey)}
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
            {t('adminNav.backToSite')}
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
                <span className="text-xs font-medium text-white/30 font-body tracking-widest uppercase">{t('adminNav.menu')}</span>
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
