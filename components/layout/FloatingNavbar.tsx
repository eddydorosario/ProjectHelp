'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import Image from 'next/image';
import SupportModal from '@/components/support/SupportModal';
import { useSiteModules } from '@/lib/site-modules';
import LanguageSwitcher from './LanguageSwitcher';
import { useLocale } from '@/lib/i18n/context';
import { localePath, parseLocaleFromPath } from '@/lib/i18n/config';
import { localizedPath, type RouteId } from '@/lib/i18n/routes';
import { t } from '@/lib/i18n';

// Each nav item maps to the module slug that controls its visibility.
// Items without a moduleSlug are always shown.
const ALL_NAV_LINKS = [
  { routeId: 'home' as RouteId,          labelKey: 'nav.home',          moduleSlug: null },
  { routeId: 'about' as RouteId,         labelKey: 'nav.about',         moduleSlug: null },
  { routeId: 'hiddenBattles' as RouteId, labelKey: 'nav.stories',       moduleSlug: 'hidden_battles' },
  { routeId: 'videoStories' as RouteId, labelKey: 'nav.videoStories',  moduleSlug: 'video_verhalen' },
  { routeId: 'dailySupport' as RouteId,  labelKey: 'nav.daily',         moduleSlug: 'dagelijkse_steun' },
  { routeId: 'tips' as RouteId,          labelKey: 'nav.tips',          moduleSlug: 'help_tips' },
  { routeId: 'getreal' as RouteId,       labelKey: 'nav.getreal',       moduleSlug: null },
  { routeId: 'helpWall' as RouteId,      labelKey: 'nav.helpwall',      moduleSlug: 'help_wall' },
  { routeId: 'events' as RouteId,        labelKey: 'nav.events',        moduleSlug: null },
  { routeId: 'workshops' as RouteId,     labelKey: 'nav.workshops',     moduleSlug: 'workshops' },
  { routeId: 'galleries' as RouteId,      labelKey: 'nav.gallery',       moduleSlug: 'galerijen' },
  { routeId: 'live' as RouteId,          labelKey: 'nav.live',          moduleSlug: 'live' },
] as const;

const NAV_FALLBACK: Record<string, string> = {
  'nav.home': 'Home',
  'nav.about': 'Over ons',
  'nav.stories': 'Hidden Battles',
  'nav.videoStories': 'Video Verhalen',
  'nav.daily': 'Dagelijkse steun',
  'nav.tips': 'HELP Tips',
  'nav.getreal': 'GET REAL',
  'nav.helpwall': 'Help Wall',
  'nav.events': 'Events',
  'nav.workshops': 'Workshops',
  'nav.gallery': 'Galerijen',
  'nav.live': 'Live',
};

export default function FloatingNavbar() {
  const [scrolled, setScrolled]     = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [modalOpen, setModalOpen]   = useState(false);
  const pathname = usePathname();
  const { isEnabled } = useSiteModules();
  const { locale } = useLocale();

  // The raw path without locale prefix (for active-link detection)
  const { path: currentPath } = parseLocaleFromPath(pathname ?? '/');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  if (pathname === '/praat' || pathname === '/conversar') return null;

  const visibleLinks = ALL_NAV_LINKS.filter(link =>
    link.moduleSlug === null || isEnabled(link.moduleSlug)
  );

  function navLabel(key: string): string {
    const translated = t(key, locale);
    return translated !== key ? translated : (NAV_FALLBACK[key] ?? key);
  }

  const ctaLabel = navLabel('nav.talkToUs');

  return (
    <>
      <motion.header
        className="fixed top-0 left-0 right-0 z-50 px-4 pt-4"
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
      >
        <nav
          className={`
            max-w-6xl mx-auto rounded-2xl px-5 py-3 transition-all duration-500
            ${scrolled ? 'glass-strong shadow-lg shadow-black/40' : 'glass'}
          `}
        >
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link href={localePath(localizedPath('home', locale), locale)} className="flex items-center group">
              <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.25 }}>
                <Image
                  src="/HELP_LOGO_geel.png"
                  alt="Project HELP"
                  width={90}
                  height={36}
                  className="h-8 w-auto object-contain"
                  priority
                />
              </motion.div>
            </Link>

            {/* Desktop links */}
            <div className="hidden md:flex items-center gap-1">
              {visibleLinks.map((link) => {
                const linkPath = localizedPath(link.routeId, locale);
                const href = localePath(linkPath, locale);
                const active = link.routeId === 'home'
                  ? currentPath === '/'
                  : currentPath.startsWith(linkPath);
                return (
                  <Link
                    key={`${link.routeId}-${link.labelKey}`}
                    href={href}
                    className={`
                      relative px-3 py-1.5 text-sm font-medium rounded-lg transition-colors duration-200
                      ${active ? 'text-ember-400' : 'text-white/60 hover:text-white/90'}
                    `}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-0 rounded-lg bg-ember-500/10 border border-ember-500/20"
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      />
                    )}
                    <span className="relative z-10">{navLabel(link.labelKey)}</span>
                  </Link>
                );
              })}
            </div>

            {/* Desktop: language switcher + CTA */}
            <div className="hidden md:flex items-center gap-3">
              <LanguageSwitcher variant="desktop" />
              <button
                onClick={() => setModalOpen(true)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-ember-600 to-ember-500 hover:from-ember-500 hover:to-ember-400 transition-all duration-200 shadow-lg shadow-ember-900/30 hover:shadow-ember-800/40"
              >
                {ctaLabel}
              </button>
            </div>

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden w-9 h-9 flex items-center justify-center rounded-lg glass text-white/80 hover:text-white transition-colors"
              aria-label={t('navExtra.menuOpen', locale)}
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </nav>
      </motion.header>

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
              className="fixed top-0 right-0 bottom-0 z-50 w-72 glass-strong px-6 py-8 flex flex-col"
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-center justify-between mb-10">
                <Image
                  src="/HELP_LOGO_geel.png"
                  alt="Project HELP"
                  width={80}
                  height={32}
                  className="h-7 w-auto object-contain"
                />
                <button
                  onClick={() => setMobileOpen(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg glass text-white/70 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <nav className="flex flex-col gap-1 flex-1">
                {visibleLinks.map((link, i) => {
                  const linkPath = localizedPath(link.routeId, locale);
                  const href = localePath(linkPath, locale);
                  const active = link.routeId === 'home'
                    ? currentPath === '/'
                    : currentPath.startsWith(linkPath);
                  return (
                    <motion.div
                      key={`${link.routeId}-${link.labelKey}`}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.06, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <Link
                        href={href}
                        className={`
                          block px-4 py-3 rounded-xl text-sm font-medium transition-colors duration-200
                          ${active
                            ? 'text-ember-400 bg-ember-500/10 border border-ember-500/20'
                            : 'text-white/70 hover:text-white hover:bg-white/5'
                          }
                        `}
                      >
                        {navLabel(link.labelKey)}
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>

              <div className="pt-4 space-y-3">
                <LanguageSwitcher variant="mobile" />
                <div className="pt-3 border-t border-white/8 space-y-3">
                  <button
                    onClick={() => { setMobileOpen(false); setModalOpen(true); }}
                    className="w-full py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-ember-600 to-ember-500 hover:from-ember-500 hover:to-ember-400 transition-all duration-200"
                  >
                    {ctaLabel}
                  </button>
                  <p className="text-xs text-white/30 text-center font-body">
                    {t('navExtra.tagline', locale)}
                  </p>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <SupportModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
