'use client';

import { useState } from 'react';
import { Share2 } from 'lucide-react';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import type { HelpWallPost } from '@/lib/types';

export function HelpWallShareButton({ post }: { post: HelpWallPost }) {
  const [done, setDone] = useState(false);
  const { t } = usePublicLocale();
  async function handleShare() {
    const text = `"${post.message}" — ${post.author_name}${post.organization ? `, ${post.organization}` : ''}`;
    if (navigator.share) {
      try { await navigator.share({ title: t('helpWallPage.shareTitle'), text, url: window.location.href }); } catch { /* */ }
    } else {
      await navigator.clipboard.writeText(text);
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    }
  }
  return (
    <button
      onClick={handleShare}
      className="w-7 h-7 flex items-center justify-center rounded-lg border border-white/[0.07] text-white/25 hover:text-white/60 hover:border-white/15 transition-all"
      title={t('helpwall.shareButton')}
    >
      {done ? <span className="text-[9px] font-body text-help-400">{t('helpWallPage.shareOk')}</span> : <Share2 className="w-3 h-3" />}
    </button>
  );
}
