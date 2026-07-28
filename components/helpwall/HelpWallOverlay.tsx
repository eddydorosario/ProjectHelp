'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, X, MapPin, Globe } from 'lucide-react';
import type { HelpWallPost } from '@/lib/types';

export function HelpWallOverlay({
  post,
  liked,
  saved,
  labels,
  onClose,
  onLike,
  onToggleSave,
  onShare,
  shareCopied,
}: {
  post: HelpWallPost | null;
  liked: boolean;
  saved: boolean;
  labels: {
    gaveHope: string;
    save: string;
    unsave: string;
    share: string;
    close: string;
    hopeConfirm: string;
    originalLanguage: string;
    shareCopied: string;
  };
  onClose: () => void;
  onLike: () => void;
  onToggleSave?: () => void;
  onShare?: () => void;
  shareCopied: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  // Escape to close
  useEffect(() => {
    if (!post) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [post, onClose]);

  // Focus trap
  useEffect(() => {
    if (!post) return;
    closeBtnRef.current?.focus();
    const handler = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !containerRef.current) return;
      const focusable = containerRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [post]);

  // Lock body scroll while open
  useEffect(() => {
    if (!post) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [post]);

  // Swipe down to close on mobile
  const touchStartY = useRef(0);
  function onTouchStart(e: React.TouchEvent) { touchStartY.current = e.touches[0].clientY; }
  function onTouchEnd(e: React.TouchEvent) {
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    if (dy > 80) onClose();
  }

  return (
    <AnimatePresence>
      {post && (
        <>
          {/* Backdrop: dim + blur, not fully black */}
          <motion.div
            className="fixed inset-0 z-50"
            style={{ background: 'rgba(6,8,14,0.82)', backdropFilter: 'blur(6px)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            onClick={onClose}
          />
          {/* Vignette around card */}
          <motion.div
            className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <div
              className="w-[680px] h-[680px] rounded-full"
              style={{ background: 'radial-gradient(circle, transparent 38%, rgba(0,0,0,0.35) 100%)' }}
            />
          </motion.div>
          {/* Card container */}
          <motion.div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            <motion.div
              layoutId={`hw-card-${post.id}`}
              ref={containerRef}
              className="relative w-full sm:max-w-[640px] lg:max-w-[760px] max-h-[94vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl"
              initial={false}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 20 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              onClick={e => e.stopPropagation()}
              style={{
                background: 'linear-gradient(160deg, #0d1018 0%, #0a0c14 100%)',
                border: '1px solid rgba(255,255,255,0.08)',
                boxShadow: '0 0 0 1px rgba(255,255,255,0.04), 0 40px 120px rgba(0,0,0,0.75), 0 0 80px rgba(255,180,40,0.06)',
              }}
            >
              {/* Inner highlight */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px" style={{ background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.08), transparent)' }} />
              {/* Warm glow */}
              <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 30% 20%, rgba(255,180,40,0.04) 0%, transparent 55%)' }} />

              {/* Mobile swipe handle */}
              <div className="sm:hidden flex justify-center pt-3 pb-1">
                <div className="w-10 h-1 rounded-full bg-white/15" />
              </div>

              {post.image_url && (
                <div className="relative aspect-video overflow-hidden sm:rounded-t-3xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={post.image_url} alt="" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0d1018] via-transparent to-transparent" />
                </div>
              )}

              <div className="relative z-10 p-6 sm:p-8 lg:p-10">
                {/* Quote — primary focus */}
                <blockquote className="font-body text-lg sm:text-xl lg:text-2xl font-medium text-white/90 leading-[1.65] mb-6">
                  &ldquo;{post.message}&rdquo;
                </blockquote>

                {/* Author — secondary, ~30-40% smaller */}
                <p className="text-xs sm:text-sm font-semibold text-white/55 font-body mb-0.5">— {post.author_name}</p>
                {post.organization && <p className="text-[11px] sm:text-xs text-white/30 font-body mb-3">{post.organization}</p>}

                {/* Metadata only when available */}
                {(post.city || post.country_code || post.original_language) && (
                  <div className="flex flex-wrap items-center gap-4 mt-4 text-[10px] text-white/30 font-body">
                    {(post.city || post.country_code) && (
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        <span>{[post.city, post.country_code].filter(Boolean).join(', ')}</span>
                      </div>
                    )}
                    {post.original_language && (
                      <div className="flex items-center gap-1">
                        <Globe className="w-3 h-3" />
                        <span>{labels.originalLanguage}: {post.original_language}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Elegant separation line */}
                <div className="mt-6 pt-5 border-t border-white/[0.06]" />

                {/* Actions: heart + close */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={onLike}
                    aria-label={labels.gaveHope}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border font-body font-medium text-sm transition-all duration-200 ${
                      liked
                        ? 'bg-rose-500/18 border-rose-500/40 text-rose-300 shadow-[0_0_16px_rgba(244,63,94,0.22)]'
                        : 'border-white/[0.12] text-white/55 hover:border-rose-500/35 hover:text-rose-300 hover:bg-rose-500/[0.08]'
                    }`}
                  >
                    <motion.span animate={liked ? { scale: [1, 1.4, 1] } : { scale: 1 }} transition={{ duration: 0.35, ease: 'backOut' }}>
                      <Heart className={`w-4 h-4 ${liked ? 'fill-rose-400 text-rose-400' : ''}`} />
                    </motion.span>
                    {labels.gaveHope}
                  </button>

                  {onToggleSave && (
                    <button
                      onClick={onToggleSave}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border font-body font-medium text-sm transition-all duration-200 ${
                        saved
                          ? 'bg-help-500/15 border-help-500/35 text-help-400 shadow-[0_0_14px_rgba(255,209,0,0.18)]'
                          : 'border-white/[0.12] text-white/45 hover:border-help-500/30 hover:text-help-400 hover:bg-help-500/[0.07]'
                      }`}
                    >
                      {saved ? labels.unsave : labels.save}
                    </button>
                  )}

                  {onShare && (
                    <button
                      onClick={onShare}
                      className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/[0.12] text-white/45 hover:text-white/70 hover:border-white/20 font-body text-sm transition-all"
                    >
                      {shareCopied ? labels.shareCopied : labels.share}
                    </button>
                  )}

                  {/* Close — circular, clear hover, doesn't compete */}
                  <button
                    ref={closeBtnRef}
                    onClick={onClose}
                    aria-label={labels.close}
                    className="ml-auto w-10 h-10 flex items-center justify-center rounded-full border border-white/[0.1] text-white/40 hover:text-white/80 hover:border-white/25 hover:bg-white/[0.06] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-help-500/40"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Hope confirmation */}
                {liked && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center text-help-400/70 text-xs font-body mt-4"
                  >
                    {labels.hopeConfirm}
                  </motion.p>
                )}
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
