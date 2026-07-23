'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { CircleAlert as AlertCircleIcon, RefreshCw, ArrowLeft } from 'lucide-react';
import { usePublicLocale } from '@/hooks/usePublicLocale';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorProps) {
  const { t } = usePublicLocale();
  useEffect(() => {
    // Log to console for debugging; extend with a remote logger if needed
    console.error('[Project HELP] Global error boundary caught:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#080a0e] px-5 text-center"
      style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(249,115,22,0.04) 0%, transparent 50%), #080a0e' }}
    >
      <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-6">
        <AlertCircleIcon className="w-7 h-7 text-rose-400" />
      </div>

      <h1 className="font-heading font-bold text-white text-2xl mb-3" style={{ letterSpacing: '-0.025em' }}>
        {t('errorPage.heading')}
      </h1>
      <p className="text-white/40 font-body text-sm leading-relaxed mb-8 max-w-sm">
        {t('errorPage.body')}
      </p>

      <div className="flex items-center gap-3">
        <button
          onClick={reset}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200 hover:brightness-110"
          style={{ background: 'linear-gradient(135deg, #c2410c 0%, #f97316 100%)' }}
        >
          <RefreshCw className="w-4 h-4" />
          {t('errorPage.retry')}
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white/60 border border-white/10 bg-white/[0.04] hover:bg-white/[0.07] hover:text-white/90 transition-all duration-200"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('errorPage.backHome')}
        </Link>
      </div>
    </div>
  );
}
