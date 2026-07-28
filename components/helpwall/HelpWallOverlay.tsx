'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Bookmark, Share2, X, MapPin, Globe } from 'lucide-react';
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
          <motion.div
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            <motion.div
              ref={containerRef}
              className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl"
              initial={{ scale: 0.9, y: 60 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 30 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              onClick={e => e.stopPropagation()}
              style={{
                background: 'linear-gradient(135deg, #0a0d18 0%, #0e1225 100%)',
                boxShadow: '0 0 0 1px rgba(255,255,255,0.07), 0 40px 100px rgba(0,0,0,0.7), 0 0 60px rgba(255,209,0,0.07)',
              }}
            >
              {/* Inner nebula */}
              <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 30% 25%, rgba(255,209,0,0.05) 0%, transparent 55%)' }} />

              {/* Mobile swipe handle */}
              <div className="sm:hidden flex justify-center pt-3 pb-1">
                <div className="w-10 h-1 rounded-full bg-white/15" />
              </div>

              {post.image_url && (
                <div className="relative aspect-video overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={post.image_url} alt="" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0d18] via-transparent to-transparent" />
                </div>
              )}

              <div className="relative z-10 p-6 sm:p-8">
                {/* Location + language info */}
                {(post.city || post.country_code || post.original_language) && (
                  <div className="flex flex-wrap items-center gap-3 mb-5 text-[10px] text-white/30 font-body">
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

                <blockquote className="font-body text-xl sm:text-2xl font-medium text-white/88 leading-relaxed mb-6">
                  &ldquo;{post.message}&rdquo;
                </blockquote>

                <p className="text-sm font-semibold text-white/58 font-body mb-0.5">— {post.author_name}</p>
                {post.organization && <p className="text-xs text-white/28 font-body mb-2">{post.organization}</p>}

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-3 mt-6 pt-5 border-t border-white/[0.06]">
                  <button
                    onClick={onLike}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl border font-body font-medium text-sm transition-all duration-200 ${
                      liked
                        ? 'bg-rose-500/15 border-rose-500/35 text-rose-400 shadow-[0_0_14px_rgba(244,63,94,0.18)]'
                        : 'border-white/[0.08] text-white/40 hover:border-rose-500/30 hover:text-rose-400 hover:bg-rose-500/[0.07]'
                    }`}
                  >
                    <motion.span animate={liked ? { scale: [1, 1.4, 1] } : { scale: 1 }} transition={{ duration: 0.35, ease: 'backOut' }}>
                      <Heart className={`w-4 h-4 ${liked ? 'fill-rose-400' : ''}`} />
                    </motion.span>
                    {labels.gaveHope}
                  </button>

                  {onToggleSave && (
                    <button
                      onClick={onToggleSave}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl border font-body font-medium text-sm transition-all duration-200 ${
                        saved
                          ? 'bg-help-500/15 border-help-500/35 text-help-400 shadow-[0_0_14px_rgba(255,209,0,0.18)]'
                          : 'border-white/[0.08] text-white/40 hover:border-help-500/30 hover:text-help-400 hover:bg-help-500/[0.07]'
                      }`}
                    >
                      <motion.span animate={saved ? { scale: [1, 1.35, 1] } : { scale: 1 }} transition={{ duration: 0.3, ease: 'backOut' }}>
                        <Bookmark className={`w-4 h-4 ${saved ? 'fill-help-400' : ''}`} />
                      </motion.span>
                      {saved ? labels.unsave : labels.save}
                    </button>
                  )}

                  {onShare && (
                    <button
                      onClick={onShare}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/[0.08] text-white/40 hover:text-white/70 hover:border-white/20 font-body text-sm transition-all"
                    >
                      <Share2 className="w-4 h-4" />
                      {shareCopied ? labels.shareCopied : labels.share}
                    </button>
                  )}

                  <button
                    ref={closeBtnRef}
                    onClick={onClose}
                    aria-label={labels.close}
                    className="ml-auto w-9 h-9 flex items-center justify-center rounded-xl border border-white/[0.07] text-white/28 hover:text-white/68 transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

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
