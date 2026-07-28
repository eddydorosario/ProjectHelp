'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import {
  Heart, Plus, Star, Sparkles, LayoutGrid, Smartphone,
  ChevronDown, Shuffle, Bookmark, Wind, LayoutList,
} from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { supabase } from '@/lib/supabase';
import type { HelpWallPost } from '@/lib/types';
import { HelpWallBackground } from '@/components/helpwall/HelpWallBackground';
import { HelpWallCard } from '@/components/helpwall/HelpWallCard';
import { HelpWallFeaturedCard } from '@/components/helpwall/HelpWallFeaturedCard';
import { HelpWallSurpriseModal } from '@/components/helpwall/HelpWallSurpriseModal';
import { HelpWallFullscreenCard } from '@/components/helpwall/HelpWallFullscreenCard';
import { HelpWallStats } from '@/components/helpwall/HelpWallStats';
import { HelpWallLivingCanvas } from '@/components/helpwall/HelpWallLivingCanvas';
import { HelpWallOverlay } from '@/components/helpwall/HelpWallOverlay';
import { HelpWallSavedDrawer } from '@/components/helpwall/HelpWallSavedDrawer';
import { useHelpWallData, getVisitorId } from '@/components/helpwall/useHelpWallData';
import { useSavedCards } from '@/components/helpwall/useSavedCards';
import { useReducedMotionPreference } from '@/components/helpwall/useReducedMotionPreference';

type ViewMode = 'living' | 'calm';

function HeroAurora() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[2px] h-[320px]"
        style={{ background: 'linear-gradient(to bottom, rgba(255,209,0,0) 0%, rgba(255,209,0,0.18) 40%, rgba(255,209,0,0.06) 80%, transparent 100%)' }}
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

function ScrollIndicator({ label }: { label: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1.2, duration: 0.8 }}
      className="flex flex-col items-center gap-2 mt-8 select-none"
    >
      <p className="text-[11px] text-white/22 font-body tracking-wide">{label}</p>
      <motion.div
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <ChevronDown className="w-4 h-4 text-white/18" />
      </motion.div>
    </motion.div>
  );
}

