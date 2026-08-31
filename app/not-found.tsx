'use client';

import Link from 'next/link';
import { ArrowLeft, CalendarDays, BookOpen, Video } from 'lucide-react';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { localePath } from '@/lib/i18n/config';

export default function NotFound() {
  const { t, locale } = usePublicLocale();
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center bg-[#080a0e] px-5 text-center"
      style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(249,115,22,0.04) 0%, transparent 50%), #080a0e' }}
    >
      {/* Number */}
      <p
        className="font-heading font-bold mb-4 select-none"
        style={{
          fontSize: 'clamp(6rem, 20vw, 10rem)',
          lineHeight: 1,
          letterSpacing: '-0.04em',
          background: 'linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}
      >
        404
      </p>

      <h1 className="font-heading font-bold text-white text-2xl mb-3" style={{ letterSpacing: '-0.025em' }}>
        {t('notFoundPage.heading')}
      </h1>
      <p className="text-white/40 font-body text-sm leading-relaxed mb-10 max-w-xs">
        {t('notFoundPage.body')}
      </p>

      {/* Quick links */}
      <div className="flex flex-wrap justify-center gap-2 mb-8">
        {[
          { href: '/verborgen-gevechten', icon: BookOpen, label: t('notFoundPage.linkStories') },
          { href: '/video-verhalen',      icon: Video,    label: t('notFoundPage.linkVideos') },
          { href: '/events',              icon: CalendarDays, label: t('notFoundPage.linkEvents') },
        ].map(({ href, icon: Icon, label }) => (
          <Link
            key={href}
            href={localePath(href, locale)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white/50 border border-white/8 bg-white/[0.03] hover:text-white/80 hover:border-white/15 hover:bg-white/[0.06] transition-all duration-200 font-body"
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </Link>
        ))}
      </div>

      <Link
        href={localePath('/', locale)}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200 hover:brightness-110"
        style={{ background: 'linear-gradient(135deg, #c2410c 0%, #f97316 100%)' }}
      >
        <ArrowLeft className="w-4 h-4" />
        {t('notFoundPage.ctaHome')}
      </Link>
    </div>
  );
}
