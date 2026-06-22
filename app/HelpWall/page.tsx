'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import {
  Heart, Share2, Plus, Star, Sparkles, LayoutGrid, Smartphone,
  ChevronDown, X, Shuffle,
} from 'lucide-react';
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
  { key: 'alles',     label: 'Alles',      icon: '✦' },
  { key: 'hoop',      label: 'Hoop',       icon: '❤️' },
  { key: 'motivatie', label: 'Motivatie',  icon: '🔥' },
  { key: 'rust',      label: 'Rust',       icon: '🌿' },
  { key: 'doorzetten',label: 'Doorzetten', icon: '💪' },
  { key: 'partners',  label: 'Partners',   icon: '🤝' },
];

// ─── Visitor ID ──────────────────────────────────────────────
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

// ─── Star field ──────────────────────────────────────────────
function StarField() {
  const stars = useMemo(() => Array.from({ length: 180 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() < 0.7 ? 1 : Math.random() < 0.9 ? 1.5 : 2,
    twinkleDuration: 2.5 + Math.random() * 4,
    twinkleDelay: Math.random() * 5,
    driftX: (Math.random() - 0.5) * 30,
    driftY: (Math.random() - 0.5) * 15,
    driftDuration: 20 + Math.random() * 30,
    driftDelay: Math.random() * 20,
  })), []);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {stars.map(s => (
        <motion.div
          key={s.id}
          className="absolute rounded-full bg-white"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.size,
            height: s.size,
          }}
          animate={{
            opacity: [0.15, 0.7, 0.15],
            x: [0, s.driftX * 0.4, 0],
            y: [0, s.driftY * 0.3, 0],
          }}
          transition={{
            opacity: { duration: s.twinkleDuration, repeat: Infinity, delay: s.twinkleDelay, ease: 'easeInOut' },
            x: { duration: s.driftDuration, repeat: Infinity, delay: s.driftDelay, ease: 'easeInOut' },
            y: { duration: s.driftDuration * 0.8, repeat: Infinity, delay: s.driftDelay, ease: 'easeInOut' },
          }}
        />
      ))}
    </div>
  );
}

// ─── Nebula glows ─────────────────────────────────────────────
function NebulaGlow() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Orange nebula top-center */}
      <motion.div
        className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[600px] rounded-full"
        style={{ background: 'radial-gradient(ellipse at center, rgba(255,209,0,0.055) 0%, rgba(234,108,10,0.03) 40%, transparent 70%)' }}
        animate={{ scale: [1, 1.08, 1], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Blue nebula bottom-right */}
      <motion.div
        className="absolute bottom-0 right-0 w-[700px] h-[500px] rounded-full"
        style={{ background: 'radial-gradient(ellipse at center, rgba(59,130,246,0.04) 0%, transparent 65%)' }}
        animate={{ scale: [1, 1.12, 1], opacity: [0.5, 0.9, 0.5] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut', delay: 5 }}
      />
      {/* Deep orange bottom-left */}
      <motion.div
        className="absolute bottom-20 -left-20 w-[500px] h-[400px] rounded-full"
        style={{ background: 'radial-gradient(ellipse at center, rgba(249,115,22,0.035) 0%, transparent 65%)' }}
        animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.8, 0.4] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut', delay: 10 }}
      />
    </div>
  );
}

// ─── Floating heart particles ─────────────────────────────────
function HeartParticles({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 7 }, (_, i) => (
        <motion.div
          key={i}
          className="absolute bottom-4 text-rose-400/80 text-xs select-none"
          style={{ left: `${30 + Math.random() * 40}%` }}
          initial={{ opacity: 1, y: 0, scale: 0.5 }}
          animate={{ opacity: 0, y: -55, scale: 1.1 + Math.random() * 0.4, x: (Math.random() - 0.5) * 40 }}
          transition={{ duration: 0.85, delay: i * 0.065, ease: 'easeOut' }}
        >
          ❤
        </motion.div>
      ))}
    </div>
  );
}

