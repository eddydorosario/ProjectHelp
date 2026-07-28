'use client';

import { useMemo } from 'react';
import type { HelpWallPost } from '@/lib/types';
import { HelpWallFloatingCard, type FloatingCardConfig } from './HelpWallFloatingCard';

function buildConfigs(posts: HelpWallPost[], count: number): FloatingCardConfig[] {
  if (!posts.length) return [];
  const configs: FloatingCardConfig[] = [];
  for (let i = 0; i < count; i++) {
    const post = posts[i % posts.length];
    const duration = 25 + Math.random() * 15;
    const phaseFraction = i / count;
    configs.push({
      post,
      x: 3 + (i * (90 / count)) + (Math.random() * 4 - 2),
      y: 5 + (i * (75 / count)) + (Math.random() * 5 - 2.5),
      rotation: -3 + Math.random() * 6,
      duration,
      delay: -(duration * phaseFraction),
      drift: -15 + Math.random() * 30,
    });
  }
  return configs;
}

export function HelpWallLivingCanvas({ posts }: { posts: HelpWallPost[] }) {
  const configs = useMemo(() => buildConfigs(posts, 8), [posts]);

  if (!configs.length) return null;

  return (
    <div className="relative w-full h-[65vh] lg:h-[70vh] overflow-hidden">
      {configs.map((cfg, i) => (
        <HelpWallFloatingCard key={`${cfg.post.id}-${i}`} config={cfg} />
      ))}
    </div>
  );
}
