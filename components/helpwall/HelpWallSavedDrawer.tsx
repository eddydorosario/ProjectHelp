'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, Bookmark } from 'lucide-react';
import type { HelpWallPost } from '@/lib/types';

export function HelpWallSavedDrawer({
  open,
  posts,
  labels,
  onClose,
  onOpen,
  onRemove,
}: {
  open: boolean;
  posts: HelpWallPost[];
  labels: { title: string; empty: string; remove: string };
  onClose: () => void;
  onOpen: (post: HelpWallPost) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-[#070910] border-l border-white/[0.06] overflow-y-auto"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="sticky top-0 flex items-center justify-between px-5 py-4 bg-[#070910]/95 backdrop-blur-sm border-b border-white/[0.05] z-10">
              <div className="flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-help-400" />
                <h2 className="font-heading font-semibold text-white text-base">{labels.title}</h2>
              </div>
              <button
                onClick={onClose}
                aria-label="Close"
                className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/[0.07] text-white/28 hover:text-white/68 transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              {posts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <Heart className="w-8 h-8 text-white/10 mb-3" />
                  <p className="text-white/26 font-body text-sm">{labels.empty}</p>
                </div>
              ) : (
                posts.map(post => (
                  <div
                    key={post.id}
                    className="group relative rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 cursor-pointer hover:border-white/[0.12] transition-all"
                    onClick={() => onOpen(post)}
                  >
                    <blockquote className="text-white/75 text-sm font-body leading-relaxed line-clamp-3 mb-2">
                      &ldquo;{post.message}&rdquo;
                    </blockquote>
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-semibold text-white/45 font-body">{post.author_name}</p>
                      <div className="flex items-center gap-2">
                        <span className="flex items-center gap-0.5 text-[10px] text-white/30 font-body">
                          <Heart className="w-2.5 h-2.5" /> {post.likes_count}
                        </span>
                        <button
                          onClick={e => { e.stopPropagation(); onRemove(post.id); }}
                          aria-label={labels.remove}
                          className="w-6 h-6 flex items-center justify-center rounded-lg text-white/20 hover:text-rose-400 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