// ─── Like button ──────────────────────────────────────────────
function LikeButton({ count, liked, onLike, size = 'sm' }: {
  count: number; liked: boolean; onLike: () => void; size?: 'sm' | 'md';
}) {
  const [burst, setBurst] = useState(false);

  function handleClick() {
    if (!liked) { setBurst(true); setTimeout(() => setBurst(false), 1000); }
    onLike();
  }

  return (
    <div className="relative">
      <HeartParticles active={burst} />
      <motion.button
        onClick={handleClick}
        whileTap={{ scale: 0.85 }}
        className={`relative flex items-center gap-1.5 rounded-xl border font-body font-medium transition-all duration-200 ${
          size === 'md' ? 'px-4 py-2 text-sm' : 'px-3 py-1.5 text-xs'
        } ${
          liked
            ? 'bg-rose-500/15 border-rose-500/35 text-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.15)]'
            : 'border-white/[0.08] text-white/40 hover:border-rose-500/30 hover:text-rose-400 hover:bg-rose-500/[0.07]'
        }`}
      >
        <motion.span
          animate={liked ? { scale: [1, 1.45, 1] } : { scale: 1 }}
          transition={{ duration: 0.35, ease: 'backOut' }}
        >
          <Heart className={`${size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5'} ${liked ? 'fill-rose-400' : ''}`} />
        </motion.span>
        <span>{count}</span>
      </motion.button>
    </div>
  );
}

