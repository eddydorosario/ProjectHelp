'use client';

import { useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Heart, Plus, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import AppLayout from '@/components/layout/AppLayout';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import type { HelpWallPost } from '@/lib/types';
import { HelpWallBackground } from '@/components/helpwall/HelpWallBackground';
import { HelpWallStats } from '@/components/helpwall/HelpWallStats';
import { HelpWallLivingCanvas } from '@/components/helpwall/HelpWallLivingCanvas';
import { HelpWallOverlay } from '@/components/helpwall/HelpWallOverlay';
import { useHelpWallData, getVisitorId } from '@/components/helpwall/useHelpWallData';
import { supabase } from '@/lib/supabase';

function HeroAurora() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[2px] h-[320px]"
        style={{ background: 'linear-gradient(to bottom, rgba(255,209,0,0) 0%, rgba(255,209,0,0.18) 40%, rgba(255,209,0,0.06)  80%, transparent 100%)' }}
        animate={{ opacity: [0.4, 0.85, 0.4], scaleX: [1, 2.5, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] rounded-full"
        style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(255,209,0,0.07) 0%, transparent 60%)' }}
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
      />
    </div>
  );
}

export default function HelpWallPage() {
  const { scrollYProgress } = useScroll();
  const starsY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const { t } = usePublicLocale();

  const {
    posts, setPosts,
    featured,
    allApproved, setAllApproved,
    likedIds, setLikedIds,
    loading,
    activeCategory, setActiveCategory,
    totalLikes, setTotalLikes,
    totalPartners,
  } = useHelpWallData();

  const [openPost, setOpenPost] = useState<HelpWallPost | null>(null);

  // Diagnostic: log post count and first post id
  useEffect(() => {
    console.log('[HelpWall] allApproved.length:', allApproved.length);
    if (allApproved.length > 0) {
      console.log('[HelpWall] first post id:', allApproved[0].id);
      console.log('[HelpWall] first post message:', allApproved[0].message);
    }
  }, [allApproved]);

  // Escape to close overlay
  useEffect(() => {
    if (!openPost) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpenPost(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openPost]);

  async function handleLike(postId: string) {
    const vid = getVisitorId();
    const alreadyLiked = likedIds.has(postId);
    const next = new Set(likedIds);
    alreadyLiked ? next.delete(postId) : next.add(postId);
    setLikedIds(next);
    localStorage.setItem('hw_liked', JSON.stringify(Array.from(next)));

    const delta = alreadyLiked ? -1 : 1;
    const update = (p: HelpWallPost) => p.id === postId ? { ...p, likes_count: Math.max(0, p.likes_count + delta) } : p;
    setPosts(prev => prev.map(update));
    setAllApproved(prev => prev.map(update));
    setTotalLikes(v => Math.max(0, v + delta));
    if (openPost?.id === postId) setOpenPost(prev => prev ? { ...prev, likes_count: Math.max(0, prev.likes_count + delta) } : prev);

    if (alreadyLiked) {
      const { error: delErr } = await supabase.from('help_wall_likes').delete().eq('post_id', postId).eq('visitor_id', vid);
      if (delErr) return;
      await supabase.rpc('decrement_help_wall_likes', { post_id: postId } as never);
    } else {
      const { error: insErr } = await supabase.from('help_wall_likes').insert({ post_id: postId, visitor_id: vid } as never);
      if (insErr) return;
      await supabase.rpc('increment_help_wall_likes', { post_id: postId } as never);
    }
  }

  const totalMessages = posts.length + (featured ? 1 : 0);
  const canvasPosts = allApproved.length > 0 ? allApproved : posts;

  return (
    <AppLayout>
      <HelpWallBackground starsY={starsY} />

      {/* ── Hero ── */}
      <section className="relative z-10 pt-28 pb-4 sm:pt-36 sm:pb-6 px-4 overflow-hidden">
        <HeroAurora />
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-help-500/28 bg-help-500/[0.07] mb-6"
            style={{ boxShadow: '0 0 20px rgba(255,209,0,0.1)' }}
          >
            <Heart className="w-3 h-3 text-help-400 fill-help-400" />
            <span className="text-[11px] font-semibold tracking-widest uppercase text-help-400 font-body">{t('helpWallPage.badge')}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.07 }}
            className="font-heading font-bold text-4xl sm:text-5xl lg:text-6xl text-white mb-4 leading-[1.08]"
            style={{ textShadow: '0 0 60px rgba(255,209,0,0.12), 0 2px 30px rgba(0,0,0,0.5)' }}
          >
            {t('helpwall.living.heading')}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.13 }}
            className="text-lg sm:text-xl text-white/48 font-body leading-relaxed max-w-xl mx-auto mb-8"
          >
            {t('helpwall.living.tagline')}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24 }}
            className="flex flex-wrap items-center justify-center gap-3"
          >
            <Link
              href="/HelpWall/share"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-help-600 hover:bg-help-500 text-white font-body font-medium text-sm transition-all duration-200 hover:shadow-[0_0_40px_rgba(255,209,0,0.3)] active:scale-95"
            >
              <Plus className="w-4 h-4" />
              {t('helpwall.hero.ctaPrimary')}
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.8 }}
            className="flex flex-col items-center gap-2 mt-8 select-none"
          >
            <p className="text-[11px] text-white/22 font-body tracking-wide">{t('helpwall.scroll')}</p>
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ChevronDown className="w-4 h-4 text-white/18" />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Living canvas ── */}
      <section className="relative z-10">
        <HelpWallLivingCanvas
          posts={canvasPosts}
          likedIds={likedIds}
          onLike={handleLike}
          onOpen={(p) => setOpenPost(p)}
          isPaused={!!openPost}
          openPostId={openPost?.id ?? null}
        />
      </section>

      {/* ── Stats ── */}
      <section className="relative z-10 px-4 pb-20">
        <div className="max-w-3xl mx-auto">
          <HelpWallStats
            totalMessages={totalMessages}
            totalLikes={totalLikes}
            totalPartners={totalPartners}
            labels={{
              likes: t('helpwall.stats.label1'),
              messages: t('helpwall.stats.label2'),
              partners: t('helpwall.stats.label3'),
            }}
          />
        </div>
      </section>

      {/* ── Card overlay (like + close only) ── */}
      <HelpWallOverlay
        post={openPost}
        liked={openPost ? likedIds.has(openPost.id) : false}
        saved={false}
        labels={{
          gaveHope: t('helpwall.overlay.gaveHope'),
          save: t('helpwall.overlay.save'),
          unsave: t('helpwall.overlay.unsave'),
          share: t('helpwall.overlay.share'),
          close: t('helpwall.overlay.close'),
          hopeConfirm: t('helpwall.overlay.hopeConfirm'),
          originalLanguage: t('helpwall.overlay.originalLanguage'),
          shareCopied: t('helpwall.shareCopied'),
        }}
        onClose={() => setOpenPost(null)}
        onLike={() => openPost && handleLike(openPost.id)}
        shareCopied={false}
      />
    </AppLayout>
  );
}
