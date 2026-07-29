'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, X, MapPin, Globe, Sparkles, Share2, ChevronDown } from 'lucide-react';
import type { HelpWallPost } from '@/lib/types';
import { getCinematicImage } from './card-types';
import {
  getOriginalLanguageLabel,
  getViewOriginalLabel,
  getTranslationPendingLabel,
  LANGUAGE_DISPLAY_NAMES,
} from './useHelpWallTranslations';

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
  cardIndex,
  translatedMessage,
  translationStatus,
  visitorLanguage,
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
  cardIndex?: number;
  translatedMessage?: string | null;
  translationStatus?: string | null;
  visitorLanguage?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [showOriginal, setShowOriginal] = useState(false);

  const visLang = visitorLanguage ?? 'en';
  const hasTranslation = translatedMessage && translationStatus === 'translated' && translatedMessage !== post?.message;
  const isPending = translationStatus === 'pending';
  const originalLang = post?.original_language ?? '';
  const showTranslationToggle = hasTranslation && originalLang && originalLang !== visLang;

  // Reset original toggle when post changes
  useEffect(() => {
    setShowOriginal(false);
  }, [post?.id]);

  // Escape to close
  useEffect(() => {
    if (!post) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [post, onClose]);

  // Focus trap + initial focus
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

  const isCinematic = !post?.image_url && cardIndex !== undefined && (cardIndex % 10 === 3 || cardIndex % 10 === 7);
  const isFeatured = post?.is_featured;

  const displayMessage = showOriginal ? post?.message : (hasTranslation ? translatedMessage : post?.message);

  return (
    <AnimatePresence>
      {post && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-50"
            style={{ background: 'rgba(4,6,12,0.78)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            onClick={onClose}
          />

          {/* Vignette */}
          <motion.div
            className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div
              className="w-[800px] h-[800px] rounded-full"
              style={{ background: 'radial-gradient(circle, transparent 35%, rgba(0,0,0,0.3) 100%)' }}
            />
          </motion.div>

          {/* Card container */}
          <motion.div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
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
              exit={{ scale: 0.97, y: 12 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              onClick={e => e.stopPropagation()}
              style={{
                background: 'linear-gradient(160deg, #0e1118 0%, #0a0c13 100%)',
                border: '1px solid rgba(255,255,255,0.08)',
                boxShadow: isFeatured
                  ? '0 0 0 1px rgba(255,255,255,0.05), 0 40px 120px rgba(0,0,0,0.75), 0 0 80px rgba(255,180,40,0.08)'
                  : '0 0 0 1px rgba(255,255,255,0.04), 0 40px 120px rgba(0,0,0,0.75), 0 0 60px rgba(255,180,40,0.04)',
              }}
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px" style={{ background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.08), transparent)' }} />
              <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 30% 15%, rgba(255,180,40,0.035) 0%, transparent 55%)' }} />

              {/* Mobile swipe handle */}
              <div className="sm:hidden flex justify-center pt-3 pb-1">
                <div className="w-10 h-1 rounded-full bg-white/15" />
              </div>

              {/* Featured badge */}
              {isFeatured && (
                <div className="flex items-center gap-1.5 px-6 pt-4 sm:px-8 sm:pt-6 lg:px-10 lg:pt-8">
                  <Sparkles className="w-3.5 h-3.5 text-help-400/70" />
                  <span className="text-[10px] font-semibold tracking-widest uppercase text-help-400/60 font-body">Featured</span>
                </div>
              )}

              {/* Cinematic background image */}
              {isCinematic && cardIndex !== undefined && (
                <div className="relative aspect-[16/9] overflow-hidden sm:rounded-t-3xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={getCinematicImage(cardIndex)} alt="" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0e1118] via-[#0e1118]/30 to-transparent" />
                </div>
              )}

              {/* Photo card image */}
              {post.image_url && (
                <div className="relative aspect-video overflow-hidden sm:rounded-t-3xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={post.image_url} alt="" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0e1118] via-transparent to-transparent" />
                </div>
              )}

              <div className="relative z-10 p-6 sm:p-8 lg:p-10">
                {/* Quote */}
                <blockquote
                  className="font-body font-medium text-white/90 leading-[1.7] mb-2"
                  style={{
                    fontSize: 'clamp(1.05rem, 2.2vw, 1.5rem)',
                    maxWidth: '42ch',
                  }}
                >
                  &ldquo;{displayMessage}&rdquo;
                </blockquote>

                {/* Translation pending notice */}
                {isPending && !showOriginal && originalLang && originalLang !== visLang && (
                  <p className="text-[11px] text-white/25 font-body italic mb-2">
                    {getTranslationPendingLabel(visLang)}
                  </p>
                )}

                {/* Original language toggle */}
                {showTranslationToggle && (
                  <div className="mb-2">
                    <button
                      onClick={() => setShowOriginal(s => !s)}
                      className="inline-flex items-center gap-1 text-[11px] text-help-400/60 hover:text-help-400 font-body transition-colors"
                    >
                      <Globe className="w-3 h-3" />
                      {getOriginalLanguageLabel(originalLang, visLang)}
                      <span className="text-white/20">·</span>
                      {showOriginal
                        ? getViewOriginalLabel(visLang).replace('View original', 'View translation').replace('Bekijk origineel', 'Bekijk vertaling')
                        : getViewOriginalLabel(visLang)}
                      <ChevronDown className={`w-3 h-3 transition-transform ${showOriginal ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                )}

                {/* Author */}
                <p className="text-sm font-semibold text-white/55 font-body mb-0.5">— {post.author_name}</p>
                {post.organization && <p className="text-xs text-white/30 font-body mb-3">{post.organization}</p>}

                {/* Metadata */}
                {(post.city || post.country_code || originalLang) && (
                  <div className="flex flex-wrap items-center gap-4 mt-4 text-[11px] text-white/30 font-body">
                    {(post.city || post.country_code) && (
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        <span>{[post.city, post.country_code].filter(Boolean).join(', ')}</span>
                      </div>
                    )}
                    {originalLang && (
                      <div className="flex items-center gap-1">
                        <Globe className="w-3 h-3" />
                        <span>{labels.originalLanguage}: {LANGUAGE_DISPLAY_NAMES[originalLang] ?? originalLang}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Separator */}
                <div className="mt-6 pt-5 border-t border-white/[0.06]" />

                {/* Actions */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={onLike}
                    aria-label={labels.gaveHope}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border font-body font-medium text-sm transition-all duration-200 ${
                      liked
                        ? 'bg-rose-500/18 border-rose-500/40 text-rose-300 shadow-[0_0_16px_rgba(244,63,94,0.22)]'
                        : 'border-white/[0.14] text-white/60 hover:border-rose-500/35 hover:text-rose-300 hover:bg-rose-500/[0.08]'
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
                          : 'border-white/[0.14] text-white/50 hover:border-help-500/30 hover:text-help-400 hover:bg-help-500/[0.07]'
                      }`}
                    >
                      {saved ? labels.unsave : labels.save}
                    </button>
                  )}

                  {onShare && (
                    <button
                      onClick={onShare}
                      aria-label={labels.share}
                      className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/[0.14] text-white/50 hover:text-white/70 hover:border-white/20 font-body text-sm transition-all focus:outline-none focus:ring-2 focus:ring-help-500/40"
                    >
                      <Share2 className="w-4 h-4" />
                      {shareCopied ? labels.shareCopied : labels.share}
                    </button>
                  )}

                  <button
                    ref={closeBtnRef}
                    onClick={onClose}
                    aria-label={labels.close}
                    className="ml-auto w-10 h-10 flex items-center justify-center rounded-full border border-white/[0.1] text-white/40 hover:text-white/80 hover:border-white/25 hover:bg-white/[0.06] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-help-500/40"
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
