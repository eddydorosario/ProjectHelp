'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Share2, Plus, Star, Calendar } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { createClient } from '@supabase/supabase-js';
import { fadeInUp, staggerContainer, viewportOnce } from '@/lib/animations';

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
  created_at: string;
}

const PAGE_SIZE = 12;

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

function PostCard({ post, liked, onLike, index }: {
  post: Post;
  liked: boolean;
  onLike: (id: string) => void;
  index: number;
}) {
  const [sharing, setSharing] = useState(false);

  async function handleShare() {
    const text = `"${post.message}" — ${post.author_name}${post.organization ? `, ${post.organization}` : ''}`;
    if (navigator.share) {
      try { await navigator.share({ title: 'Help Wall', text, url: window.location.href }); } catch { /* cancelled */ }
    } else {
      await navigator.clipboard.writeText(text);
      setSharing(true);
      setTimeout(() => setSharing(false), 2000);
    }
  }

  return (
    <motion.article
      variants={fadeInUp}
      className="group relative flex flex-col rounded-2xl border border-white/[0.07] bg-white/[0.025] overflow-hidden hover:border-white/[0.14] hover:bg-white/[0.04] transition-all duration-500"
    >
      {post.is_featured && (
        <div className="absolute top-3 left-3 z-10 flex items-center gap-1 px-2 py-0.5 rounded-full bg-help-500/20 border border-help-500/30 text-help-400 text-[10px] font-semibold tracking-wide uppercase font-body">
          <Star className="w-2.5 h-2.5" />
          Uitgelicht
        </div>
      )}

      {post.image_url && (
        <div className="relative w-full aspect-[4/3] overflow-hidden bg-white/[0.03]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.image_url}
            alt=""
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        </div>
      )}

      <div className="flex flex-col flex-1 p-5 gap-3">
        <blockquote className="text-white/85 text-sm sm:text-base font-body leading-relaxed flex-1">
          &ldquo;{post.message}&rdquo;
        </blockquote>

        <div className="flex items-end justify-between gap-2 mt-1">
          <div>
            <p className="text-xs font-semibold text-white/70 font-body">{post.author_name}</p>
            {post.organization && (
              <p className="text-[11px] text-white/35 font-body">{post.organization}</p>
            )}
            <p className="flex items-center gap-1 text-[10px] text-white/25 font-body mt-0.5">
              <Calendar className="w-2.5 h-2.5" />
              {formatDate(post.created_at)}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Share */}
            <button
              onClick={handleShare}
              className="w-8 h-8 flex items-center justify-center rounded-xl border border-white/[0.08] text-white/35 hover:text-white/70 hover:border-white/20 transition-all"
              title="Delen"
            >
              {sharing ? (
                <motion.span
                  initial={{ scale: 0.6 }} animate={{ scale: 1 }}
                  className="text-[9px] font-body text-help-400"
                >OK</motion.span>
              ) : (
                <Share2 className="w-3.5 h-3.5" />
              )}
            </button>

            {/* Like */}
            <button
              onClick={() => onLike(post.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-body font-medium transition-all duration-200 ${
                liked
                  ? 'bg-rose-500/15 border-rose-500/30 text-rose-400'
                  : 'border-white/[0.08] text-white/40 hover:border-rose-500/25 hover:text-rose-400 hover:bg-rose-500/[0.07]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 transition-all ${liked ? 'fill-rose-400' : ''}`} />
              <span>{post.likes_count}</span>
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export default function HelpWallPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [featured, setFeatured] = useState<Post | null>(null);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);
  const loaderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem('hw_liked');
    if (stored) {
      try { setLikedIds(new Set(JSON.parse(stored))); } catch { /* */ }
    }
  }, []);

  const fetchPosts = useCallback(async (pageIndex: number) => {
    const from = pageIndex * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;
    const { data } = await db
      .from('help_wall_posts')
      .select('id, author_name, organization, message, image_url, likes_count, is_featured, created_at')
      .eq('status', 'approved')
      .eq('is_featured', false)
      .order('created_at', { ascending: false })
      .range(from, to);
    const rows = (data as Post[]) ?? [];
    setPosts(prev => pageIndex === 0 ? rows : [...prev, ...rows]);
    setHasMore(rows.length === PAGE_SIZE);
    setLoading(false);
  }, []);

  useEffect(() => {
    db.from('help_wall_posts')
      .select('id, author_name, organization, message, image_url, likes_count, is_featured, created_at')
      .eq('status', 'approved')
      .eq('is_featured', true)
      .order('created_at', { ascending: false })
      .limit(1)
      .then(({ data }) => setFeatured(data?.[0] ?? null));
  }, []);

  useEffect(() => { fetchPosts(0); }, [fetchPosts]);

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
    if (page > 0) fetchPosts(page);
  }, [page, fetchPosts]);

  async function handleLike(postId: string) {
    const vid = getVisitorId();
    const alreadyLiked = likedIds.has(postId);

    const next = new Set(likedIds);
    if (alreadyLiked) {
      next.delete(postId);
    } else {
      next.add(postId);
    }
    setLikedIds(next);
    localStorage.setItem('hw_liked', JSON.stringify(Array.from(next)));

    // Optimistic UI update
    const delta = alreadyLiked ? -1 : 1;
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, likes_count: Math.max(0, p.likes_count + delta) } : p));
    if (featured?.id === postId) {
      setFeatured(f => f ? { ...f, likes_count: Math.max(0, f.likes_count + delta) } : f);
    }

    if (alreadyLiked) {
      await db.from('help_wall_likes').delete().eq('post_id', postId).eq('visitor_id', vid);
      await db.rpc('decrement_help_wall_likes', { post_id: postId });
    } else {
      await db.from('help_wall_likes').insert({ post_id: postId, visitor_id: vid });
      await db.rpc('increment_help_wall_likes', { post_id: postId });
    }
  }

  return (
    <AppLayout>
      {/* Hero */}
      <section className="relative pt-28 pb-16 sm:pt-36 sm:pb-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#050709] via-[#07090f] to-[#080a10]" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-help-500/[0.04] rounded-full blur-3xl pointer-events-none" />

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
          >
            <Link
              href="/HelpWall/share"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-help-600 hover:bg-help-500 text-white font-body font-medium text-sm transition-all duration-200 hover:shadow-[0_0_24px_rgba(255,209,0,0.2)]"
            >
              <Plus className="w-4 h-4" />
              Deel een boodschap
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="relative pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {/* Featured post */}
          <AnimatePresence>
            {featured && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="mb-10"
              >
                <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-help-500/60 font-body mb-4">
                  Uitgelichte boodschap
                </p>
                <article className="relative rounded-2xl border border-help-500/20 bg-gradient-to-br from-help-500/[0.04] to-white/[0.015] overflow-hidden p-6 sm:p-8">
                  <div className="absolute top-4 right-4">
                    <Star className="w-5 h-5 text-help-400/40 fill-help-400/30" />
                  </div>
                  {featured.image_url && (
                    <div className="mb-5 rounded-xl overflow-hidden aspect-video max-h-64">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={featured.image_url} alt="" className="w-full h-full object-cover" />
                    </div>
                  )}
                  <blockquote className="text-white/90 text-lg sm:text-xl font-body leading-relaxed mb-4">
                    &ldquo;{featured.message}&rdquo;
                  </blockquote>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-white/70 font-body">{featured.author_name}</p>
                      {featured.organization && <p className="text-xs text-white/35 font-body">{featured.organization}</p>}
                    </div>
                    <button
                      onClick={() => handleLike(featured.id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-body font-medium transition-all ${
                        likedIds.has(featured.id)
                          ? 'bg-rose-500/15 border-rose-500/30 text-rose-400'
                          : 'border-white/10 text-white/40 hover:border-rose-500/25 hover:text-rose-400'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${likedIds.has(featured.id) ? 'fill-rose-400' : ''}`} />
                      {featured.likes_count}
                    </button>
                  </div>
                </article>
              </motion.div>
            )}
          </AnimatePresence>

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
              <p className="text-white/30 font-body">Er zijn nog geen boodschappen. Wees de eerste!</p>
              <Link href="/HelpWall/share" className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-xl bg-help-600 hover:bg-help-500 text-white font-body text-sm transition-colors">
                <Plus className="w-4 h-4" /> Deel een boodschap
              </Link>
            </div>
          ) : (
            <>
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
              >
                {posts.map((post, i) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    liked={likedIds.has(post.id)}
                    onLike={handleLike}
                    index={i}
                  />
                ))}
              </motion.div>

              {/* Infinite scroll loader */}
              <div ref={loaderRef} className="flex justify-center py-8">
                {loading && (
                  <div className="w-6 h-6 rounded-full border-2 border-white/20 border-t-help-500 animate-spin" />
                )}
                {!hasMore && posts.length > 0 && (
                  <p className="text-white/20 text-sm font-body">Dat is alles!</p>
                )}
              </div>
            </>
          )}
        </div>
      </section>
    </AppLayout>
  );
}
