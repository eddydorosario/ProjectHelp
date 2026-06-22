'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Share2, Plus, Star, Calendar, Sparkles, LayoutGrid, Smartphone } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { createClient } from '@supabase/supabase-js';

const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

interface Post {
  id: string;
  author_name: string;
  organization: string | null;
  message: string;
  image_url: string | null;
  likes_count: number;
  is_featured: boolean;
  source_type: string;
  category: string;
  created_at: string;
}

const PAGE_SIZE = 12;

const CATEGORIES = [
  { key: 'alles', label: 'Alles' },
  { key: 'hoop', label: 'Hoop' },
  { key: 'motivatie', label: 'Motivatie' },
  { key: 'rust', label: 'Rust' },
  { key: 'doorzetten', label: 'Doorzetten' },
  { key: 'partners', label: 'Partners' },
];

function getVisitorId(): string {
  if (typeof window === 'undefined') return '';
  let id = localStorage.getItem('hwvid');
  if (!id) {
    id = Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem('hwvid', id);
  }
  return id;
}

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));
  } catch { return ''; }
}

// ─── Floating heart particles ─────────────────────────────────

function HeartParticles({ active }: { active: boolean }) {
  if (!active) return null;
  const particles = Array.from({ length: 6 }, (_, i) => ({
    id: i,
    x: (Math.random() - 0.5) * 80,
    delay: i * 0.07,
    size: 10 + Math.random() * 8,
  }));
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {particles.map(p => (
        <motion.div
          key={p.id}
          className="absolute bottom-2 left-1/2 text-rose-400"
          initial={{ opacity: 1, y: 0, x: p.x, scale: 0.5 }}
          animate={{ opacity: 0, y: -60, scale: 1.2 }}
          transition={{ duration: 0.9, delay: p.delay, ease: 'easeOut' }}
          style={{ fontSize: p.size }}
        >
          ❤
        </motion.div>
      ))}
    </div>
  );
}

// ─── Like button with pop animation ──────────────────────────

