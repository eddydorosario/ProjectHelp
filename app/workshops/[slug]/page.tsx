import type { Metadata } from 'next';
import { createClient } from '@supabase/supabase-js';
import WorkshopDetailClient from './WorkshopDetailClient';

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
  const { data: workshop } = await serverSupabase()
    .from('workshops')
    .select('title,short_description,description,cover_image,slug,city,workshop_type')
    .eq('slug', params.slug)
    .eq('published', true)
    .maybeSingle();

  if (!workshop) {
    return {
      title: 'Workshop niet gevonden — Project HELP',
      robots: { index: false },
    };
  }

  const description =
    workshop.short_description?.trim() ||
    workshop.description?.slice(0, 160).trim() ||
    'Ontdek deze workshop van Project HELP — over mentale kracht, veerkracht en persoonlijke groei.';

  const title = `${workshop.title} — Project HELP`;
  const canonical = `${SITE_URL}/workshops/${workshop.slug}`;
  const imageUrl = absoluteImageUrl(workshop.cover_image);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: 'Project HELP',
      images: [{ url: imageUrl, width: 1200, height: 630, alt: workshop.title }],
      type: 'website',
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

export default function WorkshopDetailPage() {
  return <WorkshopDetailClient />;
}
