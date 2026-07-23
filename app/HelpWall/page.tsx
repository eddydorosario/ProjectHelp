'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useScroll, useTransform, useMotionValue, useSpring } from 'framer-motion';
import {
  Heart, Share2, Plus, Star, Sparkles, LayoutGrid, Smartphone,
  ChevronDown, X, Shuffle,
} from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { createClient } from '@supabase/supabase-js';
import { usePublicLocale } from '@/hooks/usePublicLocale';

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

// ─────────────────────────────────────────────────────────────
// CINEMATIC BACKGROUND
// Three depth layers: distant → mid → foreground
// ─────────────────────────────────────────────────────────────

function CinematicBackground({ starsY }: { starsY: import('framer-motion').MotionValue<string> }) {
  // Layer 1 – tiny distant stars (slow parallax)
  const layer1 = useMemo(() => Array.from({ length: 160 }, (_, i) => ({
    id: i, x: Math.random() * 100, y: Math.random() * 100,
    size: 0.8 + Math.random() * 0.6,
    dur: 4 + Math.random() * 6,
    delay: Math.random() * 8,
  })), []);

  // Layer 2 – medium stars with subtle drift
  const layer2 = useMemo(() => Array.from({ length: 60 }, (_, i) => ({
    id: i, x: Math.random() * 100, y: Math.random() * 100,
    size: 1.2 + Math.random() * 1.0,
    dur: 6 + Math.random() * 8,
    delay: Math.random() * 10,
    dx: (Math.random() - 0.5) * 18,
    dy: (Math.random() - 0.5) * 10,
    driftDur: 25 + Math.random() * 30,
  })), []);

  // Layer 3 – blurred foreground glows
  const layer3 = useMemo(() => Array.from({ length: 12 }, (_, i) => ({
    id: i, x: 10 + Math.random() * 80, y: 10 + Math.random() * 80,
    size: 2 + Math.random() * 3,
    dur: 8 + Math.random() * 10,
    delay: Math.random() * 12,
  })), []);

  return (
    <motion.div className="fixed inset-0 z-0 overflow-hidden bg-[#030508]" style={{ y: starsY }}>

      {/* Nebula: amber top-center (main hero glow) */}
      <motion.div
        className="absolute -top-48 left-1/2 -translate-x-1/2 w-[1100px] h-[700px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, rgba(255,209,0,0.048) 0%, rgba(234,108,10,0.022) 38%, transparent 68%)' }}
        animate={{ scale: [1, 1.07, 1], opacity: [0.65, 1, 0.65] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Nebula: deep blue bottom-right */}
      <motion.div
        className="absolute -bottom-32 -right-48 w-[900px] h-[700px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, rgba(30,64,175,0.05) 0%, rgba(59,130,246,0.025) 40%, transparent 68%)' }}
        animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0.85, 0.5] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut', delay: 6 }}
      />

      {/* Nebula: subtle purple mid-right */}
      <motion.div
        className="absolute top-1/3 -right-24 w-[600px] h-[500px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, rgba(88,28,135,0.035) 0%, transparent 60%)' }}
        animate={{ scale: [1, 1.12, 1], opacity: [0.3, 0.65, 0.3] }}
        transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut', delay: 14 }}
      />

      {/* Nebula: warm ember bottom-left */}
      <motion.div
        className="absolute -bottom-16 -left-32 w-[700px] h-[500px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, rgba(249,115,22,0.03) 0%, transparent 62%)' }}
        animate={{ scale: [1, 1.14, 1], opacity: [0.4, 0.75, 0.4] }}
        transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut', delay: 10 }}
      />

      {/* Layer 1 – distant tiny stars */}
      {layer1.map(s => (
        <motion.div
          key={`l1-${s.id}`}
          className="absolute rounded-full bg-white"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size }}
          animate={{ opacity: [0.08, 0.45, 0.08] }}
          transition={{ duration: s.dur, repeat: Infinity, delay: s.delay, ease: 'easeInOut' }}
        />
      ))}

      {/* Layer 2 – medium drifting stars */}
      {layer2.map(s => (
        <motion.div
          key={`l2-${s.id}`}
          className="absolute rounded-full bg-white"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size }}
          animate={{
            opacity: [0.12, 0.7, 0.12],
            x: [0, s.dx, 0],
            y: [0, s.dy, 0],
          }}
          transition={{
            opacity: { duration: s.dur, repeat: Infinity, delay: s.delay, ease: 'easeInOut' },
            x: { duration: s.driftDur, repeat: Infinity, delay: s.delay, ease: 'easeInOut' },
            y: { duration: s.driftDur * 0.75, repeat: Infinity, delay: s.delay * 0.5, ease: 'easeInOut' },
          }}
        />
      ))}

      {/* Layer 3 – foreground blurred glow orbs */}
      {layer3.map(s => (
        <motion.div
          key={`l3-${s.id}`}
          className="absolute rounded-full pointer-events-none"
          style={{
            left: `${s.x}%`, top: `${s.y}%`,
            width: s.size * 3, height: s.size * 3,
            background: 'radial-gradient(circle, rgba(255,255,255,0.12) 0%, transparent 70%)',
            filter: 'blur(3px)',
          }}
          animate={{ opacity: [0.06, 0.22, 0.06], scale: [1, 1.5, 1] }}
          transition={{ duration: s.dur, repeat: Infinity, delay: s.delay, ease: 'easeInOut' }}
        />
      ))}

      {/* Dust particles (tiny horizontal-drifting specs) */}
      {useMemo(() => Array.from({ length: 30 }, (_, i) => ({
        id: i, x: Math.random() * 100, y: 15 + Math.random() * 70,
        dur: 40 + Math.random() * 40, delay: Math.random() * 30,
      })), []).map(p => (
        <motion.div
          key={`dp-${p.id}`}
          className="absolute rounded-full bg-white/20"
          style={{ top: `${p.y}%`, width: 1, height: 1 }}
          animate={{ x: [`${p.x}vw`, `${(p.x + 8) % 100}vw`], opacity: [0, 0.18, 0] }}
          transition={{ duration: p.dur, repeat: Infinity, delay: p.delay, ease: 'linear' }}
        />
      ))}
    </motion.div>
  );
}

