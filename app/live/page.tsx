'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import AppLayout from '@/components/layout/AppLayout';
import PageWrapper from '@/components/layout/PageWrapper';
import { Radio, ArrowLeft, Bell } from 'lucide-react';
import { useSiteModules } from '@/lib/site-modules';
import { fadeInUp, staggerContainer } from '@/lib/animations';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { localePath } from '@/lib/i18n/config';

export default function LivePage() {
  const { isEnabled, loading } = useSiteModules();
  const { t, locale } = usePublicLocale();

  // If modules haven't loaded yet, show nothing to avoid flash
  if (loading) return null;

  // If live module is disabled, show a graceful coming-soon page
  if (!isEnabled('live')) {
    return (
      <AppLayout>
        <PageWrapper>
          <div className="min-h-[80vh] flex items-center justify-center px-5">
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="max-w-md text-center"
            >
              <motion.div variants={fadeInUp} className="mb-8">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6"
                  style={{
                    background: 'radial-gradient(circle, rgba(249,115,22,0.12) 0%, rgba(249,115,22,0.04) 100%)',
                    border: '1px solid rgba(249,115,22,0.18)',
                  }}
                >
                  <Radio className="w-7 h-7 text-ember-400/70" />
                </div>
                <div className="flex items-center justify-center gap-3 mb-5">
                  <div className="h-px w-8 bg-ember-500/30" />
                  <span className="text-xs font-medium tracking-[0.2em] uppercase text-ember-400/50 font-body">{t('common.soon')}</span>
                  <div className="h-px w-8 bg-ember-500/30" />
                </div>
                <h1
                  className="font-heading font-bold text-white mb-4"
                  style={{ fontSize: 'clamp(1.8rem, 5vw, 2.6rem)', lineHeight: 1.1, letterSpacing: '-0.025em' }}
                >
                  {t('live.heading')}
                </h1>
                <p className="text-white/40 font-body leading-relaxed mb-8">
                  {t('live.body')}
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Link
                    href="/"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-medium text-white/60 border border-white/10 hover:text-white hover:border-white/20 transition-all"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    {t('live.back')}
                  </Link>
                  <Link
                    href={localePath('/contact', locale)}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-ember-600 to-ember-500 hover:from-ember-500 hover:to-ember-400 transition-all"
                  >
                    <Bell className="w-4 h-4" />
                    {t('live.notify')}
                  </Link>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </PageWrapper>
      </AppLayout>
    );
  }

  // Module is enabled — show placeholder for actual live content
  return (
    <AppLayout>
      <PageWrapper>
        <div className="min-h-[80vh] flex items-center justify-center px-5">
          <div className="text-center">
            <Radio className="w-8 h-8 text-ember-400 mx-auto mb-4" />
            <p className="text-white/40 font-body">{t('live.placeholder')}</p>
          </div>
        </div>
      </PageWrapper>
    </AppLayout>
  );
}
