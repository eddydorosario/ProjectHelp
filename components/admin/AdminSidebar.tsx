'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { BookOpen, Video, CalendarDays, Heart, Image as ImageIcon, Menu, X, LayoutDashboard, ArrowLeft, LayoutGrid, FileText, Images, ClipboardList, Languages, ChartBar as BarChart2, Ticket, Handshake, Wallpaper, Globe } from 'lucide-react';
import AdminAuthBadge from './AdminAuthBadge';

const NAV = [
  { href: '/admin',                    label: 'Overzicht',        icon: LayoutDashboard },
  { href: '/admin/analytics',          label: 'Analytics',        icon: BarChart2 },
  { href: '/admin/events',             label: 'Events',           icon: Ticket },
  { href: '/admin/website-inhoud',     label: 'Website Inhoud',   icon: FileText },
  { href: '/admin/stories',            label: 'Verhalen',         icon: BookOpen },
  { href: '/admin/videos',      label: 'Video verhalen',   icon: Video },
  { href: '/admin/workshops',   label: 'Workshops',        icon: CalendarDays },
  { href: '/admin/aanvragen',   label: 'Aanvragen',        icon: ClipboardList },
  { href: '/admin/galerijen',   label: 'Galerijen',        icon: Images },
  { href: '/admin/daily',       label: 'Dagelijkse steun', icon: Heart },
  { href: '/admin/helpwall',    label: 'Help Wall',        icon: Wallpaper },
  { href: '/admin/media',       label: 'Media',            icon: ImageIcon },
  { href: '/admin/modules',     label: 'Site modules',     icon: LayoutGrid },
  { href: '/admin/languages',   label: 'Talen',            icon: Languages },
  { href: '/admin/partners',    label: 'Partners',         icon: Handshake },
  { href: '/admin/global-os',   label: 'Global OS',        icon: Globe },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo + title */}
      <div className="px-5 py-6 border-b border-white/6">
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
          Beheeromgeving
        </p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {NAV.map(({ href, label, icon: Icon }) => {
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
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Auth mode badge */}
      <AdminAuthBadge />

      {/* Back to site */}
      <div className="px-3 pb-5 border-t border-white/6 pt-4">
        <Link
          href="/"
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-white/30 hover:text-white/60 font-body transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Terug naar website
        </Link>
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
              className="fixed top-0 left-0 bottom-0 z-50 w-64 bg-[#060810] border-r border-white/8"
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-center justify-between px-4 py-4 border-b border-white/6">
                <span className="text-xs font-medium text-white/30 font-body tracking-widest uppercase">Menu</span>
                <button onClick={() => setMobileOpen(false)} className="w-7 h-7 flex items-center justify-center rounded-lg border border-white/10 text-white/50">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <SidebarContent />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
