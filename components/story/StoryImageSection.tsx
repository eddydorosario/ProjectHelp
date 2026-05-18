'use client';

import { motion } from 'framer-motion';
import { viewportOnce } from '@/lib/animations';
import CinematicReveal from './CinematicReveal';
import type { RevealPreset } from './CinematicReveal';

interface StoryImageSectionProps {
  imageUrl: string;
  imageAlt?: string;
  caption?: string;
  /**
   * Reveal preset for this inline image. Defaults to 'open_reveal' for
   * story body images (slightly more visible than the hero but still moody).
   */
  preset?: RevealPreset;
}

export default function StoryImageSection({
  imageUrl,
  imageAlt = '',
  caption,
  preset = 'open_reveal',
}: StoryImageSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
      viewport={viewportOnce}
      transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
      className="relative my-6 sm:my-8 mx-4 sm:mx-8 lg:mx-16 rounded-2xl overflow-hidden"
    >
      <div className="relative aspect-[16/9] sm:aspect-[21/9]">
        {/* CinematicReveal at full progress (1) for inline images — already in story context */}
        <CinematicReveal
          src={imageUrl}
          alt={imageAlt}
          preset={preset}
          scrollProgress={1}
          sizes="(max-width: 640px) calc(100vw - 2rem), (max-width: 1024px) calc(100vw - 4rem), 900px"
        />
      </div>

      {caption && (
        <div className="absolute bottom-4 left-4 right-4 z-10">
          <p className="text-xs text-white/35 font-body italic">{caption}</p>
        </div>
      )}
    </motion.div>
  );
}
