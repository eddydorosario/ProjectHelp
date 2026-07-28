'use client';

import { motion } from 'framer-motion';
import { Sparkles, Shuffle, X } from 'lucide-react';
import { HelpWallLikeButton } from './HelpWallLikeButton';
import type { HelpWallPost } from '@/lib/types';

export function HelpWallSurpriseModal({ post, liked, onLike, onClose, onNext, msgLabel, nextLabel }: {
  post: HelpWallPost; liked: boolean; onLike: () => void; onClose: () => void; onNext: () => void;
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
              <HelpWallLikeButton count={post.likes_count} liked={liked} onLike={onLike} size="md" />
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
