'use client';

import { motion, useMotionValue, useSpring } from 'framer-motion';
import { HelpWallLikeButton } from './HelpWallLikeButton';
import { HelpWallShareButton } from './HelpWallShareButton';
import type { HelpWallPost } from '@/lib/types';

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
function TextQuoteCard({ post, liked, onLike }: { post: HelpWallPost; liked: boolean; onLike: () => void }) {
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
              <HelpWallShareButton post={post} />
              <HelpWallLikeButton count={post.likes_count} liked={liked} onLike={onLike} />
            </div>
          </div>
        </div>
      </motion.article>
    </TiltCard>
  );
}

// ─── Image quote card ─────────────────────────────────────────
function ImageQuoteCard({ post, liked, onLike }: { post: HelpWallPost; liked: boolean; onLike: () => void }) {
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
            <HelpWallShareButton post={post} />
            <HelpWallLikeButton count={post.likes_count} liked={liked} onLike={onLike} />
          </div>
        </div>
      </motion.article>
    </TiltCard>
  );
}

// ─── Partner card ─────────────────────────────────────────────
function PartnerCard({ post, liked, onLike }: { post: HelpWallPost; liked: boolean; onLike: () => void }) {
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
            <HelpWallLikeButton count={post.likes_count} liked={liked} onLike={onLike} />
          </div>
        </div>
      </motion.article>
    </TiltCard>
  );
}

// ─── Dispatcher ───────────────────────────────────────────────
export function HelpWallCard({ post, liked, onLike }: { post: HelpWallPost; liked: boolean; onLike: () => void }) {
  if (post.category === 'partners') return <PartnerCard post={post} liked={liked} onLike={onLike} />;
  if (post.image_url) return <ImageQuoteCard post={post} liked={liked} onLike={onLike} />;
  return <TextQuoteCard post={post} liked={liked} onLike={onLike} />;
}
