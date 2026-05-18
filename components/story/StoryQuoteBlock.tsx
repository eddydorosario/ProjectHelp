'use client';

import { motion } from 'framer-motion';
import { viewportOnce } from '@/lib/animations';

interface StoryQuoteBlockProps {
  content: string;
  attribution?: string;
}

export default function StoryQuoteBlock({ content, attribution }: StoryQuoteBlockProps) {
  return (
    <div className="relative py-20 sm:py-28 overflow-hidden">
      {/* Full-bleed background shift — makes this feel like a separate cinematic moment */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#080a0e] via-[#06090f] to-[#080a0e]" />

      {/* Radial ember pulse behind the quote */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        animate={{ opacity: [0.4, 0.75, 0.4] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          background: 'radial-gradient(ellipse at 50% 50%, rgba(249,115,22,0.07) 0%, rgba(249,115,22,0.02) 45%, transparent 70%)',
        }}
      />

      {/* Top hairline */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-ember-500/20 to-transparent" />
      {/* Bottom hairline */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-ember-500/10 to-transparent" />

      <div className="relative z-10 max-w-3xl mx-auto px-6 sm:px-10 text-center">
        {/* Oversized quote mark — barely visible, atmospheric */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.7 }}
          className="font-heading font-black leading-none select-none mb-2 -mt-4"
          style={{
            fontSize: 'clamp(5rem, 14vw, 9rem)',
            color: 'rgba(249,115,22,0.08)',
            lineHeight: 0.8,
          }}
          aria-hidden
        >
          &ldquo;
        </motion.div>

        {/* The quote itself — primary cinematic moment */}
        <motion.blockquote
          initial={{ opacity: 0, y: 40, filter: 'blur(10px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={viewportOnce}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
          className="not-italic font-heading font-semibold text-white leading-[1.25]"
          style={{
            fontSize: 'clamp(1.35rem, 4vw, 2.25rem)',
            textShadow: '0 0 40px rgba(249,115,22,0.2)',
          }}
        >
          {content}
        </motion.blockquote>

        {attribution && (
          <motion.cite
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={viewportOnce}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="not-italic mt-7 block text-sm text-white/30 font-body tracking-wide"
          >
            &mdash; {attribution}
          </motion.cite>
        )}

        {/* Decorative line below quote */}
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={viewportOnce}
          transition={{ duration: 1, delay: 0.4, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
          className="mt-8 mx-auto h-px max-w-[80px] bg-gradient-to-r from-transparent via-ember-500/40 to-transparent origin-center"
        />
      </div>
    </div>
  );
}
