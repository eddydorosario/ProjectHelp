'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import AppLayout from '@/components/layout/AppLayout';
import { supabase } from '@/lib/supabase';
import { staggerContainer, fadeInUp, viewportOnce } from '@/lib/animations';
import { Images, Star, Filter } from 'lucide-react';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { localePath } from '@/lib/i18n/config';

interface Album {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  cover_image: string | null;
  category: string | null;
  is_featured: boolean;
  published: boolean;
  media_count?: number;
}

const CATEGORY_KEYS: Record<string, string> = {
  workshop:         'gallery.catWorkshop',
  event:            'gallery.catEvent',
  impact:           'gallery.catImpact',
  community:        'gallery.catCommunity',
  sport:            'gallery.catSport',
  school:           'gallery.catSchool',
  behind_the_scenes:'gallery.catBehind',
  anders:           'gallery.catOther',
};

const ALL_CATS = ['all', ...Object.keys(CATEGORY_KEYS)];

export default function GalerijenPage() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const { t, organizationId, locale } = usePublicLocale();

  useEffect(() => {
    (async () => {
      const { data } = await (supabase.from('gallery_albums') as any)
        .select('id, title, slug, description, cover_image, category, is_featured, published')
        .eq('published', true)
        .eq('organization_id', organizationId)
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: false });

      if (data) {
        // Fetch media counts per album
        const albumsWithCounts = await Promise.all(
          (data as Album[]).map(async (album) => {
            const { count } = await (supabase.from('gallery_media') as any)
              .select('id', { count: 'exact', head: true })
              .eq('album_id', album.id)
              .eq('published', true);
            return { ...album, media_count: count ?? 0 };
          })
        );
        setAlbums(albumsWithCounts);
      }
      setLoading(false);
    })();
  }, [organizationId]);

  const featured = albums.filter(a => a.is_featured);
  const filtered = activeCategory === 'all'
    ? albums
    : albums.filter(a => a.category === activeCategory);

  const usedCats = ['all', ...Array.from(new Set(albums.map(a => a.category).filter((c): c is string => c !== null)))];

  return (
    <AppLayout>
      {/* ── Hero ── */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(20,184,166,0.07) 0%, transparent 65%)' }} />
          <motion.div
            className="absolute inset-0"
            animate={{ opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
            style={{ background: 'radial-gradient(ellipse at 80% 50%, rgba(249,115,22,0.05) 0%, transparent 55%)' }}
          />
          <div
            className="absolute inset-0 opacity-[0.018] pointer-events-none"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E")`,
              backgroundSize: '160px',
            }}
          />
        </div>

        <div className="relative max-w-6xl mx-auto px-5 sm:px-8">
          <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="max-w-2xl">
            <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-5">
              <div className="h-px w-8 bg-teal-500/40" />
              <span className="text-xs font-medium tracking-[0.22em] uppercase text-teal-400/60 font-body">{t('gallery.overline')}</span>
            </motion.div>
            <motion.h1
              variants={fadeInUp}
              className="font-heading font-bold text-white mb-5"
              style={{ fontSize: 'clamp(2.2rem, 5.5vw, 4rem)', lineHeight: 1.05, letterSpacing: '-0.03em' }}
            >
              {t('gallery.heading')}
            </motion.h1>
            <motion.p variants={fadeInUp} className="text-white/45 font-body leading-[1.85]" style={{ fontSize: 'clamp(0.95rem, 2vw, 1.05rem)' }}>
              {t('gallery.body')}
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* ── Featured strip ── */}
      {featured.length > 0 && (
        <section className="relative pb-16">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="flex items-center gap-3 mb-8">
              <Star className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-medium tracking-[0.2em] uppercase text-white/35 font-body">{t('gallery.featuredHeading')}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {featured.slice(0, 2).map((album, i) => (
                <motion.div
                  key={album.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link href={localePath(`/galerijen/${album.slug}`, locale)} className="group block relative rounded-2xl overflow-hidden" style={{ aspectRatio: '16/9' }}>
                    {album.cover_image ? (
                      <Image
                        src={album.cover_image}
                        alt={album.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-teal-900/40 to-[#080a0e]" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#040608]/90 via-[#040608]/30 to-transparent" />
                    <div className="absolute inset-0 ring-1 ring-white/8 rounded-2xl group-hover:ring-teal-500/25 transition-all duration-500" />
                    <div className="absolute bottom-0 left-0 right-0 p-6">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-400 border border-amber-500/20 font-body">
                          <Star className="w-2.5 h-2.5 fill-amber-400" strokeWidth={0} />
                          {t('gallery.featuredBadge')}
                        </span>
                        {album.category && (
                          <span className="text-[10px] font-medium px-2.5 py-1 rounded-lg bg-white/8 text-white/55 border border-white/10 font-body">
                            {t(CATEGORY_KEYS[album.category] ?? 'gallery.catOther')}
                          </span>
                        )}
                      </div>
                      <h2 className="font-heading font-bold text-white text-xl group-hover:text-teal-100 transition-colors" style={{ lineHeight: 1.2 }}>
                        {album.title}
                      </h2>
                      {album.media_count !== undefined && album.media_count > 0 && (
                        <p className="text-white/30 font-body text-xs mt-1">{album.media_count} {t('gallery.mediaCount')}</p>
                      )}
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Divider */}
      <div className="max-w-xs mx-auto h-px bg-gradient-to-r from-transparent via-white/6 to-transparent mb-14" />

      {/* ── Category filter ── */}
      <section className="relative pb-16">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          {usedCats.length > 2 && (
            <div className="flex items-center gap-2 mb-10 flex-wrap">
              <Filter className="w-3.5 h-3.5 text-white/25 flex-shrink-0" />
              {usedCats.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`text-xs font-medium px-3.5 py-1.5 rounded-xl border font-body transition-all duration-200 ${
                    activeCategory === cat
                      ? 'bg-teal-500/15 text-teal-300 border-teal-500/30'
                      : 'bg-white/[0.03] text-white/40 border-white/8 hover:text-white/70 hover:bg-white/[0.06]'
                  }`}
                >
                  {cat === 'all' ? t('gallery.allGalleries') : t(CATEGORY_KEYS[cat] ?? 'gallery.catOther')}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="rounded-2xl bg-white/[0.025] border border-white/6 animate-pulse" style={{ aspectRatio: '4/3' }} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center py-24 text-center">
              <div className="w-14 h-14 rounded-2xl bg-white/[0.04] border border-white/8 flex items-center justify-center mb-4">
                <Images className="w-6 h-6 text-white/20" />
              </div>
              <p className="text-white/25 font-body text-sm">{t('gallery.emptyState')}</p>
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              <motion.div
                key={activeCategory}
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
              >
                {filtered.map((album, i) => (
                  <motion.div
                    key={album.id}
                    variants={fadeInUp}
                    layout
                  >
                    <Link href={localePath(`/galerijen/${album.slug}`, locale)} className="group block relative rounded-2xl overflow-hidden bg-white/[0.025] border border-white/6 hover:border-white/12 transition-all duration-500" style={{ aspectRatio: '4/3' }}>
                      {album.cover_image ? (
                        <Image
                          src={album.cover_image}
                          alt={album.title}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-teal-900/20 to-[#080a0e]">
                          <Images className="w-10 h-10 text-white/10" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#040608]/85 via-transparent to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-4">
                        {album.category && (
                          <span className="inline-block text-[10px] font-medium px-2 py-0.5 rounded-lg bg-white/8 text-white/50 border border-white/8 font-body mb-2">
                            {t(CATEGORY_KEYS[album.category] ?? 'gallery.catOther')}
                          </span>
                        )}
                        <h3 className="font-heading font-semibold text-white text-sm group-hover:text-teal-100 transition-colors line-clamp-2" style={{ lineHeight: 1.3 }}>
                          {album.title}
                        </h3>
                        {album.media_count !== undefined && album.media_count > 0 && (
                          <p className="text-white/28 font-body text-[11px] mt-1">{album.media_count} {t('gallery.itemsSuffix')}</p>
                        )}
                      </div>
                      {album.is_featured && (
                        <div className="absolute top-3 right-3">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-amber-500/20 border border-amber-500/30">
                            <Star className="w-3 h-3 text-amber-400 fill-amber-400" strokeWidth={0} />
                          </span>
                        </div>
                      )}
                    </Link>
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </section>
    </AppLayout>
  );
}
