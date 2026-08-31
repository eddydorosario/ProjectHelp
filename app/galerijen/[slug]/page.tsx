'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import AppLayout from '@/components/layout/AppLayout';
import { supabase } from '@/lib/supabase';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { localePath } from '@/lib/i18n/config';
import { staggerContainer, fadeInUp, viewportOnce } from '@/lib/animations';
import { ArrowLeft, X, ChevronLeft, ChevronRight, Play, Images, ZoomIn } from 'lucide-react';

interface Album {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  cover_image: string | null;
  category: string | null;
  is_featured: boolean;
}

interface MediaItem {
  id: string;
  type: 'image' | 'video';
  title: string | null;
  description: string | null;
  file_url: string;
  thumbnail_url: string | null;
  alt_text: string | null;
  sort_order: number;
}

const CATEGORY_KEYS: Record<string, string> = {
  workshop: 'gallery.catWorkshop',
  event: 'gallery.catEvent',
  impact: 'gallery.catImpact',
  community: 'gallery.catCommunity',
  sport: 'gallery.catSport',
  school: 'gallery.catSchool',
  behind_the_scenes: 'gallery.catBehind',
  anders: 'gallery.catOther',
};

function VideoPlayer({ url, poster }: { url: string; poster?: string | null }) {
  const ref = useRef<HTMLVideoElement>(null);
  return (
    <video
      ref={ref}
      src={url}
      poster={poster ?? undefined}
      controls
      playsInline
      className="w-full h-full object-contain rounded-xl"
    />
  );
}

function Lightbox({
  items,
  index,
  onClose,
  onPrev,
  onNext,
  t,
}: {
  items: MediaItem[];
  index: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  t: (key: string) => string;
}) {
  const item = items[index];

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose, onPrev, onNext]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* Backdrop — click to close */}
      <div
        className="absolute inset-0 bg-black/92 backdrop-blur-xl"
        onClick={onClose}
      />

      {/*
       * Close button — fixed position, above everything, respects iOS safe area.
       * z-[110] ensures it clears the content wrapper (z-[101]) on all viewports.
       */}
      <button
        onClick={onClose}
        className="fixed top-4 right-4 z-[110] w-11 h-11 rounded-xl bg-black/60 border border-white/18 backdrop-blur-md flex items-center justify-center text-white/80 hover:text-white hover:bg-black/80 hover:border-white/30 transition-all duration-200 shadow-lg"
        style={{ top: 'max(1rem, env(safe-area-inset-top, 1rem))' }}
        aria-label={t('gallery.closeLabel')}
      >
        <X className="w-5 h-5" />
      </button>

      {/* Prev / Next — vertically centred, above backdrop */}
      {items.length > 1 && (
        <>
          <button
            onClick={(e) => { e.stopPropagation(); onPrev(); }}
            className="fixed left-3 sm:left-5 z-[110] w-11 h-11 rounded-xl bg-black/60 border border-white/18 backdrop-blur-md flex items-center justify-center text-white/70 hover:text-white hover:bg-black/80 hover:border-white/30 transition-all duration-200 shadow-lg"
            style={{ top: '50%', transform: 'translateY(-50%)' }}
            aria-label={t('gallery.prevLabel')}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onNext(); }}
            className="fixed right-3 sm:right-5 z-[110] w-11 h-11 rounded-xl bg-black/60 border border-white/18 backdrop-blur-md flex items-center justify-center text-white/70 hover:text-white hover:bg-black/80 hover:border-white/30 transition-all duration-200 shadow-lg"
            style={{ top: '50%', transform: 'translateY(-50%)' }}
            aria-label={t('gallery.nextLabel')}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Image / video content — centred, pointer-events blocked on wrapper so backdrop click still works */}
      <div
        className="relative z-[101] max-w-5xl w-full mx-14 sm:mx-20 flex flex-col items-center gap-3 pointer-events-none"
        onClick={(e) => e.stopPropagation()}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full rounded-2xl overflow-hidden shadow-2xl pointer-events-auto"
            style={{ maxHeight: '80vh' }}
          >
            {item.type === 'video' ? (
              <div style={{ aspectRatio: '16/9' }} className="bg-black rounded-2xl overflow-hidden">
                <VideoPlayer url={item.file_url} poster={item.thumbnail_url} />
              </div>
            ) : (
              <div className="relative flex items-center justify-center bg-black rounded-2xl overflow-hidden" style={{ maxHeight: '80vh' }}>
                <Image
                  src={item.file_url}
                  alt={item.alt_text ?? ''}
                  width={1280}
                  height={720}
                  className="object-contain w-auto"
                  style={{ maxHeight: '80vh', maxWidth: '100%' }}
                />
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Counter only — no filenames */}
        {items.length > 1 && (
          <p className="text-white/30 font-body text-xs tabular-nums pointer-events-none select-none">
            {index + 1} / {items.length}
          </p>
        )}
      </div>
    </motion.div>
  );
}

