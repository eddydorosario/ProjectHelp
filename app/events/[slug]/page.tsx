import type { Metadata } from 'next';
import { createClient } from '@supabase/supabase-js';
import EventDetailClient from './EventDetailClient';

interface PageProps {
  params: { slug: string };
}

// Server-side Supabase client for metadata only — uses public anon key, no auth needed
function getServerSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { data: event } = await getServerSupabase()
    .from('events')
    .select('title, short_description, description, cover_image, slug, start_date, city')
    .eq('slug', params.slug)
    .eq('published', true)
    .maybeSingle();

  if (!event) {
    return {
      title: 'Event niet gevonden — Project HELP',
    };
  }

  const description =
    event.short_description ??
    event.description?.slice(0, 160) ??
    'Bekijk dit event van Project HELP en reserveer jouw plek.';

  const title = `${event.title} — Project HELP`;

  const images = event.cover_image
    ? [{ url: event.cover_image, width: 1200, height: 630, alt: event.title }]
    : [{ url: 'https://projecthelp.nl/Cover_deel_help.png', width: 1480, height: 776, alt: 'Project HELP' }];

  const canonical = `https://projecthelp.nl/events/${event.slug}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: 'Project HELP',
      images,
      type: 'website',
      locale: 'nl_NL',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [images[0].url],
    },
    alternates: {
      canonical,
    },
  };
}

export default function EventDetailPage() {
  return <EventDetailClient />;
}
