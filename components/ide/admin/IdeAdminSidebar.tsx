'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, MessageSquare, Image as ImageIcon, Layers, CalendarDays, Users, Settings, ArrowLeft, Menu, X, Zap, LogOut, ChartBar as BarChart2, Gamepad2, Megaphone } from 'lucide-react';
import { ideAdminLogout } from './IdeAdminPinGate';

const NAV = [
  { href: '/IDE/admin',             label: 'Dashboard',        icon: LayoutDashboard, exact: true },
  { href: '/IDE/admin/analytics',   label: 'Analytics',        icon: BarChart2 },
  { href: '/IDE/admin/campaigns',   label: 'Campagnes',        icon: Megaphone },
  { href: '/IDE/admin/activities',  label: 'Activiteiten',     icon: Gamepad2 },
  { href: '/IDE/admin/messages',    label: 'Berichten',        icon: MessageSquare },
  { href: '/IDE/admin/backgrounds', label: 'Achtergronden',    icon: ImageIcon },
  { href: '/IDE/admin/frames',      label: 'IDE Frames',       icon: Layers },
  { href: '/IDE/admin/events',      label: 'Evenementen',      icon: CalendarDays },
  { href: '/IDE/admin/team',        label: 'Outreach Teams',   icon: Users },
  { href: '/IDE/admin/settings',    label: 'Instellingen',     icon: Settings },
];

function NavItem({ href, label, icon: Icon, exact }: typeof NAV[0]) {
  const pathname = usePathname();
  const isActive = exact ? pathname === href : pathname.startsWith(href);

  return (
    <Link
      href={href}
      className={`ide-adm-nav-item${isActive ? ' ide-adm-nav-item-active' : ''}`}
    >
      {isActive && (
        <motion.span
          layoutId="ide-admin-indicator"
          className="ide-adm-nav-indicator"
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        />
      )}
      <Icon className="ide-adm-nav-icon" strokeWidth={1.8} />
      <span>{label}</span>
    </Link>
  );
}

function SidebarContent({ onClose }: { onClose?: () => void }) {
  return (
    <div className="ide-adm-sidebar-inner">
      {/* Logo */}
      <div className="ide-adm-sidebar-logo">
        <div className="ide-adm-sidebar-logo-mark">
          <Zap className="ide-adm-sidebar-logo-icon" />
        </div>
        <div>
          <div className="ide-adm-sidebar-logo-title">IDE Admin</div>
          <div className="ide-adm-sidebar-logo-sub">Outreach Platform</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="ide-adm-nav" onClick={onClose}>
        {NAV.map(item => <NavItem key={item.href} {...item} />)}
      </nav>

      {/* Footer links */}
      <div className="ide-adm-sidebar-footer">
        <Link href="/IDE" className="ide-adm-sidebar-back">
          <ArrowLeft className="w-3.5 h-3.5" />
          Terug naar IDE
        </Link>
        <Link href="/admin" className="ide-adm-sidebar-back">
          <ArrowLeft className="w-3.5 h-3.5" />
          Hoofd admin
        </Link>
        <button className="ide-adm-sidebar-back ide-adm-sidebar-logout" onClick={ideAdminLogout}>
          <LogOut className="w-3.5 h-3.5" />
          Uitloggen
        </button>
      </div>
    </div>
  );
}

export default function IdeAdminSidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Desktop */}
      <aside className="ide-adm-sidebar-desktop">
        <SidebarContent />
      </aside>

      {/* Mobile top bar */}
      <div className="ide-adm-topbar-mobile">
        <span className="ide-adm-topbar-title">IDE Admin</span>
        <button className="ide-adm-topbar-menu-btn" onClick={() => setOpen(true)} aria-label="Menu">
          <Menu className="w-4 h-4" />
        </button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="ide-adm-drawer-backdrop"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.div
              className="ide-adm-drawer"
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="ide-adm-drawer-header">
                <span className="ide-adm-topbar-title">IDE Admin</span>
                <button className="ide-adm-topbar-menu-btn" onClick={() => setOpen(false)}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <SidebarContent onClose={() => setOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
