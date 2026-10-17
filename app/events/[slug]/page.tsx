import type { Metadata } from 'next';
import { createClient } from '@supabase/supabase-js';
import EventDetailClient from './EventDetailClient';

interface PageProps {
  params: { slug: string };
}

const SITE_URL = 'https://projecthelp.nl';
const FALLBACK_IMAGE = `${SITE_URL}/Cover_deel_help.png`;

function getServerSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
  );
}

// Ensure cover image URLs are absolute — some may be stored as relative paths
// or Supabase storage paths without the full domain.
function absoluteImageUrl(url: string | null): string {
  if (!url) return FALLBACK_IMAGE;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/')) return `${SITE_URL}${url}`;
  return FALLBACK_IMAGE;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { data: event } = await getServerSupabase()
    .from('events')
    .select('title,short_description,description,cover_image,slug,start_date,city,location_name,event_type')
    .eq('slug', params.slug)
    .eq('published', true)
    .maybeSingle();

  if (!event) {
    return {
      title: 'Event niet gevonden — Project HELP',
      robots: { index: false },
    };
  }

  const description =
    (event.short_description?.trim()) ||
    (event.description?.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160)) ||
    'Bekijk dit event van Project HELP en reserveer jouw plek.';

  const title = `${event.title} — Project HELP`;
  const canonical = `${SITE_URL}/events/${event.slug}`;
  const imageUrl = absoluteImageUrl(event.cover_image);

  const ogImages = [
    {
      url: imageUrl,
      width: 1200,
      height: 630,
      alt: event.title,
      type: imageUrl.endsWith('.png') ? 'image/png' : 'image/jpeg',
    },
  ];

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: 'Project HELP',
      images: ogImages,
      type: 'website',
      locale: 'nl_NL',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
      site: '@projecthelp',
    },
    alternates: {
      canonical,
      languages: {
        'nl-NL': canonical,
        'en': `${SITE_URL}/en/events/${event.slug}`,
        'pt-BR': `${SITE_URL}/pt/eventos/${event.slug}`,
        'es': `${SITE_URL}/es/eventos/${event.slug}`,
        'x-default': canonical,
      },
    },
  };
}

export default function EventDetailPage() {
  return <EventDetailClient />;
}
