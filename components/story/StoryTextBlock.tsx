'use client';

import { motion } from 'framer-motion';
import { viewportOnce } from '@/lib/animations';

interface StoryTextBlockProps {
  content: string;
  className?: string;
}

export default function StoryTextBlock({ content, className = '' }: StoryTextBlockProps) {
  const paragraphs = content.split('\n').filter(Boolean);

  return (
    <div className={`relative py-10 sm:py-16 ${className}`}>
      <div className="max-w-[640px] mx-auto px-6 sm:px-10">
        {paragraphs.map((para, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 28, filter: 'blur(4px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={viewportOnce}
            transition={{
              duration: 0.85,
              delay: i * 0.05,
              ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
            }}
            className="font-body text-white/70 leading-[1.9] mb-7 last:mb-0"
            style={{ fontSize: 'clamp(1rem, 2vw, 1.125rem)' }}
          >
            {para}
          </motion.p>
        ))}
      </div>
    </div>
  );
}
