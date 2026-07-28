'use client';

import { motion } from 'framer-motion';
import { Star, Sparkles } from 'lucide-react';
import { HelpWallLikeButton } from './HelpWallLikeButton';
import type { HelpWallPost } from '@/lib/types';

export function HelpWallFeaturedCard({ post, liked, onLike, weekLabel }: {
  post: HelpWallPost; liked: boolean; onLike: () => void; weekLabel: string;
}) {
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
          <HelpWallLikeButton count={post.likes_count} liked={liked} onLike={onLike} size="md" />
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
