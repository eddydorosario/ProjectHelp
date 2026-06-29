'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import SectionContainer from '@/components/layout/SectionContainer';
import { staggerContainer, fadeInUp, viewportOnce } from '@/lib/animations';
import { Calendar, MapPin, ArrowRight, GalleryHorizontal } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useSiteModules } from '@/lib/site-modules';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { LOCALE_LANG_TAG } from '@/lib/i18n/config';

interface WorkshopRow {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  workshop_date: string | null;
  location: string | null;
  cover_image: string | null;
  category: string | null;
  featured: boolean;
}

function formatDate(d: string | null, langTag: string) {
  if (!d) return null;
  try {
    return new Intl.DateTimeFormat(langTag, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d));
  } catch { return d; }
}

// NL demo workshops — shown ONLY on the Dutch route when DB returns no published workshops
const NL_FALLBACK_WORKSHOPS = [
  {
    title: 'Verborgen kracht',
    description: 'Een sessie over het omgaan met zware ervaringen en het vinden van je eigen stem.',
    location: 'Den Haag',
    category: 'Identiteit',
    image: 'https://images.pexels.com/photos/3184398/pexels-photo-3184398.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
  {
    title: 'Kalm in de storm',
    description: 'Praktische tools voor als alles tegelijkertijd aanvoelt. Mindfulness zonder zweverigheid.',
    location: 'Almere',
    category: 'Mentale gezondheid',
    image: 'https://images.pexels.com/photos/3757942/pexels-photo-3757942.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
];

export default function WorkshopPreview() {
  // null = loading; [] = loaded empty; WorkshopRow[] = loaded with content
  const [workshops, setWorkshops] = useState<WorkshopRow[] | null>(null);
  const { isEnabled } = useSiteModules();
  const { t, locale, organizationId } = usePublicLocale();
  const langTag = LOCALE_LANG_TAG[locale];
  const isNl = locale === 'nl';

  useEffect(() => {
    setWorkshops(null); // reset on locale change
    (async () => {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data } = await (supabase.from('workshops') as any)
          .select('id,title,slug,short_description,description,workshop_date,location,cover_image,category,featured')
          .eq('published', true)
          .eq('organization_id', organizationId)
          .order('featured', { ascending: false })
          .order('workshop_date', { ascending: true })
          .limit(2);
        setWorkshops(data ?? []);
      } catch {
        setWorkshops([]);
      }
    })();
  }, [organizationId]);

  if (!isEnabled('workshops')) return null;

  // Non-NL: never reserve space. null = loading (no gap), [] = no content (no gap).
  if (!isNl) {
    if (!workshops || workshops.length === 0) return null;
    return (
      <SectionContainer className="relative">
        <WorkshopSectionHeader t={t} />
        <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce}
          className="grid grid-cols-1 sm:grid-cols-2 gap-5"
        >
          {workshops.map((ws) => (
            <motion.div key={ws.id} variants={fadeInUp}>
              <WorkshopCard
                title={ws.title}
                description={ws.short_description ?? ws.description ?? undefined}
                date={formatDate(ws.workshop_date, langTag) ?? t('common.soon')}
                location={ws.location ?? undefined}
                category={ws.category ?? undefined}
                image={ws.cover_image ?? undefined}
                href={`/workshops/${ws.slug}`}
                featured={ws.featured}
                featuredLabel={t('home.workshops.featured')}
              />
            </motion.div>
          ))}
        </motion.div>
      </SectionContainer>
    );
  }

  // NL: always render. Show fallback immediately (while loading or empty), swap to live when ready.
  const liveWorkshops = workshops && workshops.length > 0 ? workshops : null;

  return (
    <SectionContainer className="relative">
      <WorkshopSectionHeader t={t} />
      <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce}
        className="grid grid-cols-1 sm:grid-cols-2 gap-5"
      >
        {liveWorkshops ? (
          liveWorkshops.map((ws) => (
            <motion.div key={ws.id} variants={fadeInUp}>
              <WorkshopCard
                title={ws.title}
                description={ws.short_description ?? ws.description ?? undefined}
                date={formatDate(ws.workshop_date, langTag) ?? t('common.soon')}
                location={ws.location ?? undefined}
                category={ws.category ?? undefined}
                image={ws.cover_image ?? undefined}
                href={`/workshops/${ws.slug}`}
                featured={ws.featured}
                featuredLabel={t('home.workshops.featured')}
              />
            </motion.div>
          ))
        ) : (
          NL_FALLBACK_WORKSHOPS.map((ws, i) => (
            <motion.div key={i} variants={fadeInUp}>
              <WorkshopCard
                title={ws.title}
                description={ws.description}
                date={t('common.soon')}
                location={ws.location}
                category={ws.category}
                image={ws.image}
                href="/groei"
                featuredLabel={t('home.workshops.featured')}
              />
            </motion.div>
          ))
        )}
      </motion.div>
    </SectionContainer>
  );
}

