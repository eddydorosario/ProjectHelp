'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { Heart, Plus, ChevronDown, X, Feather } from 'lucide-react';
import Link from 'next/link';
import AppLayout from '@/components/layout/AppLayout';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { localePath } from '@/lib/i18n/config';
import type { HelpWallPost } from '@/lib/types';
import { HelpWallBackground } from '@/components/helpwall/HelpWallBackground';
import { HelpWallStats } from '@/components/helpwall/HelpWallStats';
import { HelpWallInfiniteCanvas } from '@/components/helpwall/HelpWallInfiniteCanvas';
import { HelpWallOverlay } from '@/components/helpwall/HelpWallOverlay';
import { useHelpWallData, getVisitorId } from '@/components/helpwall/useHelpWallData';
import { useHelpWallSettings } from '@/components/helpwall/useHelpWallSettings';
import { usePostTranslations, detectVisitorLanguage } from '@/components/helpwall/useHelpWallTranslations';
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

function EncourageCTA({ labels, onDismiss, locale }: { labels: { heading: string; body: string; cta: string; later: string }; onDismiss: () => void; locale: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.97 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="fixed bottom-4 sm:bottom-6 left-4 right-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 z-40 sm:w-[calc(100%-32px)] sm:max-w-[420px]"
    >
      <div
        className="relative rounded-2xl p-5 sm:p-6 text-center"
        style={{
          background: 'linear-gradient(160deg, #0e1118 0%, #0a0c13 100%)',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.6), 0 0 40px rgba(255,180,40,0.06)',
        }}
      >
        <button
          onClick={onDismiss}
          aria-label={labels.later}
          className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center rounded-full text-white/30 hover:text-white/60 hover:bg-white/[0.06] transition-all"
        >
          <X className="w-3.5 h-3.5" />
        </button>
        <div className="flex justify-center mb-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'rgba(255,180,40,0.08)' }}>
            <Feather className="w-4 h-4 text-help-400/70" />
          </div>
        </div>
        <h3 className="font-heading font-semibold text-lg text-white/90 mb-2 leading-snug">{labels.heading}</h3>
        <p className="text-sm text-white/45 font-body leading-relaxed mb-5">{labels.body}</p>
        <Link
          href={localePath('/HelpWall/share', locale)}
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-help-600 hover:bg-help-500 text-white font-body font-medium text-sm transition-all duration-200 hover:shadow-[0_0_30px_rgba(255,209,0,0.25)] active:scale-95"
        >
          <Plus className="w-4 h-4" />
          {labels.cta}
        </Link>
      </div>
    </motion.div>
  );
}