export default function GalerijenDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const { t, organizationId, locale } = usePublicLocale();

  const [album, setAlbum] = useState<Album | null>(null);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [relatedAlbums, setRelatedAlbums] = useState<Album[]>([]);

  useEffect(() => {
    if (!slug) return;
    (async () => {
      const { data: albumData } = await (supabase.from('gallery_albums') as any)
        .select('id, title, slug, description, cover_image, category, is_featured')
        .eq('slug', slug)
        .eq('published', true)
        .eq('organization_id', organizationId)
        .maybeSingle();

      if (!albumData) { setLoading(false); return; }
      setAlbum(albumData);

      const { data: mediaData } = await (supabase.from('gallery_media') as any)
        .select('id, type, title, description, file_url, thumbnail_url, alt_text, sort_order')
        .eq('album_id', albumData.id)
        .eq('published', true)
        .order('sort_order', { ascending: true });

      setMedia(mediaData ?? []);

      // Related albums (same category, different slug)
      if (albumData.category) {
        const { data: related } = await (supabase.from('gallery_albums') as any)
          .select('id, title, slug, description, cover_image, category, is_featured')
          .eq('published', true)
          .eq('organization_id', organizationId)
          .eq('category', albumData.category)
          .neq('slug', slug)
          .limit(3);
        setRelatedAlbums(related ?? []);
      }

      setLoading(false);
    })();
  }, [slug, organizationId]);

  const openLightbox = useCallback((index: number) => setLightboxIndex(index), []);
  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const prevItem = useCallback(() => setLightboxIndex(i => i !== null ? (i - 1 + media.length) % media.length : null), [media.length]);
  const nextItem = useCallback(() => setLightboxIndex(i => i !== null ? (i + 1) % media.length : null), [media.length]);

  if (loading) {
    return (
      <AppLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-teal-500/30 border-t-teal-400 animate-spin" />
        </div>
      </AppLayout>
    );
  }

  if (!album) {
    return (
      <AppLayout>
        <div className="min-h-screen flex flex-col items-center justify-center gap-4">
          <p className="text-white/40 font-body">{t('gallery.notFound')}</p>
          <Link href={localePath('/galerijen', locale)} className="text-teal-400 font-body text-sm hover:text-teal-300 transition-colors">
            {t('gallery.backToGalleries')}
          </Link>
        </div>
      </AppLayout>
    );
  }

  // Masonry-like layout: split items into 3 columns
  const cols: MediaItem[][] = [[], [], []];
  media.forEach((item, i) => cols[i % 3].push(item));

  return (
    <AppLayout>
      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <Lightbox
            items={media}
            index={lightboxIndex}
            onClose={closeLightbox}
            onPrev={prevItem}
            onNext={nextItem}
            t={t}
          />
        )}
      </AnimatePresence>

      {/* ── Hero ── */}
      <section className="relative flex flex-col overflow-hidden" style={{ height: 'clamp(420px, 60svh, 700px)' }}>
        {album.cover_image && (
          <Image
            src={album.cover_image}
            alt={album.title}
            fill
            sizes="100vw"
            className="object-cover object-center"
            priority
            style={{ opacity: 0.28 }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#030508]/85 via-[#040710]/60 to-[#080a0e]" />
        <motion.div
          className="absolute inset-0"
          animate={{ opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          style={{ background: 'radial-gradient(ellipse at 50% 100%, rgba(20,184,166,0.08) 0%, transparent 55%)' }}
        />

        {/* Back nav */}
        <div className="absolute top-0 left-0 right-0 z-30 pt-24 px-5 sm:px-10">
          <Link href={localePath('/galerijen', locale)} className="inline-flex items-center gap-2 text-white/40 hover:text-white/80 text-sm font-body transition-colors duration-200 group">
            <motion.span className="inline-flex" whileHover={{ x: -3 }} transition={{ duration: 0.2 }}>
              <ArrowLeft className="w-4 h-4" />
            </motion.span>
            {t('gallery.galleries')}
          </Link>
        </div>

        {/* Hero content */}
        <motion.div
          className="relative z-20 flex flex-col justify-end h-full pb-14 px-5 sm:px-10 max-w-5xl mx-auto w-full"
        >
          <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="max-w-2xl">
            <motion.div variants={fadeInUp} className="flex items-center gap-2 mb-4">
              {album.category && (
                <span className="text-[11px] font-medium px-3 py-1.5 rounded-lg border backdrop-blur-sm font-body text-teal-400 border-teal-500/25 bg-teal-500/8">
                  {t(CATEGORY_KEYS[album.category] ?? 'gallery.catOther')}
                </span>
              )}
              {media.length > 0 && (
                <span className="text-[11px] font-medium px-3 py-1.5 rounded-lg border backdrop-blur-sm font-body text-white/35 border-white/12 bg-white/[0.04]">
                  {media.length} {t('gallery.itemsSuffix')}
                </span>
              )}
            </motion.div>
            <motion.h1
              variants={fadeInUp}
              className="font-heading font-bold text-white mb-4"
              style={{ fontSize: 'clamp(1.8rem, 5vw, 3.5rem)', lineHeight: 1.08, letterSpacing: '-0.025em' }}
            >
              {album.title}
            </motion.h1>
            {album.description && (
              <motion.p variants={fadeInUp} className="text-white/45 font-body leading-relaxed max-w-lg" style={{ fontSize: 'clamp(0.9rem, 2vw, 1rem)' }}>
                {album.description}
              </motion.p>
            )}
          </motion.div>
        </motion.div>

        <div className="absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-[#080a0e] to-transparent pointer-events-none z-10" />
      </section>

      {/* ── Media Grid ── */}
      <section className="relative bg-[#080a0e] py-14">
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 50% 30%, rgba(20,184,166,0.03) 0%, transparent 60%)' }} />

        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          {media.length === 0 ? (
            <div className="flex flex-col items-center py-24 text-center">
              <div className="w-14 h-14 rounded-2xl bg-white/[0.04] border border-white/8 flex items-center justify-center mb-4">
                <Images className="w-6 h-6 text-white/20" />
              </div>
              <p className="text-white/25 font-body text-sm">{t('gallery.emptyMedia')}</p>
            </div>
          ) : (
            <>
              {/* Desktop: masonry 3 cols */}
              <div className="hidden sm:grid grid-cols-3 gap-3">
                {cols.map((col, ci) => (
                  <div key={ci} className="flex flex-col gap-3">
                    {col.map((item) => {
                      const globalIndex = media.indexOf(item);
                      const thumb = item.type === 'video' ? item.thumbnail_url : item.file_url;
                      return (
                        <motion.button
                          key={item.id}
                          initial={{ opacity: 0, y: 16 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={viewportOnce}
                          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                          onClick={() => openLightbox(globalIndex)}
                          className="group relative rounded-xl overflow-hidden bg-white/[0.025] border border-white/6 hover:border-teal-500/25 transition-all duration-500 focus:outline-none"
                        >
                          {thumb ? (
                            <Image
                              src={thumb}
                              alt={item.alt_text ?? item.title ?? ''}
                              width={600}
                              height={400}
                              className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                          ) : (
                            <div className="w-full bg-white/[0.03] flex items-center justify-center" style={{ aspectRatio: '4/3' }}>
                              <Images className="w-8 h-8 text-white/15" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors duration-500" />
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            {item.type === 'video' ? (
                              <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                                <Play className="w-4 h-4 text-white fill-white" strokeWidth={0} />
                              </div>
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                                <ZoomIn className="w-4 h-4 text-white" />
                              </div>
                            )}
                          </div>
                          {item.type === 'video' && (
                            <div className="absolute top-2 right-2">
                              <span className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-lg bg-black/50 text-white/70 backdrop-blur-sm font-body">
                                <Play className="w-2.5 h-2.5 fill-current" strokeWidth={0} />
                                {t('gallery.videoBadge')}
                              </span>
                            </div>
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* Mobile: single column */}
              <div className="sm:hidden flex flex-col gap-3">
                {media.map((item, i) => {
                  const thumb = item.type === 'video' ? item.thumbnail_url : item.file_url;
                  return (
                    <motion.button
                      key={item.id}
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={viewportOnce}
                      transition={{ duration: 0.5, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
                      onClick={() => openLightbox(i)}
                      className="group relative rounded-xl overflow-hidden bg-white/[0.025] border border-white/6 focus:outline-none"
                    >
                      {thumb ? (
                        <Image
                          src={thumb}
                          alt={item.alt_text ?? item.title ?? ''}
                          width={800}
                          height={600}
                          className="w-full h-auto object-cover"
                        />
                      ) : (
                        <div className="w-full bg-white/[0.03] flex items-center justify-center" style={{ aspectRatio: '4/3' }}>
                          <Images className="w-8 h-8 text-white/15" />
                        </div>
                      )}
                      {item.type === 'video' && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-12 h-12 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center">
                            <Play className="w-5 h-5 text-white fill-white" strokeWidth={0} />
                          </div>
                        </div>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </section>

      {/* ── Related albums ── */}
      {relatedAlbums.length > 0 && (
        <section className="relative bg-[#080a0e] py-16">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="max-w-xs mx-auto h-px bg-gradient-to-r from-transparent via-white/6 to-transparent mb-14" />
            <div className="flex items-center gap-3 mb-8">
              <div className="h-px w-8 bg-teal-500/35" />
              <span className="text-xs font-medium tracking-[0.22em] uppercase text-teal-400/45 font-body">{t('gallery.relatedHeading')}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {relatedAlbums.map((rel, i) => (
                <motion.div
                  key={rel.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={viewportOnce}
                  transition={{ duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link href={localePath(`/galerijen/${rel.slug}`, locale)} className="group block relative rounded-xl overflow-hidden bg-white/[0.025] border border-white/6 hover:border-white/12 transition-all duration-500" style={{ aspectRatio: '4/3' }}>
                    {rel.cover_image ? (
                      <Image
                        src={rel.cover_image}
                        alt={rel.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 33vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Images className="w-8 h-8 text-white/10" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#040608]/80 via-transparent to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <h3 className="font-heading font-semibold text-white text-sm group-hover:text-teal-100 transition-colors line-clamp-2" style={{ lineHeight: 1.3 }}>
                        {rel.title}
                      </h3>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}
    </AppLayout>
  );
}