// ─── Share button ─────────────────────────────────────────────
function ShareBtn({ post }: { post: Post }) {
  const [done, setDone] = useState(false);
  async function handleShare() {
    const text = `"${post.message}" — ${post.author_name}${post.organization ? `, ${post.organization}` : ''}`;
    if (navigator.share) {
      try { await navigator.share({ title: 'Help Wall', text, url: window.location.href }); } catch { /* */ }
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
      title="Delen"
    >
      {done ? <span className="text-[9px] font-body text-help-400">OK</span> : <Share2 className="w-3 h-3" />}
    </button>
  );
}

// ─── Text quote card ──────────────────────────────────────────
function TextQuoteCard({ post, liked, onLike }: { post: Post; liked: boolean; onLike: () => void }) {
  const catGlow: Record<string, string> = {
    hoop:       'hover:shadow-[0_8px_32px_rgba(34,197,94,0.07)]',
    motivatie:  'hover:shadow-[0_8px_32px_rgba(251,146,60,0.09)]',
    rust:       'hover:shadow-[0_8px_32px_rgba(96,165,250,0.07)]',
    doorzetten: 'hover:shadow-[0_8px_32px_rgba(255,209,0,0.08)]',
    partners:   'hover:shadow-[0_8px_32px_rgba(168,85,247,0.07)]',
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      whileHover={{ y: -5, scale: 1.015 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={`group relative flex flex-col rounded-2xl border border-white/[0.07] bg-white/[0.025] overflow-hidden transition-all duration-500 hover:border-white/[0.13] hover:bg-white/[0.038] ${catGlow[post.category] ?? ''}`}
    >
      <div className="absolute top-4 right-5 text-[64px] leading-none text-white/[0.03] font-heading select-none pointer-events-none">&ldquo;</div>
      <div className="flex flex-col flex-1 p-5 gap-4 relative z-10">
        <blockquote className="text-white/85 text-base sm:text-lg font-body leading-relaxed flex-1">
          &ldquo;{post.message}&rdquo;
        </blockquote>
        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-white/60 font-body">{post.author_name}</p>
            {post.organization && <p className="text-[10px] text-white/30 font-body">{post.organization}</p>}
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <ShareBtn post={post} />
            <LikeButton count={post.likes_count} liked={liked} onLike={onLike} />
          </div>
        </div>
      </div>
    </motion.article>
  );
}

// ─── Image quote card ─────────────────────────────────────────
function ImageQuoteCard({ post, liked, onLike }: { post: Post; liked: boolean; onLike: () => void }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      whileHover={{ y: -5, scale: 1.015 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col rounded-2xl border border-white/[0.07] overflow-hidden transition-all duration-500 hover:border-white/[0.16] hover:shadow-[0_8px_40px_rgba(0,0,0,0.4)]"
    >
      <div className="relative w-full aspect-[4/3] overflow-hidden bg-white/[0.03]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={post.image_url!} alt="" className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        {post.message && (
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <blockquote className="text-white text-sm font-body leading-snug line-clamp-3 drop-shadow-lg">
              &ldquo;{post.message}&rdquo;
            </blockquote>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between gap-2 px-4 py-3 bg-white/[0.02]">
        <div>
          <p className="text-xs font-semibold text-white/55 font-body">{post.author_name}</p>
          {post.organization && <p className="text-[10px] text-white/28 font-body">{post.organization}</p>}
        </div>
        <div className="flex items-center gap-1.5">
          <ShareBtn post={post} />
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
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      whileHover={{ y: -5, scale: 1.015 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col rounded-2xl border border-help-500/15 bg-gradient-to-br from-help-500/[0.04] to-white/[0.01] overflow-hidden transition-all duration-500 hover:border-help-500/30 hover:shadow-[0_8px_32px_rgba(255,209,0,0.08)]"
    >
      {post.image_url && (
        <div className="h-20 overflow-hidden flex items-center justify-center px-4 pt-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.image_url} alt={post.organization ?? ''} className="max-h-full max-w-full object-contain opacity-75 group-hover:opacity-100 transition-opacity" />
        </div>
      )}
      <div className="flex flex-col flex-1 px-5 pb-4 pt-3 gap-3">
        {post.organization && <p className="text-[10px] font-semibold tracking-widest uppercase text-help-500/60 font-body">{post.organization}</p>}
        <blockquote className="text-white/78 text-sm font-body leading-relaxed flex-1">&ldquo;{post.message}&rdquo;</blockquote>
        <div className="flex items-center justify-between">
          <p className="text-xs text-white/40 font-body">{post.author_name}</p>
          <LikeButton count={post.likes_count} liked={liked} onLike={onLike} />
        </div>
      </div>
    </motion.article>
  );
}

function PostCard({ post, liked, onLike }: { post: Post; liked: boolean; onLike: () => void }) {
  if (post.category === 'partners') return <PartnerCard post={post} liked={liked} onLike={onLike} />;
  if (post.image_url) return <ImageQuoteCard post={post} liked={liked} onLike={onLike} />;
  return <TextQuoteCard post={post} liked={liked} onLike={onLike} />;
}

// ─── Featured card (full cinematic) ──────────────────────────
function FeaturedCard({ post, liked, onLike }: { post: Post; liked: boolean; onLike: () => void }) {
  // Pick first "important" word to highlight orange — last word of message
  const words = post.message.trim().split(/\s+/);
  const lastWord = words.pop() ?? '';
  const beforeLast = words.join(' ');

  return (
    <motion.article
      whileHover={{ y: -4, scale: 1.004 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="relative rounded-3xl overflow-hidden border border-help-500/25 shadow-[0_0_60px_rgba(255,209,0,0.07)] group"
    >
      {/* Background image or gradient */}
      {post.image_url ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.image_url} alt="" className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent" />
        </>
      ) : (
        <>
          <div className="absolute inset-0 bg-gradient-to-br from-[#0a0c14] via-[#0d1120] to-[#080a12]" />
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 20% 50%, rgba(255,209,0,0.06) 0%, transparent 60%)' }} />
        </>
      )}

      {/* Content */}
      <div className="relative z-10 p-8 sm:p-12 min-h-[320px] sm:min-h-[380px] flex flex-col justify-end">
        {/* Week label */}
        <div className="flex items-center gap-2 mb-5 sm:mb-6">
          <Sparkles className="w-3.5 h-3.5 text-help-400" />
          <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-help-400/80 font-body">Quote van de Week</span>
          <Star className="w-3 h-3 text-help-400/40 fill-help-400/25 ml-1" />
        </div>

        {/* Giant quote */}
        <blockquote className="font-heading font-bold text-3xl sm:text-4xl lg:text-5xl leading-[1.1] text-white mb-6 max-w-2xl">
          {beforeLast}{' '}
          <span className="text-help-400">{lastWord}</span>
        </blockquote>

        {/* Author + actions */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-sm font-semibold text-white/75 font-body">— {post.author_name}</p>
            {post.organization && <p className="text-xs text-white/35 font-body mt-0.5">{post.organization}</p>}
          </div>
          <LikeButton count={post.likes_count} liked={liked} onLike={onLike} size="md" />
        </div>
      </div>
    </motion.article>
  );
}

// ─── Live stats ───────────────────────────────────────────────
function StatsSection({ totalMessages, totalLikes, totalPartners }: {
  totalMessages: number; totalLikes: number; totalPartners: number;
}) {
  const stats = [
    { value: totalLikes, label: 'Hartjes gedeeld', icon: '❤️' },
    { value: totalMessages, label: 'Boodschappen', icon: '📝' },
    { value: totalPartners, label: 'Partners actief', icon: '🤝' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.35 }}
      className="mt-12 pt-8 border-t border-white/[0.06]"
    >
      <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
        {stats.map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 + i * 0.1 }}
            className="flex flex-col items-center px-6 py-4 rounded-2xl bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm min-w-[100px] hover:border-white/[0.1] transition-all"
          >
            <span className="text-lg mb-1">{s.icon}</span>
            <motion.p
              className="font-heading font-bold text-2xl sm:text-3xl text-white"
              key={s.value}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              {s.value.toLocaleString('nl-NL')}
            </motion.p>
            <p className="text-[11px] text-white/30 font-body tracking-wide mt-0.5 text-center">{s.label}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// ─── Scroll indicator ─────────────────────────────────────────
function ScrollIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1.2, duration: 0.8 }}
      className="flex flex-col items-center gap-2 mt-8 select-none"
    >
      <p className="text-[11px] text-white/25 font-body tracking-wide">Scroll verder voor meer inspiratie</p>
      <motion.div
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <ChevronDown className="w-4 h-4 text-white/20" />
      </motion.div>
    </motion.div>
  );
}

// ─── Verrass me modal ─────────────────────────────────────────
function VerrasModal({ post, liked, onLike, onClose, onNext }: {
  post: Post; liked: boolean; onLike: () => void; onClose: () => void; onNext: () => void;
}) {
  return (
    <>
      <motion.div
        className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="w-full max-w-lg bg-[#0b0e1a] border border-white/[0.09] rounded-3xl overflow-hidden shadow-[0_0_80px_rgba(255,209,0,0.08)]"
          initial={{ scale: 0.9, y: 24 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.93, y: 12 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          onClick={e => e.stopPropagation()}
        >
          {/* Inner nebula */}
          <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 30% 30%, rgba(255,209,0,0.04) 0%, transparent 60%)' }} />

          {post.image_url && (
            <div className="relative aspect-video overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.image_url} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e1a] via-transparent to-transparent" />
            </div>
          )}

          <div className="relative z-10 p-7 sm:p-9">
            <div className="flex items-center gap-2 mb-5">
              <Sparkles className="w-3.5 h-3.5 text-help-400" />
              <span className="text-[10px] font-semibold tracking-widest uppercase text-help-400/70 font-body">Jouw boodschap</span>
            </div>

            <blockquote className="font-body text-xl sm:text-2xl font-medium text-white/90 leading-relaxed mb-6">
              &ldquo;{post.message}&rdquo;
            </blockquote>

            <p className="text-sm font-semibold text-white/60 font-body mb-0.5">— {post.author_name}</p>
            {post.organization && <p className="text-xs text-white/30 font-body mb-6">{post.organization}</p>}

            <div className="flex items-center gap-3 mt-6 pt-5 border-t border-white/[0.06]">
              <LikeButton count={post.likes_count} liked={liked} onLike={onLike} size="md" />
              <button
                onClick={onNext}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/[0.09] text-white/50 hover:text-white/80 hover:border-white/20 font-body text-sm transition-all"
              >
                <Shuffle className="w-3.5 h-3.5" />
                Nog een
              </button>
              <button
                onClick={onClose}
                className="ml-auto w-8 h-8 flex items-center justify-center rounded-xl border border-white/[0.07] text-white/30 hover:text-white/70 transition-all"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </>
  );
}

// ─── Fullscreen swipe card ────────────────────────────────────
function FullscreenCard({ post, liked, onLike, total, index }: {
  post: Post; liked: boolean; onLike: () => void; total: number; index: number;
}) {
  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen snap-start px-6 py-20">
      <div className="w-full max-w-sm">
        <div className="flex justify-center gap-1 mb-8">
          {Array.from({ length: Math.min(total, 7) }).map((_, i) => (
            <div key={i} className={`h-1 rounded-full transition-all duration-300 ${i === index % 7 ? 'w-6 bg-help-400' : 'w-1.5 bg-white/15'}`} />
          ))}
        </div>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: false, margin: '-30%' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative rounded-3xl border border-white/[0.09] bg-white/[0.04] backdrop-blur-sm overflow-hidden shadow-[0_0_60px_rgba(0,0,0,0.5)]"
        >
          {post.image_url && (
            <div className="aspect-square overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.image_url} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
            </div>
          )}
          <div className={`p-7 ${post.image_url ? 'absolute bottom-0 left-0 right-0' : ''}`}>
            <blockquote className={`font-body leading-relaxed mb-5 ${post.image_url ? 'text-white text-xl font-semibold drop-shadow-lg' : 'text-white/90 text-2xl font-semibold'}`}>
              &ldquo;{post.message}&rdquo;
            </blockquote>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-white/65 font-body">{post.author_name}</p>
                {post.organization && <p className="text-xs text-white/30 font-body">{post.organization}</p>}
              </div>
              <LikeButton count={post.likes_count} liked={liked} onLike={onLike} size="md" />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────
export default function HelpWallPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [featured, setFeatured] = useState<Post | null>(null);
  const [allApproved, setAllApproved] = useState<Post[]>([]);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);
  const [activeCategory, setActiveCategory] = useState('alles');
  const [swipeMode, setSwipeMode] = useState(false);
  const [totalLikes, setTotalLikes] = useState(0);
  const [totalPartners, setTotalPartners] = useState(0);
  const [verrasPost, setVerrasPost] = useState<Post | null>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  const starsY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);

  // Load liked IDs from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('hw_liked');
    if (stored) {
      try { setLikedIds(new Set(JSON.parse(stored))); } catch { /* */ }
    }
  }, []);

  // Stats
  useEffect(() => {
    db.from('help_wall_posts').select('likes_count').eq('status', 'approved').then(({ data }) => {
      setTotalLikes((data ?? []).reduce((sum, r) => sum + (r.likes_count ?? 0), 0));
    });
    db.from('help_wall_posts').select('id', { count: 'exact', head: true })
      .eq('status', 'approved').eq('category', 'partners')
      .then(({ count }) => setTotalPartners(count ?? 0));
  }, []);

  // Featured post
  useEffect(() => {
    db.from('help_wall_posts')
      .select('id, author_name, organization, message, image_url, likes_count, is_featured, source_type, category, created_at')
      .eq('status', 'approved').eq('is_featured', true)
      .order('created_at', { ascending: false }).limit(1)
      .then(({ data }) => setFeatured((data?.[0] as Post) ?? null));
  }, []);

  // All approved posts (for Verrass me)
  useEffect(() => {
    db.from('help_wall_posts')
      .select('id, author_name, organization, message, image_url, likes_count, is_featured, source_type, category, created_at')
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
      .limit(100)
      .then(({ data }) => setAllApproved((data as Post[]) ?? []));
  }, []);

  const fetchPosts = useCallback(async (pageIndex: number, category: string) => {
    setLoading(true);
    const from = pageIndex * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;
    let query = db
      .from('help_wall_posts')
      .select('id, author_name, organization, message, image_url, likes_count, is_featured, source_type, category, created_at')
      .eq('status', 'approved').eq('is_featured', false)
      .order('created_at', { ascending: false }).range(from, to);
    if (category !== 'alles') query = query.eq('category', category);
    const { data } = await query;
    const rows = (data as Post[]) ?? [];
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

  async function handleLike(postId: string) {
    const vid = getVisitorId();
    const alreadyLiked = likedIds.has(postId);
    const next = new Set(likedIds);
    alreadyLiked ? next.delete(postId) : next.add(postId);
    setLikedIds(next);
    localStorage.setItem('hw_liked', JSON.stringify(Array.from(next)));

    const delta = alreadyLiked ? -1 : 1;
    const update = (p: Post) => p.id === postId ? { ...p, likes_count: Math.max(0, p.likes_count + delta) } : p;
    setPosts(prev => prev.map(update));
    setAllApproved(prev => prev.map(update));
    if (featured?.id === postId) setFeatured(f => f ? update(f) : f);
    if (verrasPost?.id === postId) setVerrasPost(v => v ? update(v) : v);
    setTotalLikes(t => Math.max(0, t + delta));

    if (alreadyLiked) {
      await db.from('help_wall_likes').delete().eq('post_id', postId).eq('visitor_id', vid);
      await db.rpc('decrement_help_wall_likes', { post_id: postId });
    } else {
      await db.from('help_wall_likes').insert({ post_id: postId, visitor_id: vid });
      await db.rpc('increment_help_wall_likes', { post_id: postId });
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

  // ─── Swipe mode ───────────────────────────────────────────
  if (swipeMode) {
    const swipePosts = featured ? [featured, ...posts] : posts;
    return (
      <div className="fixed inset-0 z-50 bg-[#040608] overflow-y-scroll snap-y snap-mandatory">
        <StarField />
        <NebulaGlow />
        <button
          onClick={() => setSwipeMode(false)}
          className="fixed top-4 right-4 z-50 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.07] border border-white/10 text-white/55 hover:text-white text-xs font-body backdrop-blur-sm transition-all"
        >
          <LayoutGrid className="w-3 h-3" /> Grid
        </button>
        {swipePosts.length === 0 ? (
          <div className="min-h-screen flex items-center justify-center text-white/30 font-body text-sm">Geen boodschappen.</div>
        ) : (
          swipePosts.map((post, i) => (
            <FullscreenCard key={post.id} post={post} liked={likedIds.has(post.id)}
              onLike={() => handleLike(post.id)} total={swipePosts.length} index={i} />
          ))
        )}
      </div>
    );
  }

  return (
    <AppLayout>
      {/* ── Space background (fixed behind everything) ── */}
      <div className="fixed inset-0 z-0 pointer-events-none bg-[#040608]">
        <motion.div className="absolute inset-0" style={{ y: starsY }}>
          <StarField />
        </motion.div>
        <NebulaGlow />
      </div>

      {/* ── Hero ── */}
      <section className="relative z-10 pt-28 pb-4 sm:pt-36 sm:pb-6 px-4 overflow-hidden">
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-help-500/25 bg-help-500/[0.07] mb-6"
          >
            <Heart className="w-3 h-3 text-help-400 fill-help-400" />
            <span className="text-[11px] font-semibold tracking-widest uppercase text-help-400 font-body">Help Wall</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.07 }}
            className="font-heading font-bold text-4xl sm:text-5xl lg:text-6xl text-white mb-4 leading-[1.1]"
          >
            Help Wall
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.13 }}
            className="text-lg sm:text-xl text-white/50 font-body leading-relaxed max-w-xl mx-auto mb-3"
          >
            Een muur vol hoop, kracht en positieve woorden.
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.19 }}
            className="text-sm text-white/28 font-body italic max-w-md mx-auto mb-8"
          >
            &ldquo;Misschien is één boodschap vandaag precies wat iemand nodig heeft.&rdquo;
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24 }}
            className="flex flex-wrap items-center justify-center gap-3"
          >
            <Link
              href="/HelpWall/share"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-help-600 hover:bg-help-500 text-white font-body font-medium text-sm transition-all duration-200 hover:shadow-[0_0_32px_rgba(255,209,0,0.25)] active:scale-95"
            >
              <Plus className="w-4 h-4" />
              Deel een boodschap
            </Link>
            <button
              onClick={() => setSwipeMode(true)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/[0.09] text-white/50 hover:text-white/80 hover:border-white/20 font-body text-sm transition-all active:scale-95"
            >
              <Smartphone className="w-4 h-4" />
              Swipe modus
            </button>
          </motion.div>

          {/* Stats */}
          <StatsSection totalMessages={totalMessages} totalLikes={totalLikes} totalPartners={totalPartners} />

          {/* Scroll indicator */}
          <ScrollIndicator />
        </div>
      </section>

      {/* ── Content ── */}
      <section className="relative z-10 pb-28 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">

          {/* Featured */}
          <AnimatePresence>
            {featured && (
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65 }}
                className="mb-12"
              >
                <FeaturedCard
                  post={featured}
                  liked={likedIds.has(featured.id)}
                  onLike={() => handleLike(featured.id)}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Verrass me */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-10 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 flex flex-col sm:flex-row items-center gap-4 sm:gap-6"
          >
            <div className="text-3xl select-none">✨</div>
            <div className="flex-1 text-center sm:text-left">
              <h3 className="font-heading font-semibold text-white/85 text-base mb-0.5">Verrass me</h3>
              <p className="text-sm text-white/35 font-body">Ontvang een willekeurige bemoedigende boodschap.</p>
            </div>
            <button
              onClick={openVerras}
              disabled={allApproved.length === 0}
              className="flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.09] hover:border-white/20 text-white/65 hover:text-white font-body text-sm font-medium transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <Shuffle className="w-4 h-4" />
              Verrass me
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
                    ? 'bg-help-600 border-help-500 text-white shadow-[0_0_18px_rgba(255,209,0,0.22)]'
                    : 'border-white/[0.08] bg-white/[0.03] text-white/45 hover:text-white/75 hover:border-white/18 hover:bg-white/[0.05]'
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
                <div key={i} className="h-64 rounded-2xl bg-white/[0.03] animate-pulse" />
              ))}
            </div>
          ) : posts.length === 0 && !featured ? (
            <div className="text-center py-20">
              <Heart className="w-10 h-10 text-white/10 mx-auto mb-4" />
              <p className="text-white/28 font-body mb-2">
                {activeCategory !== 'alles' ? 'Geen boodschappen in deze categorie.' : 'Er zijn nog geen boodschappen. Wees de eerste!'}
              </p>
              {activeCategory !== 'alles' ? (
                <button onClick={() => setActiveCategory('alles')} className="text-help-400 text-sm font-body hover:underline mt-1">Bekijk alles</button>
              ) : (
                <Link href="/HelpWall/share" className="inline-flex items-center gap-2 mt-3 px-4 py-2 rounded-xl bg-help-600 hover:bg-help-500 text-white font-body text-sm transition-colors">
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
              <div ref={loaderRef} className="flex justify-center py-10">
                {loading && <div className="w-5 h-5 rounded-full border-2 border-white/15 border-t-help-500 animate-spin" />}
                {!hasMore && posts.length > 0 && (
                  <div className="text-center">
                    <p className="text-white/18 text-sm font-body mb-3">Dat is alles!</p>
                    <Link href="/HelpWall/share" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-white/[0.08] text-white/35 hover:text-white/65 font-body text-xs transition-all">
                      <Plus className="w-3.5 h-3.5" /> Voeg jouw boodschap toe
                    </Link>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Verrass me modal */}
      <AnimatePresence>
        {verrasPost && (
          <VerrasModal
            post={verrasPost}
            liked={likedIds.has(verrasPost.id)}
            onLike={() => handleLike(verrasPost.id)}
            onClose={() => setVerrasPost(null)}
            onNext={nextVerras}
          />
        )}
      </AnimatePresence>
    </AppLayout>
  );
}
