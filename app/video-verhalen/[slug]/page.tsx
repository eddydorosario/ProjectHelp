'use client';

import { useEffect, useState } from 'react';
import { notFound } from 'next/navigation';
import AppLayout from '@/components/layout/AppLayout';
import PageWrapper from '@/components/layout/PageWrapper';
import VideoStoryPage from '@/components/story/VideoStoryPage';
import { supabase } from '@/lib/supabase';
import { useContentView } from '@/hooks/use-analytics';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import type { Story } from '@/lib/types';
import { localizeStory } from '@/lib/i18n/localize-content';

interface PageProps {
  params: { slug: string };
}

export default function VideoStoryDetailPage({ params }: PageProps) {
  const [sourceStory, setSourceStory] = useState<Story | null | 'loading'>('loading');
  const { organizationId, locale } = usePublicLocale();
  const story = sourceStory && sourceStory !== 'loading'
    ? localizeStory(locale, sourceStory)
    : sourceStory;

  useEffect(() => {
    (async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data } = await (supabase.from('stories') as any)
        .select('*, story_sections(*)')
        .eq('slug', params.slug)
        .eq('format', 'video')
        .eq('published', true)
        .eq('organization_id', organizationId)
        .maybeSingle();

      if (data) {
        // Sort story_sections by order_index if present
        if (data.story_sections) {
          data.story_sections = [...data.story_sections].sort(
            (a: { order_index: number }, b: { order_index: number }) => a.order_index - b.order_index
          );
        }
      }

      setSourceStory(data ?? null);
    })();
   }, [params.slug, organizationId]);

  useContentView(
    'video_view',
    story && story !== 'loading'
    ? story.slug
        : undefined,
      locale
        );

  if (story === 'loading') {
    return (
      <AppLayout>
        <div className="min-h-screen bg-[#080a0e] flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border border-ember-500/30 border-t-ember-400 animate-spin" />
        </div>
      </AppLayout>
    );
  }

  if (!story) return notFound();

  return (
    <AppLayout>
      <PageWrapper>
        <VideoStoryPage story={story} />
      </PageWrapper>
    </AppLayout>
  );
}
