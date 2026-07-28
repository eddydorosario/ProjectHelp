'use client';

import { motion } from 'framer-motion';
import { HelpWallLikeButton } from './HelpWallLikeButton';
import type { HelpWallPost } from '@/lib/types';

export function HelpWallFullscreenCard({ post, liked, onLike, total, index }: {
  post: HelpWallPost; liked: boolean; onLike: () => void; total: number; index: number;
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
              <HelpWallLikeButton count={post.likes_count} liked={liked} onLike={onLike} size="md" />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
