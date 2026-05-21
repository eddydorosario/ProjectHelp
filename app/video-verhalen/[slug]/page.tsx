import type { Metadata } from 'next';
import { createClient } from '@supabase/supabase-js';
import VideoStoryDetailClient from './VideoStoryDetailClient';

interface PageProps {
  params: { slug: string };
}

const SITE_URL = 'https://projecthelp.nl';
const FALLBACK_IMAGE = `${SITE_URL}/Cover_deel_help.png`;

function serverSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
  );
}

function absoluteImageUrl(url: string | null): string {
  if (!url) return FALLBACK_IMAGE;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/')) return `${SITE_URL}${url}`;
  return FALLBACK_IMAGE;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { data: story } = await serverSupabase()
    .from('stories')
    .select('title,short_description,excerpt,cover_image,slug')
    .eq('slug', params.slug)
    .eq('format', 'video')
    .eq('published', true)
    .maybeSingle();

  if (!story) {
    return {
      title: 'Video niet gevonden — Project HELP',
      robots: { index: false },
    };
  }

  const description =
    story.short_description?.trim() ||
    story.excerpt?.trim() ||
    'Een persoonlijk videoverhaal van kracht en veerkracht — gedeeld via Project HELP.';

  const title = `${story.title} — Project HELP`;
  const canonical = `${SITE_URL}/video-verhalen/${story.slug}`;
  const imageUrl = absoluteImageUrl(story.cover_image);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: 'Project HELP',
      images: [{ url: imageUrl, width: 1200, height: 630, alt: story.title }],
      type: 'video.other',
      locale: 'nl_NL',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
    alternates: { canonical },
  };
}

export default function VideoStoryDetailPage({ params }: PageProps) {
  return <VideoStoryDetailClient params={params} />;
}