export default function HelpWallPage() {
  const [verrasPost, setVerrasPost] = useState<HelpWallPost | null>(null);
  const [swipeMode, setSwipeMode] = useState(false);
  const [overlayPost, setOverlayPost] = useState<HelpWallPost | null>(null);
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('living');
  const [tabVisible, setTabVisible] = useState(true);
  const [hopeConfirm, setHopeConfirm] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const viewInitialized = useRef(false);

  const { scrollYProgress } = useScroll();
  const starsY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const { t } = usePublicLocale();
  const reducedMotion = useReducedMotionPreference();
  const { savedIds, toggleSave, isSaved, hydrated } = useSavedCards();

  const {
    posts, setPosts,
    featured, setFeatured,
    allApproved, setAllApproved,
    likedIds, setLikedIds,
    loading,
    hasMore,
    activeCategory, setActiveCategory,
    totalLikes, setTotalLikes,
    totalPartners,
    loaderRef,
  } = useHelpWallData();

  // Default to calm view for reduced-motion users
  useEffect(() => {
    if (!viewInitialized.current && hydrated) {
      if (reducedMotion) setViewMode('calm');
      viewInitialized.current = true;
    }
  }, [reducedMotion, hydrated]);

  // Pause canvas when tab is hidden
  useEffect(() => {
    const handler = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', handler);
    return () => document.removeEventListener('visibilitychange', handler);
  }, []);

  const CATEGORIES = [
    { key: 'alles',      label: t('helpwall.categories.all'),       icon: '✦' },
    { key: 'hoop',       label: t('helpwall.categories.hope'),      icon: '❤️' },
    { key: 'motivatie',  label: t('helpwall.categories.motivation'), icon: '🔥' },
    { key: 'rust',       label: t('helpwall.categories.rest'),       icon: '🌿' },
    { key: 'doorzetten', label: t('helpwall.categories.persevere'),  icon: '💪' },
    { key: 'partners',   label: t('helpwall.categories.partners'),   icon: '🤝' },
  ];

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
    if (featured?.id === postId) setFeatured(f => f ? update(f) : f);
    if (verrasPost?.id === postId) setVerrasPost(v => v ? update(v) : v);
    if (overlayPost?.id === postId) setOverlayPost(o => o ? update(o) : o);
    setTotalLikes(v => Math.max(0, v + delta));

    if (!alreadyLiked) { setHopeConfirm(true); setTimeout(() => setHopeConfirm(false), 3000); }

    const revert = () => {
      const prev = new Set(likedIds);
      alreadyLiked ? prev.add(postId) : prev.delete(postId);
      setLikedIds(prev);
      localStorage.setItem('hw_liked', JSON.stringify(Array.from(prev)));
      const rev = (p: HelpWallPost) => p.id === postId ? { ...p, likes_count: Math.max(0, p.likes_count - delta) } : p;
      setPosts(p => p.map(rev));
      setAllApproved(p => p.map(rev));
      if (featured?.id === postId) setFeatured(f => f ? rev(f) : f);
      if (verrasPost?.id === postId) setVerrasPost(v => v ? rev(v) : v);
      if (overlayPost?.id === postId) setOverlayPost(o => o ? rev(o) : o);
      setTotalLikes(v => Math.max(0, v - delta));
    };

    if (alreadyLiked) {
      const { error: delErr } = await supabase.from('help_wall_likes').delete().eq('post_id', postId).eq('visitor_id', vid);
      if (delErr) { revert(); return; }
      await supabase.rpc('decrement_help_wall_likes', { post_id: postId } as never);
    } else {
      const { error: insErr } = await supabase.from('help_wall_likes').insert({ post_id: postId, visitor_id: vid } as never);
      if (insErr) { revert(); return; }
      await supabase.rpc('increment_help_wall_likes', { post_id: postId } as never);
    }
  }

  async function handleShare(post: HelpWallPost) {
    const text = `"${post.message}" — ${post.author_name}${post.organization ? `, ${post.organization}` : ''}`;
    const url = typeof window !== 'undefined' ? `${window.location.origin}/HelpWall` : '';
    if (navigator.share) {
      try { await navigator.share({ title: t('helpWallPage.shareTitle'), text, url }); } catch { /* */ }
    } else {
      try { await navigator.clipboard.writeText(`${text}\n${url}`); } catch { /* */ }
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    }
  }

  function openVerras() {
    const pool = allApproved.filter(p => !p.is_featured);
    if (!pool.length) return;
    setVerrasPost(pool[Math.floor(Math.random() * pool.length)]);
  }

  function nextVerras() {
    const pool = allApproved.filter(p => !p.is_featured && p.id !== verrasPost?.id);
    if (!pool.length) return;
    setVerrasPost(pool[Math.floor(Math.random() * pool.length)]);
  }

  const totalMessages = posts.length + (featured ? 1 : 0);
  const savedPosts = allApproved.filter(p => savedIds.has(p.id));
  const canvasPosts = allApproved.length > 0 ? allApproved : posts;
  const isCanvasPaused = !tabVisible || overlayPost !== null || savedDrawerOpen;

  // ─── Swipe mode ───────────────────────────────────────────
  if (swipeMode) {
    const swipePosts = featured ? [featured, ...posts] : posts;
    return (
      <div className="fixed inset-0 z-50 bg-[#030508] overflow-y-scroll snap-y snap-mandatory">
        <HelpWallBackground starsY={starsY} />
        <button
          onClick={() => setSwipeMode(false)}
          className="fixed top-4 right-4 z-50 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.07] border border-white/10 text-white/55 hover:text-white text-xs font-body backdrop-blur-sm transition-all"
        >
          <LayoutGrid className="w-3 h-3" /> {t('helpWallPage.gridButton')}
        </button>
        {swipePosts.length === 0 ? (
          <div className="min-h-screen flex items-center justify-center text-white/30 font-body text-sm">{t('helpwall.emptySwipe')}</div>
        ) : (
          swipePosts.map((post, i) => (
            <HelpWallFullscreenCard key={post.id} post={post} liked={likedIds.has(post.id)}
              onLike={() => handleLike(post.id)} total={swipePosts.length} index={i} />
          ))
        )}
      </div>
    );
  }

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
            <button
              onClick={() => setSwipeMode(true)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/[0.09] bg-white/[0.02] text-white/48 hover:text-white/78 hover:border-white/20 hover:bg-white/[0.04] font-body text-sm transition-all active:scale-95"
            >
              <Smartphone className="w-4 h-4" />
              {t('helpwall.hero.ctaSecondary')}
            </button>
          </motion.div>

          {/* View selector + saved button */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex items-center justify-center gap-2 mt-6"
          >
            <div className="flex items-center gap-1 p-1 rounded-full border border-white/[0.06] bg-white/[0.02]">
              <button
                onClick={() => setViewMode('living')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-body font-medium transition-all ${
                  viewMode === 'living' ? 'bg-help-600 text-white' : 'text-white/40 hover:text-white/70'
                }`}
              >
                <Wind className="w-3 h-3" />
                {t('helpwall.living.viewLiving')}
              </button>
              <button
                onClick={() => setViewMode('calm')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-body font-medium transition-all ${
                  viewMode === 'calm' ? 'bg-help-600 text-white' : 'text-white/40 hover:text-white/70'
                }`}
              >
                <LayoutList className="w-3 h-3" />
                {t('helpwall.living.viewCalm')}
              </button>
            </div>
            {hydrated && savedIds.size > 0 && (
              <button
                onClick={() => setSavedDrawerOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/[0.06] bg-white/[0.02] text-white/40 hover:text-white/70 text-xs font-body transition-all"
              >
                <Bookmark className="w-3 h-3" />
                {t('helpwall.saved.openDrawer')}
                <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-help-500/20 text-help-400 text-[10px] font-semibold">{savedIds.size}</span>
              </button>
            )}
          </motion.div>

          <ScrollIndicator label={t('helpwall.scroll')} />
        </div>
      </section>

      {/* ── Living canvas ── */}
      {viewMode === 'living' && !reducedMotion && canvasPosts.length > 0 && (
        <section className="relative z-10" aria-label={t('helpwall.living.viewLiving')}>
          <HelpWallLivingCanvas
            posts={canvasPosts}
            likedIds={likedIds}
            onLike={handleLike}
            onOpen={setOverlayPost}
            isPaused={isCanvasPaused}
          />
        </section>
      )}

      {/* ── Calm view (existing grid) ── */}
      {viewMode === 'calm' && (
        <section className="relative z-10 pb-28 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            {/* Featured */}
            <AnimatePresence>
              {featured && (
                <motion.div
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  className="mb-14"
                >
                  <HelpWallFeaturedCard
                    post={featured}
                    liked={likedIds.has(featured.id)}
                    onLike={() => handleLike(featured.id)}
                    weekLabel={t('helpwall.featuredLabel')}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Verrass me */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55 }}
              className="mb-10 rounded-2xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-sm p-6 flex flex-col sm:flex-row items-center gap-4 sm:gap-6 hover:border-white/[0.1] transition-all duration-400"
              style={{ boxShadow: '0 4px 30px rgba(0,0,0,0.2)' }}
            >
              <motion.div
                className="text-3xl select-none"
                animate={{ rotate: [0, 10, -8, 0], scale: [1, 1.12, 1] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
              >
                ✨
              </motion.div>
              <div className="flex-1 text-center sm:text-left">
                <h3 className="font-heading font-semibold text-white/82 text-base mb-0.5">{t('helpwall.verrass.heading')}</h3>
                <p className="text-sm text-white/32 font-body">{t('helpwall.verrass.tagline')}</p>
              </div>
              <button
                onClick={openVerras}
                disabled={allApproved.length === 0}
                className="flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.09] hover:border-white/20 text-white/62 hover:text-white font-body text-sm font-medium transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <Shuffle className="w-4 h-4" />
                {t('helpwall.verrass.button')}
              </button>
            </motion.div>

            {/* Category filters */}
            <div className="flex flex-wrap gap-2 mb-8">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.key}
                  onClick={() => setActiveCategory(cat.key)}
                  className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium font-body border transition-all duration-200 ${
                    activeCategory === cat.key
                      ? 'bg-help-600 border-help-500 text-white shadow-[0_0_22px_rgba(255,209,0,0.28)]'
                      : 'border-white/[0.08] bg-white/[0.025] text-white/42 hover:text-white/72 hover:border-white/17 hover:bg-white/[0.05]'
                  }`}
                >
                  <span>{cat.icon}</span>
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Posts grid */}
            {loading && posts.length === 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {Array.from({ length: 6 }).map((_, i) => (
                  <motion.div
                    key={i}
                    className="h-64 rounded-2xl bg-white/[0.025] border border-white/[0.04]"
                    animate={{ opacity: [0.4, 0.7, 0.4] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut', delay: i * 0.15 }}
                  />
                ))}
              </div>
            ) : posts.length === 0 && !featured ? (
              <div className="text-center py-20">
                <Heart className="w-10 h-10 text-white/10 mx-auto mb-4" />
                <p className="text-white/26 font-body mb-2">
                  {activeCategory !== 'alles' ? t('helpwall.emptyCategory') : t('helpwall.emptyAll')}
                </p>
                {activeCategory !== 'alles' ? (
                  <button onClick={() => setActiveCategory('alles')} className="text-help-400 text-sm font-body hover:underline mt-1">{t('helpwall.cta')}</button>
                ) : (
                  <Link href="/HelpWall/share" className="inline-flex items-center gap-2 mt-3 px-4 py-2 rounded-xl bg-help-600 hover:bg-help-500 text-white font-body text-sm transition-colors">
                    <Plus className="w-4 h-4" /> {t('helpwall.hero.ctaPrimary')}
                  </Link>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {posts.map(post => (
                    <HelpWallCard
                      key={post.id}
                      post={post}
                      liked={likedIds.has(post.id)}
                      onLike={() => handleLike(post.id)}
                    />
                  ))}
                </div>
                <div ref={loaderRef} className="flex justify-center py-10">
                  {loading && <div className="w-5 h-5 rounded-full border-2 border-white/12 border-t-help-500 animate-spin" />}
                  {!hasMore && posts.length > 0 && (
                    <div className="text-center">
                      <p className="text-white/16 text-sm font-body mb-3">{t('helpwall.paginationEnd')}</p>
                      <Link href="/HelpWall/share" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-white/[0.08] text-white/32 hover:text-white/62 font-body text-xs transition-all">
                        <Plus className="w-3.5 h-3.5" /> {t('helpwall.cta')}
                      </Link>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {/* ── Stats (always visible) ── */}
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

      {/* ── Overlay ── */}
      <HelpWallOverlay
        post={overlayPost}
        liked={overlayPost ? likedIds.has(overlayPost.id) : false}
        saved={overlayPost ? isSaved(overlayPost.id) : false}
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
        onClose={() => setOverlayPost(null)}
        onLike={() => overlayPost && handleLike(overlayPost.id)}
        onToggleSave={() => overlayPost && toggleSave(overlayPost.id)}
        onShare={() => overlayPost && handleShare(overlayPost)}
        shareCopied={shareCopied}
      />

      {/* ── Saved drawer ── */}
      <HelpWallSavedDrawer
        open={savedDrawerOpen}
        posts={savedPosts}
        labels={{
          title: t('helpwall.saved.title'),
          empty: t('helpwall.saved.empty'),
          remove: t('helpwall.saved.remove'),
        }}
        onClose={() => setSavedDrawerOpen(false)}
        onOpen={post => { setSavedDrawerOpen(false); setOverlayPost(post); }}
        onRemove={toggleSave}
      />

      {/* Verrass me modal */}
      <AnimatePresence>
        {verrasPost && (
          <HelpWallSurpriseModal
            post={verrasPost}
            liked={likedIds.has(verrasPost.id)}
            onLike={() => handleLike(verrasPost.id)}
            onClose={() => setVerrasPost(null)}
            onNext={nextVerras}
            msgLabel={t('helpwall.hero.ctaPrimary')}
            nextLabel={t('helpwall.verrass.button')}
          />
        )}
      </AnimatePresence>

      {/* Hope confirmation toast */}
      <AnimatePresence>
        {hopeConfirm && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full bg-help-500/15 border border-help-500/30 text-help-400 text-sm font-body backdrop-blur-sm"
            style={{ boxShadow: '0 0 30px rgba(255,209,0,0.15)' }}
          >
            {t('helpwall.overlay.hopeConfirm')}
          </motion.div>
        )}
      </AnimatePresence>
    </AppLayout>
  );
}