function WorkshopSectionHeader({ t }: { t: (k: string) => string }) {
  return (
    <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce} className="mb-10">
      <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-4">
        <div className="h-px w-8 bg-teal-500/50" />
        <span className="text-xs font-medium tracking-[0.2em] uppercase text-teal-400/70 font-body">
          {t('home.workshops.label')}
        </span>
      </motion.div>
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <motion.h2 variants={fadeInUp} className="font-heading font-bold text-white"
          style={{ fontSize: 'clamp(1.8rem, 5vw, 3.2rem)', lineHeight: 1.1, letterSpacing: '-0.025em' }}
        >
          {t('home.workshops.headline1')}<br />
          <span style={{
            background: 'linear-gradient(135deg, #2dd4bf 0%, #14b8a6 50%, #0d9488 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>
            {t('home.workshops.headline2')}
          </span>
        </motion.h2>
        <motion.div variants={fadeInUp}>
          <Link href="/groei" className="inline-flex items-center gap-2 text-sm font-medium text-teal-400/80 hover:text-teal-300 transition-colors group">
            {t('home.workshops.viewAll')}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </motion.div>
      </div>
    </motion.div>
  );
}

function WorkshopCard({
  title, description, date, location, category, image, href, featured, featuredLabel,
}: {
  title: string; description?: string; date: string; location?: string;
  category?: string; image?: string; href: string; featured?: boolean; featuredLabel?: string;
}) {
  return (
    <Link href={href} className="group block">
      <div
        className="relative rounded-2xl overflow-hidden transition-all duration-500 border border-teal-500/12 hover:border-teal-500/28"
        style={{ background: 'linear-gradient(160deg, rgba(10,16,14,0.98) 0%, rgba(8,12,10,1) 100%)' }}
      >
        <div className="relative h-44 overflow-hidden">
          {image ? (
            <>
              <img
                src={image}
                alt={title}
                className="w-full h-full object-cover opacity-50 group-hover:opacity-65 transition-opacity duration-500 group-hover:scale-[1.03] transition-transform"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080c0a] via-transparent to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-transparent" />
            </>
          ) : (
            <div className="w-full h-full bg-teal-900/20 flex items-center justify-center">
              <GalleryHorizontal className="w-8 h-8 text-teal-500/20" />
            </div>
          )}

          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            {featured && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-lg bg-teal-500/20 border border-teal-500/30 text-teal-300 font-body">
                {featuredLabel ?? 'Featured'}
              </span>
            )}
            {category && (
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-lg border text-teal-400 border-teal-500/25 bg-teal-500/8 font-body">
                {category}
              </span>
            )}
          </div>

          <div
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at 50% 80%, rgba(20,184,166,0.18) 0%, transparent 65%)' }}
          />
        </div>

        <div className="p-5">
          <h3
            className="font-heading font-bold text-white leading-snug mb-2 group-hover:text-teal-100 transition-colors duration-300"
            style={{ fontSize: 'clamp(0.95rem, 2vw, 1.1rem)' }}
          >
            {title}
          </h3>
          {description && (
            <p className="text-white/40 text-sm font-body leading-relaxed mb-4 line-clamp-2">{description}</p>
          )}
          <div className="flex items-center gap-4 text-xs text-white/28 font-body">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3 h-3" />
              {date}
            </span>
            {location && (
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3 h-3" />
                {location}
              </span>
            )}
          </div>
        </div>

        <div
          className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
          style={{ boxShadow: '0 0 0 1px rgba(20,184,166,0.22) inset, 0 12px 50px rgba(20,184,166,0.08)' }}
        />
      </div>
    </Link>
  );
}