function LikeButton({ count, liked, onLike, size = 'sm' }: {
  count: number; liked: boolean; onLike: () => void; size?: 'sm' | 'md';
}) {
  const [burst, setBurst] = useState(false);

  function handleClick() {
    if (!liked) {
      setBurst(true);
      setTimeout(() => setBurst(false), 1000);
    }
    onLike();
  }

  return (
    <div className="relative">
      <HeartParticles active={burst} />
      <motion.button
        onClick={handleClick}
        whileTap={{ scale: 0.88 }}
        className={`relative flex items-center gap-1.5 rounded-xl border font-body font-medium transition-all duration-200 ${
          size === 'md' ? 'px-4 py-2 text-sm' : 'px-3 py-1.5 text-xs'
        } ${
          liked
            ? 'bg-rose-500/15 border-rose-500/30 text-rose-400'
            : 'border-white/[0.08] text-white/40 hover:border-rose-500/25 hover:text-rose-400 hover:bg-rose-500/[0.07]'
        }`}
      >
        <motion.span
          animate={liked ? { scale: [1, 1.4, 1] } : { scale: 1 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          <Heart className={`${size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5'} ${liked ? 'fill-rose-400' : ''}`} />
        </motion.span>
        <span>{count}</span>
      </motion.button>
    </div>
  );
}

// ─── Text-only quote card ─────────────────────────────────────

function TextQuoteCard({ post, liked, onLike }: { post: Post; liked: boolean; onLike: () => void }) {
  const [sharing, setSharing] = useState(false);

  async function handleShare() {
    const text = `"${post.message}" — ${post.author_name}${post.organization ? `, ${post.organization}` : ''}`;
    if (navigator.share) {
      try { await navigator.share({ title: 'Help Wall', text, url: window.location.href }); } catch { /* */ }
    } else {
      await navigator.clipboard.writeText(text);
      setSharing(true);
      setTimeout(() => setSharing(false), 2000);
    }
  }

  // Vary background subtly per category
  const bgAccent: Record<string, string> = {
    hoop: 'hover:shadow-[0_0_30px_rgba(34,197,94,0.07)]',
    motivatie: 'hover:shadow-[0_0_30px_rgba(251,146,60,0.08)]',
    rust: 'hover:shadow-[0_0_30px_rgba(96,165,250,0.07)]',
    doorzetten: 'hover:shadow-[0_0_30px_rgba(255,209,0,0.07)]',
    partners: 'hover:shadow-[0_0_30px_rgba(168,85,247,0.07)]',
    hoop2: 'hover:shadow-[0_0_30px_rgba(255,209,0,0.06)]',
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={`group relative flex flex-col rounded-2xl border border-white/[0.07] bg-white/[0.025] overflow-hidden transition-all duration-500 hover:border-white/[0.14] hover:bg-white/[0.04] ${bgAccent[post.category] ?? bgAccent['hoop2']}`}
    >
      {/* Decorative large quote mark */}
      <div className="absolute top-3 right-4 text-[72px] leading-none text-white/[0.03] font-heading select-none pointer-events-none">
        &ldquo;
      </div>

      <div className="flex flex-col flex-1 p-5 gap-4 relative z-10">
        <blockquote className="text-white/88 text-base sm:text-lg font-body leading-relaxed flex-1 pt-1">
          &ldquo;{post.message}&rdquo;
        </blockquote>

        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-white/65 font-body">{post.author_name}</p>
            {post.organization && <p className="text-[11px] text-white/30 font-body">{post.organization}</p>}
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              onClick={handleShare}
              className="w-7 h-7 flex items-center justify-center rounded-lg border border-white/[0.07] text-white/25 hover:text-white/60 hover:border-white/15 transition-all"
            >
              {sharing
                ? <span className="text-[9px] font-body text-help-400">OK</span>
                : <Share2 className="w-3 h-3" />
              }
            </button>
            <LikeButton count={post.likes_count} liked={liked} onLike={onLike} />
          </div>
        </div>
      </div>
    </motion.article>
  );
}

// ─── Image quote card ─────────────────────────────────────────

function ImageQuoteCard({ post, liked, onLike }: { post: Post; liked: boolean; onLike: () => void }) {
  const [sharing, setSharing] = useState(false);

  async function handleShare() {
    const text = `"${post.message}" — ${post.author_name}`;
    if (navigator.share) {
      try { await navigator.share({ title: 'Help Wall', text, url: window.location.href }); } catch { /* */ }
    } else {
      await navigator.clipboard.writeText(text);
      setSharing(true);
      setTimeout(() => setSharing(false), 2000);
    }
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col rounded-2xl border border-white/[0.07] bg-white/[0.025] overflow-hidden transition-all duration-500 hover:border-white/[0.14] hover:shadow-[0_0_32px_rgba(255,255,255,0.04)]"
    >
      {/* Image */}
      <div className="relative w-full aspect-[4/3] overflow-hidden bg-white/[0.03]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={post.image_url!}
          alt=""
          className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
        {/* Message overlaid on image */}
        {post.message && (
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <blockquote className="text-white text-sm font-body leading-snug line-clamp-3 drop-shadow-md">
              &ldquo;{post.message}&rdquo;
            </blockquote>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 px-4 py-3">
        <div>
          <p className="text-xs font-semibold text-white/60 font-body">{post.author_name}</p>
          {post.organization && <p className="text-[10px] text-white/30 font-body">{post.organization}</p>}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleShare}
            className="w-7 h-7 flex items-center justify-center rounded-lg border border-white/[0.07] text-white/25 hover:text-white/60 transition-all"
          >
            {sharing ? <span className="text-[9px] text-help-400 font-body">OK</span> : <Share2 className="w-3 h-3" />}
          </button>
          <LikeButton count={post.likes_count} liked={liked} onLike={onLike} />
        </div>
      </div>
    </motion.article>
  );
}

// ─── Partner card ─────────────────────────────────────────────

function PartnerCard({ post, liked, onLike }: { post: Post; liked: boolean; onLike: () => void }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      whileHover={{ y: -3, scale: 1.01 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col rounded-2xl border border-help-500/15 bg-gradient-to-br from-help-500/[0.03] to-white/[0.01] overflow-hidden transition-all duration-500 hover:border-help-500/30 hover:shadow-[0_0_28px_rgba(255,209,0,0.07)]"
    >
      {post.image_url && (
        <div className="relative w-full h-24 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.image_url} alt={post.organization ?? post.author_name} className="w-full h-full object-contain p-3 opacity-80 group-hover:opacity-100 transition-opacity" />
        </div>
      )}
      <div className="flex flex-col flex-1 px-5 pb-4 pt-3 gap-3">
        {post.organization && (
          <p className="text-[10px] font-semibold tracking-widest uppercase text-help-500/60 font-body">{post.organization}</p>
        )}
        <blockquote className="text-white/80 text-sm font-body leading-relaxed flex-1">
          &ldquo;{post.message}&rdquo;
        </blockquote>
        <div className="flex items-center justify-between">
          <p className="text-xs text-white/45 font-body">{post.author_name}</p>
          <LikeButton count={post.likes_count} liked={liked} onLike={onLike} />
        </div>
      </div>
    </motion.article>
  );
}

// ─── Smart card dispatcher ────────────────────────────────────

function PostCard({ post, liked, onLike }: { post: Post; liked: boolean; onLike: () => void }) {
  if (post.category === 'partners') return <PartnerCard post={post} liked={liked} onLike={onLike} />;
  if (post.image_url) return <ImageQuoteCard post={post} liked={liked} onLike={onLike} />;
  return <TextQuoteCard post={post} liked={liked} onLike={onLike} />;
}

// ─── Fullscreen swipe card ────────────────────────────────────

function FullscreenCard({ post, liked, onLike, total, index }: {
  post: Post; liked: boolean; onLike: () => void; total: number; index: number;
}) {
  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen snap-start px-6 py-20">
      <div className="w-full max-w-sm">
        {/* Progress dots */}
        <div className="flex justify-center gap-1 mb-8">
          {Array.from({ length: Math.min(total, 7) }).map((_, i) => (
            <div
              key={i}
              className={`h-1 rounded-full transition-all duration-300 ${
                i === index % 7 ? 'w-6 bg-help-400' : 'w-1.5 bg-white/15'
              }`}
            />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: false, margin: '-30%' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative rounded-3xl border border-white/[0.09] bg-white/[0.04] backdrop-blur-sm overflow-hidden"
        >
          {post.image_url && (
            <div className="aspect-square overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.image_url} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            </div>
          )}
          <div className={`p-7 ${post.image_url ? 'absolute bottom-0 left-0 right-0' : ''}`}>
            <blockquote className={`font-body leading-relaxed mb-5 ${
              post.image_url ? 'text-white text-xl font-semibold drop-shadow-lg' : 'text-white/90 text-2xl font-semibold'
            }`}>
              &ldquo;{post.message}&rdquo;
            </blockquote>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-white/70 font-body">{post.author_name}</p>
                {post.organization && <p className="text-xs text-white/35 font-body">{post.organization}</p>}
              </div>
              <LikeButton count={post.likes_count} liked={liked} onLike={onLike} size="md" />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

// ─── Animated background particles ───────────────────────────

function BackgroundParticles() {
  const particles = Array.from({ length: 18 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: 1 + Math.random() * 2.5,
    delay: Math.random() * 8,
    duration: 6 + Math.random() * 10,
  }));

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {particles.map(p => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-help-400/25"
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size }}
          animate={{
            y: [0, -30, 0],
            opacity: [0, 0.6, 0],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
      {/* Soft orange glow orbs */}
      <motion.div
        className="absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-help-500/[0.035] blur-[80px]"
        animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-0 right-1/4 w-[400px] h-[400px] rounded-full bg-ember-500/[0.025] blur-[80px]"
        animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
      />
    </div>
  );
}

// ─── Stats section ────────────────────────────────────────────

function StatsSection({ totalMessages, totalLikes, totalPartners }: {
  totalMessages: number; totalLikes: number; totalPartners: number;
}) {
  const stats = [
    { value: totalLikes, label: 'Hartjes gedeeld', suffix: '+' },
    { value: totalMessages, label: "Boodschappen", suffix: '' },
    { value: totalPartners, label: 'Partners actief', suffix: '' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.35 }}
      className="flex flex-wrap justify-center gap-8 sm:gap-16 mt-10 pt-8 border-t border-white/[0.05]"
    >
      {stats.map((s, i) => (
        <motion.div
          key={i}
          className="text-center"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 + i * 0.1 }}
        >
          <p className="font-heading font-bold text-2xl sm:text-3xl text-white">
            {s.value.toLocaleString('nl-NL')}{s.suffix}
          </p>
          <p className="text-[11px] text-white/35 font-body tracking-wide mt-0.5">{s.label}</p>
        </motion.div>
      ))}
    </motion.div>
  );
}

// ─── Main page ────────────────────────────────────────────────

export default function HelpWallPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [featured, setFeatured] = useState<Post | null>(null);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);
  const [activeCategory, setActiveCategory] = useState('alles');
  const [swipeMode, setSwipeMode] = useState(false);
  const [totalLikes, setTotalLikes] = useState(0);
  const [totalPartners, setTotalPartners] = useState(0);
  const loaderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem('hw_liked');
    if (stored) {
      try { setLikedIds(new Set(JSON.parse(stored))); } catch { /* */ }
    }
  }, []);

  // Fetch stats
  useEffect(() => {
    db.from('help_wall_posts').select('likes_count').eq('status', 'approved').then(({ data }) => {
      setTotalLikes((data ?? []).reduce((sum, r) => sum + (r.likes_count ?? 0), 0));
    });
    db.from('help_wall_posts').select('id', { count: 'exact', head: true })
      .eq('status', 'approved').eq('category', 'partners')
      .then(({ count }) => setTotalPartners(count ?? 0));
  }, []);

  const fetchPosts = useCallback(async (pageIndex: number, category: string) => {
    setLoading(true);
    const from = pageIndex * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;
    let query = db
      .from('help_wall_posts')
      .select('id, author_name, organization, message, image_url, likes_count, is_featured, source_type, category, created_at')
      .eq('status', 'approved')
      .eq('is_featured', false)
      .order('created_at', { ascending: false })
      .range(from, to);
    if (category !== 'alles') {
      query = query.eq('category', category);
    }
    const { data } = await query;
    const rows = (data as Post[]) ?? [];
    setPosts(prev => pageIndex === 0 ? rows : [...prev, ...rows]);
    setHasMore(rows.length === PAGE_SIZE);
    setLoading(false);
  }, []);

  useEffect(() => {
    db.from('help_wall_posts')
      .select('id, author_name, organization, message, image_url, likes_count, is_featured, source_type, category, created_at')
      .eq('status', 'approved')
      .eq('is_featured', true)
      .order('created_at', { ascending: false })
      .limit(1)
      .then(({ data }) => setFeatured((data?.[0] as Post) ?? null));
  }, []);

  useEffect(() => {
    setPage(0);
    fetchPosts(0, activeCategory);
  }, [activeCategory, fetchPosts]);

  // Infinite scroll
  useEffect(() => {
    const el = loaderRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore && !loading) {
        setPage(p => p + 1);
      }
    }, { threshold: 0.1 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [hasMore, loading]);

  useEffect(() => {
    if (page > 0) fetchPosts(page, activeCategory);
  }, [page, activeCategory, fetchPosts]);

  async function handleLike(postId: string) {
    const vid = getVisitorId();
    const alreadyLiked = likedIds.has(postId);
    const next = new Set(likedIds);
    alreadyLiked ? next.delete(postId) : next.add(postId);
    setLikedIds(next);
    localStorage.setItem('hw_liked', JSON.stringify(Array.from(next)));

    const delta = alreadyLiked ? -1 : 1;
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, likes_count: Math.max(0, p.likes_count + delta) } : p));
    if (featured?.id === postId) {
      setFeatured(f => f ? { ...f, likes_count: Math.max(0, f.likes_count + delta) } : f);
    }
    setTotalLikes(t => Math.max(0, t + delta));

    if (alreadyLiked) {
      await db.from('help_wall_likes').delete().eq('post_id', postId).eq('visitor_id', vid);
      await db.rpc('decrement_help_wall_likes', { post_id: postId });
    } else {
      await db.from('help_wall_likes').insert({ post_id: postId, visitor_id: vid });
      await db.rpc('increment_help_wall_likes', { post_id: postId });
    }
  }

  const totalMessages = posts.length + (featured ? 1 : 0);

  // ─── Swipe mode ───────────────────────────────────────────

  if (swipeMode) {
    const swipePosts = featured ? [featured, ...posts] : posts;
    return (
      <div className="fixed inset-0 z-50 bg-[#050709] overflow-y-scroll snap-y snap-mandatory">
        {/* Close button */}
        <button
          onClick={() => setSwipeMode(false)}
          className="fixed top-4 right-4 z-50 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.08] border border-white/10 text-white/60 hover:text-white text-xs font-body backdrop-blur-sm transition-all"
        >
          <LayoutGrid className="w-3 h-3" /> Grid
        </button>
        {swipePosts.length === 0 ? (
          <div className="min-h-screen flex items-center justify-center text-white/30 font-body text-sm">Geen boodschappen.</div>
        ) : (
          swipePosts.map((post, i) => (
            <FullscreenCard
              key={post.id}
              post={post}
              liked={likedIds.has(post.id)}
              onLike={() => handleLike(post.id)}
              total={swipePosts.length}
              index={i}
            />
          ))
        )}
      </div>
    );
  }

  return (
    <AppLayout>
      {/* Hero */}
      <section className="relative pt-28 pb-10 sm:pt-36 sm:pb-14 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#040608] via-[#06080d] to-[#080a10]" />
        <BackgroundParticles />

        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-help-500/25 bg-help-500/[0.06] mb-6"
          >
            <Heart className="w-3 h-3 text-help-400 fill-help-400" />
            <span className="text-[11px] font-semibold tracking-widest uppercase text-help-400 font-body">Help Wall</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.07 }}
            className="font-heading font-bold text-4xl sm:text-5xl lg:text-6xl text-white mb-4 leading-[1.12]"
          >
            Help Wall
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14 }}
            className="text-lg sm:text-xl text-white/50 font-body leading-relaxed max-w-xl mx-auto mb-8"
          >
            Een muur vol hoop, kracht en positieve woorden.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2 }}
            className="flex flex-wrap items-center justify-center gap-3"
          >
            <Link
              href="/HelpWall/share"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-help-600 hover:bg-help-500 text-white font-body font-medium text-sm transition-all duration-200 hover:shadow-[0_0_28px_rgba(255,209,0,0.22)]"
            >
              <Plus className="w-4 h-4" />
              Deel een boodschap
            </Link>
            <button
              onClick={() => setSwipeMode(true)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/[0.09] text-white/50 hover:text-white/80 hover:border-white/20 font-body text-sm transition-all"
            >
              <Smartphone className="w-4 h-4" />
              Swipe modus
            </button>
          </motion.div>

          {/* Stats */}
          <StatsSection
            totalMessages={totalMessages}
            totalLikes={totalLikes}
            totalPartners={totalPartners}
          />
        </div>
      </section>

      {/* Content */}
      <section className="relative pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">

          {/* Featured — Quote van de Week */}
          <AnimatePresence>
            {featured && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="mb-12"
              >
                <div className="flex items-center gap-2 mb-5">
                  <Sparkles className="w-3.5 h-3.5 text-help-400" />
                  <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-help-500/70 font-body">
                    Quote van de Week
                  </p>
                </div>

                <motion.article
                  whileHover={{ scale: 1.005 }}
                  transition={{ duration: 0.3 }}
                  className="relative rounded-3xl border border-help-500/20 bg-gradient-to-br from-help-500/[0.05] to-white/[0.01] overflow-hidden"
                >
                  {/* Glow behind */}
                  <div className="absolute inset-0 bg-gradient-to-br from-help-500/[0.06] to-transparent pointer-events-none" />
                  <div className="absolute top-0 right-0 w-64 h-64 bg-help-500/[0.04] rounded-full blur-3xl pointer-events-none" />

                  <div className={`relative z-10 ${featured.image_url ? '' : 'p-8 sm:p-12'}`}>
                    {featured.image_url && (
                      <div className="relative aspect-video overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={featured.image_url} alt="" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                      </div>
                    )}
                    <div className={featured.image_url ? 'p-6 sm:p-8' : ''}>
                      {/* Giant decorative quote */}
                      {!featured.image_url && (
                        <div className="text-[120px] leading-none text-help-400/[0.12] font-heading absolute top-4 left-6 select-none pointer-events-none">
                          &ldquo;
                        </div>
                      )}
                      <blockquote className={`text-white font-body leading-relaxed relative z-10 ${
                        featured.image_url ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl lg:text-4xl font-medium'
                      }`}>
                        &ldquo;{featured.message}&rdquo;
                      </blockquote>
                      <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/[0.06]">
                        <div>
                          <p className="text-sm font-semibold text-white/70 font-body">{featured.author_name}</p>
                          {featured.organization && <p className="text-xs text-white/35 font-body">{featured.organization}</p>}
                        </div>
                        <LikeButton
                          count={featured.likes_count}
                          liked={likedIds.has(featured.id)}
                          onLike={() => handleLike(featured.id)}
                          size="md"
                        />
                      </div>
                    </div>
                  </div>
                </motion.article>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Category filter chips */}
          <div className="flex flex-wrap gap-2 mb-8">
            {CATEGORIES.map(cat => (
              <button
                key={cat.key}
                onClick={() => setActiveCategory(cat.key)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium font-body border transition-all duration-200 ${
                  activeCategory === cat.key
                    ? 'bg-help-600 border-help-500 text-white shadow-[0_0_16px_rgba(255,209,0,0.2)]'
                    : 'border-white/[0.08] text-white/45 hover:text-white/75 hover:border-white/20'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Posts grid */}
          {loading && posts.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-64 rounded-2xl bg-white/[0.03] animate-pulse" />
              ))}
            </div>
          ) : posts.length === 0 && !featured ? (
            <div className="text-center py-20">
              <Heart className="w-10 h-10 text-white/10 mx-auto mb-4" />
              <p className="text-white/30 font-body mb-1">
                {activeCategory !== 'alles' ? `Geen boodschappen in deze categorie.` : 'Er zijn nog geen boodschappen. Wees de eerste!'}
              </p>
              {activeCategory !== 'alles' ? (
                <button onClick={() => setActiveCategory('alles')} className="text-help-400 text-sm font-body hover:underline mt-2">
                  Bekijk alles
                </button>
              ) : (
                <Link href="/HelpWall/share" className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-xl bg-help-600 hover:bg-help-500 text-white font-body text-sm transition-colors">
                  <Plus className="w-4 h-4" /> Deel een boodschap
                </Link>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {posts.map(post => (
                  <PostCard
                    key={post.id}
                    post={post}
                    liked={likedIds.has(post.id)}
                    onLike={() => handleLike(post.id)}
                  />
                ))}
              </div>

              {/* Loader */}
              <div ref={loaderRef} className="flex justify-center py-10">
                {loading && (
                  <div className="w-6 h-6 rounded-full border-2 border-white/15 border-t-help-500 animate-spin" />
                )}
                {!hasMore && posts.length > 0 && (
                  <div className="text-center">
                    <p className="text-white/20 text-sm font-body mb-3">Dat is alles!</p>
                    <Link href="/HelpWall/share" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-white/[0.08] text-white/40 hover:text-white/70 font-body text-xs transition-all">
                      <Plus className="w-3.5 h-3.5" /> Voeg jouw boodschap toe
                    </Link>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </section>
    </AppLayout>
  );
}