export default function HelpWallPage() {
  const { scrollYProgress } = useScroll();
  const starsY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const { t, locale } = usePublicLocale();
  const router = useRouter();
  const searchParams = useSearchParams();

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

  const { settings: motionSettings, loading: settingsLoading } = useHelpWallSettings();
  const visitorLanguage = detectVisitorLanguage(locale);
  const [openPost, setOpenPost] = useState<HelpWallPost | null>(null);
  const [openCardIndex, setOpenCardIndex] = useState<number | undefined>(undefined);
  const [showEncourage, setShowEncourage] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const { allTranslations } = usePostTranslations(openPost?.id ?? null);
  const openPostTranslation = allTranslations.find(t => t.language_code === visitorLanguage);
  const encourageTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasClosedCard = useRef(false);
  const shareLockRef = useRef(false);

  // Escape to close overlay
  useEffect(() => {
    if (!openPost) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') handleClosePost(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openPost]);

  // Auto-open card from ?card=<POST_ID> query param
  useEffect(() => {
    if (loading || openPost) return;
    const cardId = searchParams.get('card');
    if (!cardId) return;

    const source = allApproved.length > 0 ? allApproved : posts;
    const found = source.find((p) => p.id === cardId);
    if (found) {
      setOpenPost(found);
      const idx = source.findIndex((p) => p.id === cardId);
      setOpenCardIndex(idx >= 0 ? idx : undefined);
    }
  }, [loading, searchParams, allApproved, posts, openPost]);

  // Sharing handler
  const handleShare = useCallback(async () => {
    if (!openPost || shareLockRef.current) return;
    shareLockRef.current = true;

    const cardUrl = `${window.location.origin}${localePath('/HelpWall', locale)}?card=${openPost.id}`;
    const shareText = `“${openPost.message}”\n\n— Project HELP\n${cardUrl}`;

    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: 'Project HELP — Help Wall',
          text: shareText,
          url: cardUrl,
        });
      } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        setShareCopied(true);
        setTimeout(() => setShareCopied(false), 2500);
      }
    } catch {
      // User cancelling the share sheet is not an error — do nothing.
    } finally {
      setTimeout(() => { shareLockRef.current = false; }, 300);
    }
  }, [openPost]);

  // Delayed encouragement CTA after closing a card
  function handleOpenPost(post: HelpWallPost, index: number) {
    setOpenPost(post);
    setOpenCardIndex(index);
  }

  function handleClosePost() {
    setOpenPost(null);
    setOpenCardIndex(undefined);

    // Remove ?card= query param cleanly without reloading
    if (searchParams.get('card')) {
      router.replace(localePath('/HelpWall', locale), { scroll: false });
    }

    if (hasClosedCard.current) return;
    hasClosedCard.current = true;
    if (encourageTimer.current) clearTimeout(encourageTimer.current);
    encourageTimer.current = setTimeout(() => setShowEncourage(true), 3500);
  }

  useEffect(() => {
    return () => { if (encourageTimer.current) clearTimeout(encourageTimer.current); };
  }, []);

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

    // The server owns the counter: it records this visitor's heart and returns
    // the recomputed total, so the number can never be pushed out of step.
    const { data: serverCount } = await supabase.rpc(
      alreadyLiked ? 'unlike_help_wall_post' : 'like_help_wall_post',
      { p_post_id: postId, p_visitor_id: vid } as never,
    );

    if (typeof serverCount === 'number') {
      const sync = (p: HelpWallPost) => p.id === postId ? { ...p, likes_count: serverCount } : p;
      setPosts(prev => prev.map(sync));
      setAllApproved(prev => prev.map(sync));
      if (openPost?.id === postId) setOpenPost(prev => prev ? { ...prev, likes_count: serverCount } : prev);
    }
  }

  const totalMessages = posts.length + (featured ? 1 : 0);
  const canvasPosts = allApproved.length > 0 ? allApproved : posts;

  return (
    <AppLayout>
      <HelpWallBackground starsY={starsY} starsMode={motionSettings.stars} />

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
              href={localePath('/HelpWall/share', locale)}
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

      {/* ── Infinite canvas ── */}
      <section className="relative z-10">
        <HelpWallInfiniteCanvas
          posts={canvasPosts}
          likedIds={likedIds}
          onLike={handleLike}
          onOpen={(p, i) => handleOpenPost(p, i)}
          isPaused={!!openPost}
          openPostId={openPost?.id ?? null}
          settings={motionSettings}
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

      {/* ── Card overlay ── */}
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
        onClose={handleClosePost}
        onLike={() => openPost && handleLike(openPost.id)}
        onShare={handleShare}
        shareCopied={shareCopied}
        cardIndex={openCardIndex}
        translatedMessage={openPostTranslation?.translated_message}
        translationStatus={openPostTranslation?.translation_status}
        visitorLanguage={visitorLanguage}
      />

      {/* ── Delayed encouragement CTA ── */}
      <AnimatePresence>
        {showEncourage && (
          <EncourageCTA
            labels={{
              heading: t('helpwall.encourage.heading'),
              body: t('helpwall.encourage.body'),
              cta: t('helpwall.encourage.cta'),
              later: t('helpwall.encourage.later'),
            }}
            onDismiss={() => setShowEncourage(false)}
            locale={locale}
          />
        )}
      </AnimatePresence>
    </AppLayout>
  );
}
