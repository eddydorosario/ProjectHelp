'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import type { HelpWallPost } from '@/lib/types';

const PAGE_SIZE = 12;

export function getVisitorId(): string {
  if (typeof window === 'undefined') return '';
  let id = localStorage.getItem('hwvid');
  if (!id) {
    id = Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem('hwvid', id);
  }
  return id;
}

const POST_SELECT = 'id, author_name, organization, message, image_url, likes_count, is_featured, source_type, category, original_language, country_code, city, created_at';

export function useHelpWallData() {
  const [posts, setPosts] = useState<HelpWallPost[]>([]);
  const [featured, setFeatured] = useState<HelpWallPost | null>(null);
  const [allApproved, setAllApproved] = useState<HelpWallPost[]>([]);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);
  const [activeCategory, setActiveCategory] = useState('alles');
  const [totalLikes, setTotalLikes] = useState(0);
  const [totalPartners, setTotalPartners] = useState(0);
  const loaderRef = useRef<HTMLDivElement>(null);

  // Load liked IDs from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('hw_liked');
    if (stored) {
      try { setLikedIds(new Set(JSON.parse(stored))); } catch { /* */ }
    }
  }, []);

  // Stats
  useEffect(() => {
    supabase.from('help_wall_posts').select('likes_count').eq('status', 'approved').then(({ data }) => {
      setTotalLikes((data as { likes_count: number }[] ?? []).reduce((sum, r) => sum + (r.likes_count ?? 0), 0));
    });
    supabase.from('help_wall_posts').select('id', { count: 'exact', head: true })
      .eq('status', 'approved').eq('category', 'partners')
      .then(({ count }) => setTotalPartners(count ?? 0));
  }, []);

  // Featured post
  useEffect(() => {
    supabase.from('help_wall_posts')
      .select(POST_SELECT)
      .eq('status', 'approved').eq('is_featured', true)
      .order('created_at', { ascending: false }).limit(1)
      .then(({ data }) => setFeatured((data?.[0] as unknown as HelpWallPost) ?? null));
  }, []);

  // All approved posts (for Verrass me)
  useEffect(() => {
    supabase.from('help_wall_posts')
      .select(POST_SELECT)
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
      .limit(100)
      .then(({ data }) => setAllApproved((data as unknown as HelpWallPost[]) ?? []));
  }, []);

  const fetchPosts = useCallback(async (pageIndex: number, category: string) => {
    setLoading(true);
    const from = pageIndex * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;
    let query = supabase
      .from('help_wall_posts')
      .select(POST_SELECT)
      .eq('status', 'approved').eq('is_featured', false)
      .order('created_at', { ascending: false }).range(from, to);
    if (category !== 'alles') query = query.eq('category', category);
    const { data } = await query;
    const rows = (data as unknown as HelpWallPost[]) ?? [];
    setPosts(prev => pageIndex === 0 ? rows : [...prev, ...rows]);
    setHasMore(rows.length === PAGE_SIZE);
    setLoading(false);
  }, []);

  useEffect(() => { setPage(0); fetchPosts(0, activeCategory); }, [activeCategory, fetchPosts]);

  // Infinite scroll
  useEffect(() => {
    const el = loaderRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore && !loading) setPage(p => p + 1);
    }, { threshold: 0.1 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [hasMore, loading]);

  useEffect(() => { if (page > 0) fetchPosts(page, activeCategory); }, [page, activeCategory, fetchPosts]);

  return {
    posts, setPosts,
    featured, setFeatured,
    allApproved, setAllApproved,
    likedIds, setLikedIds,
    loading,
    hasMore,
    page,
    activeCategory, setActiveCategory,
    totalLikes, setTotalLikes,
    totalPartners,
    loaderRef,
    fetchPosts,
  };
}