// ─── Hero aurora beam ─────────────────────────────────────────
function HeroAurora() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Central light beam behind title */}
      <motion.div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[2px] h-[320px]"
        style={{ background: 'linear-gradient(to bottom, rgba(255,209,0,0) 0%, rgba(255,209,0,0.18) 40%, rgba(255,209,0,0.06) 80%, transparent 100%)' }}
        animate={{ opacity: [0.4, 0.85, 0.4], scaleX: [1, 2.5, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Wide radial halo behind the title */}
      <motion.div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] rounded-full"
        style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(255,209,0,0.07) 0%, transparent 60%)' }}
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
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
            ? 'bg-rose-500/15 border-rose-500/35 text-rose-400 shadow-[0_0_14px_rgba(244,63,94,0.18)]'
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

// ─── Cinematic text break helper ─────────────────────────────
// Splits message into 3-5 word lines for dramatic multiline presentation
function CinematicQuote({ message, highlight, className }: {
  message: string; highlight?: string; className?: string;
}) {
  const words = message.trim().split(/\s+/);
  // Target ~3-4 words per line, max 3 lines
  const wordsPerLine = Math.ceil(words.length / Math.min(3, Math.max(1, Math.ceil(words.length / 4))));
  const lines: string[][] = [];
  for (let i = 0; i < words.length; i += wordsPerLine) {
    lines.push(words.slice(i, i + wordsPerLine));
  }

  const hlLower = highlight?.toLowerCase().trim();

  return (
    <div className={className}>
      {lines.map((line, li) => (
        <div key={li}>
          {line.map((word, wi) => {
            const isHL = hlLower && word.toLowerCase().replace(/[^a-z]/g, '') === hlLower.replace(/[^a-z]/g, '');
            return (
              <span key={wi}>
                {isHL ? (
                  <span
                    className="text-help-400"
                    style={{ textShadow: '0 0 28px rgba(255,209,0,0.45), 0 0 8px rgba(255,209,0,0.3)' }}
                  >
                    {word}
                  </span>
                ) : <span>{word}</span>}
                {wi < line.length - 1 && ' '}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

// ─── Card hover tilt ──────────────────────────────────────────
function TiltCard({ children, className }: { children: React.ReactNode; className?: string }) {
  const rotX = useMotionValue(0);
  const rotY = useMotionValue(0);
  const springX = useSpring(rotX, { stiffness: 200, damping: 22 });
  const springY = useSpring(rotY, { stiffness: 200, damping: 22 });

  function onMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = (e.clientX - rect.left) / rect.width - 0.5;
    const my = (e.clientY - rect.top)  / rect.height - 0.5;
    rotX.set(-my * 6);
    rotY.set(mx * 6);
  }
  function onMouseLeave() { rotX.set(0); rotY.set(0); }

  return (
    <motion.div
      className={className}
      style={{ rotateX: springX, rotateY: springY, transformPerspective: 800 }}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
    >
      {children}
    </motion.div>
  );
}

// ─── Category glow map ────────────────────────────────────────
const CAT_HOVER: Record<string, string> = {
  hoop:       'hover:shadow-[0_12px_48px_rgba(34,197,94,0.1)] hover:border-green-500/18',
  motivatie:  'hover:shadow-[0_12px_48px_rgba(251,146,60,0.12)] hover:border-orange-500/18',
  rust:       'hover:shadow-[0_12px_48px_rgba(96,165,250,0.09)] hover:border-blue-400/15',
  doorzetten: 'hover:shadow-[0_12px_48px_rgba(255,209,0,0.1)] hover:border-help-500/20',
  partners:   'hover:shadow-[0_12px_48px_rgba(168,85,247,0.09)] hover:border-purple-400/15',
};

// ─── Text quote card ──────────────────────────────────────────
function TextQuoteCard({ post, liked, onLike }: { post: Post; liked: boolean; onLike: () => void }) {
  return (
    <TiltCard className="h-full">
      <motion.article
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        whileHover={{ y: -6 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className={`group relative flex flex-col rounded-2xl border border-white/[0.07] bg-gradient-to-br from-white/[0.03] to-white/[0.01] overflow-hidden transition-all duration-500 h-full ${CAT_HOVER[post.category] ?? 'hover:border-white/[0.14]'}`}
      >
        {/* Inner glow pulse every ~6s */}
        <motion.div
          className="absolute inset-0 pointer-events-none rounded-2xl"
          style={{ background: 'radial-gradient(ellipse at 30% 20%, rgba(255,209,0,0.04) 0%, transparent 55%)' }}
          animate={{ opacity: [0.4, 0.85, 0.4] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: Math.random() * 4 }}
        />

        {/* Decorative quotemark */}
        <div className="absolute top-3 right-4 text-[60px] leading-none text-white/[0.025] font-heading select-none pointer-events-none">&ldquo;</div>

        <div className="flex flex-col flex-1 p-5 gap-4 relative z-10">
          <blockquote className="text-white/82 text-base font-body leading-relaxed flex-1">
            &ldquo;{post.message}&rdquo;
          </blockquote>
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-white/55 font-body">{post.author_name}</p>
              {post.organization && <p className="text-[10px] text-white/28 font-body">{post.organization}</p>}
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <ShareBtn post={post} />
              <LikeButton count={post.likes_count} liked={liked} onLike={onLike} />
            </div>
          </div>
        </div>
      </motion.article>
    </TiltCard>
  );
}

// ─── Image quote card ─────────────────────────────────────────
function ImageQuoteCard({ post, liked, onLike }: { post: Post; liked: boolean; onLike: () => void }) {
  return (
    <TiltCard className="h-full">
      <motion.article
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        whileHover={{ y: -6 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="group relative flex flex-col rounded-2xl border border-white/[0.07] overflow-hidden transition-all duration-500 h-full hover:border-white/[0.2] hover:shadow-[0_12px_50px_rgba(0,0,0,0.5)]"
      >
        <div className="relative w-full aspect-[4/3] overflow-hidden bg-white/[0.03]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.image_url!} alt="" className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-800" />
          {/* Stronger cinematic overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/28 to-transparent" />
          {/* Side light leak */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-transparent" />
          {post.message && (
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <blockquote className="text-white text-sm font-body leading-snug line-clamp-3 drop-shadow-lg">
                &ldquo;{post.message}&rdquo;
              </blockquote>
            </div>
          )}
        </div>
        <div className="flex items-center justify-between gap-2 px-4 py-3 bg-white/[0.025] border-t border-white/[0.05]">
          <div>
            <p className="text-xs font-semibold text-white/52 font-body">{post.author_name}</p>
            {post.organization && <p className="text-[10px] text-white/26 font-body">{post.organization}</p>}
          </div>
          <div className="flex items-center gap-1.5">
            <ShareBtn post={post} />
            <LikeButton count={post.likes_count} liked={liked} onLike={onLike} />
          </div>
        </div>
      </motion.article>
    </TiltCard>
  );
}

// ─── Partner card ─────────────────────────────────────────────
function PartnerCard({ post, liked, onLike }: { post: Post; liked: boolean; onLike: () => void }) {
  return (
    <TiltCard className="h-full">
      <motion.article
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        whileHover={{ y: -6 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="group relative flex flex-col rounded-2xl border border-help-500/15 bg-gradient-to-br from-help-500/[0.04] to-white/[0.01] overflow-hidden transition-all duration-500 h-full hover:border-help-500/32 hover:shadow-[0_12px_40px_rgba(255,209,0,0.1)]"
      >
        <motion.div
          className="absolute inset-0 pointer-events-none rounded-2xl"
          style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(255,209,0,0.05) 0%, transparent 60%)' }}
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        />
        {post.image_url && (
          <div className="h-20 overflow-hidden flex items-center justify-center px-4 pt-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={post.image_url} alt={post.organization ?? ''} className="max-h-full max-w-full object-contain opacity-70 group-hover:opacity-100 transition-opacity duration-500" />
          </div>
        )}
        <div className="flex flex-col flex-1 px-5 pb-4 pt-3 gap-3 relative z-10">
          {post.organization && <p className="text-[10px] font-semibold tracking-widest uppercase text-help-500/55 font-body">{post.organization}</p>}
          <blockquote className="text-white/75 text-sm font-body leading-relaxed flex-1">&ldquo;{post.message}&rdquo;</blockquote>
          <div className="flex items-center justify-between">
            <p className="text-xs text-white/38 font-body">{post.author_name}</p>
            <LikeButton count={post.likes_count} liked={liked} onLike={onLike} />
          </div>
        </div>
      </motion.article>
    </TiltCard>
  );
}

function PostCard({ post, liked, onLike }: { post: Post; liked: boolean; onLike: () => void }) {
  if (post.category === 'partners') return <PartnerCard post={post} liked={liked} onLike={onLike} />;
  if (post.image_url) return <ImageQuoteCard post={post} liked={liked} onLike={onLike} />;
  return <TextQuoteCard post={post} liked={liked} onLike={onLike} />;
}

// ─── Featured card — cinematic epic redesign ──────────────────
function FeaturedCard({ post, liked, onLike, weekLabel }: { post: Post; liked: boolean; onLike: () => void; weekLabel: string }) {
  const words = post.message.trim().split(/\s+/);
  const lastWord = words.pop() ?? '';
  const beforeLast = words.join(' ');

  return (
    <motion.article
      initial={{ opacity: 0, y: 32, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -5 }}
      className="relative rounded-3xl overflow-hidden group"
      style={{
        boxShadow: '0 0 0 1px rgba(255,209,0,0.18), 0 32px 80px rgba(0,0,0,0.65), 0 0 60px rgba(255,209,0,0.06)',
      }}
    >
      {/* Background */}
      {post.image_url ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.image_url} alt="" className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-1000" />
          {/* Deep cinematic gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-black/15" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/20 to-transparent" />
          {/* Fog layer */}
          <div className="absolute bottom-0 left-0 right-0 h-1/2 pointer-events-none"
            style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.4) 0%, transparent 100%)' }} />
        </>
      ) : (
        <>
          <div className="absolute inset-0 bg-gradient-to-br from-[#070910] via-[#0d1122] to-[#06080f]" />
          {/* Distant light source at top-right */}
          <motion.div
            className="absolute top-0 right-0 w-[500px] h-[350px] pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at 100% 0%, rgba(255,209,0,0.09) 0%, rgba(255,209,0,0.03) 35%, transparent 65%)' }}
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 18% 55%, rgba(255,209,0,0.055) 0%, transparent 55%)' }} />
          {/* Subtle light rays */}
          <div className="absolute top-0 left-1/3 w-px h-full pointer-events-none"
            style={{ background: 'linear-gradient(to bottom, rgba(255,209,0,0.05) 0%, transparent 50%)' }} />
        </>
      )}

      {/* Glow pulse ring */}
      <motion.div
        className="absolute inset-0 rounded-3xl pointer-events-none"
        style={{ boxShadow: 'inset 0 0 80px rgba(255,209,0,0.04)' }}
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Content */}
      <div className="relative z-10 p-8 sm:p-12 lg:p-14 min-h-[340px] sm:min-h-[420px] flex flex-col justify-end">
        {/* Week label */}
        <div className="flex items-center gap-2 mb-6 sm:mb-8">
          <motion.div
            animate={{ rotate: [0, 15, 0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          >
            <Sparkles className="w-3.5 h-3.5 text-help-400" />
          </motion.div>
          <span className="text-[10px] font-semibold tracking-[0.25em] uppercase text-help-400/85 font-body">{weekLabel}</span>
          <Star className="w-3 h-3 text-help-400/40 fill-help-400/25 ml-1" />
        </div>

        {/* Giant cinematic quote — multiline break */}
        <blockquote className="font-heading font-bold text-3xl sm:text-4xl lg:text-[3.2rem] leading-[1.08] text-white mb-8 max-w-2xl">
          {beforeLast && (
            <span className="block">{beforeLast}{' '}</span>
          )}
          <span
            className="text-help-400"
            style={{ textShadow: '0 0 40px rgba(255,209,0,0.5), 0 0 12px rgba(255,209,0,0.35)' }}
          >
            {lastWord}
          </span>
        </blockquote>

        {/* Author + actions */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-sm font-semibold text-white/72 font-body">— {post.author_name}</p>
            {post.organization && <p className="text-xs text-white/32 font-body mt-0.5">{post.organization}</p>}
          </div>
          <LikeButton count={post.likes_count} liked={liked} onLike={onLike} size="md" />
        </div>
      </div>

      {/* Floating card shadow underneath */}
      <div
        className="absolute -bottom-4 left-8 right-8 h-8 rounded-full pointer-events-none"
        style={{ background: 'rgba(255,209,0,0.06)', filter: 'blur(18px)' }}
      />
    </motion.article>
  );
}

// ─── Live stats ───────────────────────────────────────────────
function StatsSection({ totalMessages, totalLikes, totalPartners, labels }: {
  totalMessages: number; totalLikes: number; totalPartners: number;
  labels: { likes: string; messages: string; partners: string };
}) {
  const stats = [
    { value: totalLikes, label: labels.likes, icon: '❤️' },
    { value: totalMessages, label: labels.messages, icon: '📝' },
    { value: totalPartners, label: labels.partners, icon: '🤝' },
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
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 + i * 0.1 }}
            whileHover={{ y: -3, scale: 1.03 }}
            className="flex flex-col items-center px-6 py-4 rounded-2xl bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm min-w-[100px] hover:border-white/[0.12] hover:bg-white/[0.05] transition-all duration-300 cursor-default"
            style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.25)' }}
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
            <p className="text-[11px] text-white/28 font-body tracking-wide mt-0.5 text-center">{s.label}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// ─── Scroll indicator ─────────────────────────────────────────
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

// ─── Verrass me modal ─────────────────────────────────────────
function VerrasModal({ post, liked, onLike, onClose, onNext, msgLabel, nextLabel }: {
  post: Post; liked: boolean; onLike: () => void; onClose: () => void; onNext: () => void;
  msgLabel: string; nextLabel: string;
}) {
  return (
    <>
      <motion.div
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="w-full max-w-lg rounded-3xl overflow-hidden"
          initial={{ scale: 0.88, y: 28 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.92, y: 14 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          onClick={e => e.stopPropagation()}
          style={{
            background: 'linear-gradient(135deg, #0a0d18 0%, #0e1225 100%)',
            boxShadow: '0 0 0 1px rgba(255,255,255,0.07), 0 40px 100px rgba(0,0,0,0.7), 0 0 60px rgba(255,209,0,0.07)',
          }}
        >
          {/* Inner nebula */}
          <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 30% 25%, rgba(255,209,0,0.05) 0%, transparent 55%)' }} />

          {post.image_url && (
            <div className="relative aspect-video overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.image_url} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a0d18] via-transparent to-transparent" />
            </div>
          )}

          <div className="relative z-10 p-7 sm:p-9">
            <div className="flex items-center gap-2 mb-5">
              <Sparkles className="w-3.5 h-3.5 text-help-400" />
              <span className="text-[10px] font-semibold tracking-widest uppercase text-help-400/70 font-body">{msgLabel}</span>
            </div>

            <blockquote className="font-body text-xl sm:text-2xl font-medium text-white/88 leading-relaxed mb-6">
              &ldquo;{post.message}&rdquo;
            </blockquote>

            <p className="text-sm font-semibold text-white/58 font-body mb-0.5">— {post.author_name}</p>
            {post.organization && <p className="text-xs text-white/28 font-body mb-6">{post.organization}</p>}

            <div className="flex items-center gap-3 mt-6 pt-5 border-t border-white/[0.06]">
              <LikeButton count={post.likes_count} liked={liked} onLike={onLike} size="md" />
              <button
                onClick={onNext}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/[0.09] text-white/48 hover:text-white/78 hover:border-white/20 font-body text-sm transition-all"
              >
                <Shuffle className="w-3.5 h-3.5" />
                {nextLabel}
              </button>
              <button
                onClick={onClose}
                className="ml-auto w-8 h-8 flex items-center justify-center rounded-xl border border-white/[0.07] text-white/28 hover:text-white/68 transition-all"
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
          className="relative rounded-3xl border border-white/[0.09] bg-white/[0.04] backdrop-blur-sm overflow-hidden"
          style={{ boxShadow: '0 0 60px rgba(0,0,0,0.55), 0 0 30px rgba(255,209,0,0.04)' }}
        >
          {post.image_url && (
            <div className="aspect-square overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.image_url} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
            </div>
          )}
          <div className={`p-7 ${post.image_url ? 'absolute bottom-0 left-0 right-0' : ''}`}>
            <blockquote className={`font-body leading-relaxed mb-5 ${post.image_url ? 'text-white text-xl font-semibold drop-shadow-lg' : 'text-white/88 text-2xl font-semibold'}`}>
              &ldquo;{post.message}&rdquo;
            </blockquote>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-white/62 font-body">{post.author_name}</p>
                {post.organization && <p className="text-xs text-white/28 font-body">{post.organization}</p>}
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
  const starsY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const { t } = usePublicLocale();

  const CATEGORIES = [
    { key: 'alles',      label: t('helpwall.categories.all'),       icon: '✦' },
    { key: 'hoop',       label: t('helpwall.categories.hope'),      icon: '❤️' },
    { key: 'motivatie',  label: t('helpwall.categories.motivation'), icon: '🔥' },
    { key: 'rust',       label: t('helpwall.categories.rest'),       icon: '🌿' },
    { key: 'doorzetten', label: t('helpwall.categories.persevere'),  icon: '💪' },
    { key: 'partners',   label: t('helpwall.categories.partners'),   icon: '🤝' },
  ];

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
      <div className="fixed inset-0 z-50 bg-[#030508] overflow-y-scroll snap-y snap-mandatory">
        <CinematicBackground starsY={starsY} />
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
            <FullscreenCard key={post.id} post={post} liked={likedIds.has(post.id)}
              onLike={() => handleLike(post.id)} total={swipePosts.length} index={i} />
          ))
        )}
      </div>
    );
  }

  return (
    <AppLayout>
      {/* ── Cinematic three-layer background ── */}
      <CinematicBackground starsY={starsY} />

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
            {t('helpwall.hero.heading')}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.13 }}
            className="text-lg sm:text-xl text-white/48 font-body leading-relaxed max-w-xl mx-auto mb-3"
          >
            {t('helpwall.hero.tagline')}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.19 }}
            className="text-sm text-white/26 font-body italic max-w-md mx-auto mb-8"
          >
            &ldquo;{t('helpwall.hero.quote')}&rdquo;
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

          <StatsSection totalMessages={totalMessages} totalLikes={totalLikes} totalPartners={totalPartners} labels={{ likes: t('helpwall.stats.label1'), messages: t('helpwall.stats.label2'), partners: t('helpwall.stats.label3') }} />

          {/* Scroll indicator */}
          <ScrollIndicator label={t('helpwall.scroll')} />
        </div>
      </section>

      {/* ── Content ── */}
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
                <FeaturedCard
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
                  <PostCard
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

      {/* Verrass me modal */}
      <AnimatePresence>
        {verrasPost && (
          <VerrasModal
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
    </AppLayout>
  );
}
