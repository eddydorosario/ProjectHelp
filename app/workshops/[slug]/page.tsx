'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import AppLayout from '@/components/layout/AppLayout';
import PageWrapper from '@/components/layout/PageWrapper';
import { supabase } from '@/lib/supabase';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { localePath } from '@/lib/i18n/config';
import { fadeInUp, staggerContainer, viewportOnce } from '@/lib/animations';
import {
  Calendar, MapPin, Clock, Users, ArrowLeft, ExternalLink,
  Building2, ChevronLeft, ChevronRight, X, Quote, ArrowRight,
  MessageCircle,
} from 'lucide-react';

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

interface Workshop {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  full_description: string | null;
  cover_image: string | null;
  gallery_images: string[];
  workshop_type: string | null;
  workshop_date: string | null;
  city: string | null;
  location: string | null;
  duration_minutes: number | null;
  target_audience: string | null;
  age_group: string | null;
  participants_count: number | null;
  category: string | null;
  partner_name: string | null;
  partner_names: string[];
  impact_quote: string | null;
  impact_quote_author: string | null;
  impact_result: string | null;
  stat_1_number: string | null;
  stat_1_label: string | null;
  stat_2_number: string | null;
  stat_2_label: string | null;
  stat_3_number: string | null;
  stat_3_label: string | null;
  video_url: string | null;
  cta_text: string | null;
  cta_link: string | null;
  featured: boolean;
  published: boolean;
}

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

function formatDate(d: string | null) {
  if (!d) return null;
  try { return new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d)); }
  catch { return d; }
}

// ─────────────────────────────────────────────────────────────
// Lightbox
// ─────────────────────────────────────────────────────────────

function GalleryLightbox({ images, initial, onClose }: { images: string[]; initial: number; onClose: () => void }) {
  const [current, setCurrent] = useState(initial);
  const prev = () => setCurrent(i => Math.max(0, i - 1));
  const next = () => setCurrent(i => Math.min(images.length - 1, i + 1));

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <>
      <motion.div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div className="fixed inset-0 z-[101] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <button onClick={onClose} className="absolute top-5 right-5 w-10 h-10 rounded-xl bg-white/8 border border-white/12 flex items-center justify-center text-white/70 hover:text-white transition-colors z-10">
          <X className="w-5 h-5" />
        </button>
        <button onClick={prev} disabled={current === 0} className="absolute left-5 w-10 h-10 rounded-xl bg-white/8 border border-white/12 flex items-center justify-center text-white/70 hover:text-white disabled:opacity-20 transition-colors z-10">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button onClick={next} disabled={current === images.length - 1} className="absolute right-20 w-10 h-10 rounded-xl bg-white/8 border border-white/12 flex items-center justify-center text-white/70 hover:text-white disabled:opacity-20 transition-colors z-10">
          <ChevronRight className="w-5 h-5" />
        </button>
        <motion.img
          key={current}
          src={images[current]}
          alt=""
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25 }}
          className="max-w-4xl w-full max-h-[80vh] object-contain rounded-2xl"
        />
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-1.5">
          {images.map((_, i) => (
            <button key={i} onClick={() => setCurrent(i)} className={`w-1.5 h-1.5 rounded-full transition-all ${i === current ? 'bg-white scale-125' : 'bg-white/25'}`} />
          ))}
        </div>
      </motion.div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────

export default function WorkshopDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, organizationId, locale } = usePublicLocale();
  const [workshop, setWorkshop]         = useState<Workshop | null>(null);
  const [related, setRelated]           = useState<Workshop[]>([]);
  const [loading, setLoading]           = useState(true);
  const [notFound, setNotFound]         = useState(false);
  const [lightboxIdx, setLightboxIdx]   = useState<number | null>(null);

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY       = useTransform(scrollYProgress, [0, 1], ['0%', '25%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  useEffect(() => {
    (async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase.from('workshops') as any)
        .select('*')
        .eq('slug', slug)
        .eq('published', true)
        .eq('organization_id', organizationId)
        .maybeSingle();
      if (error || !data) { setNotFound(true); setLoading(false); return; }
      setWorkshop(data as Workshop);

      // Fetch related (same category, different slug)
      if (data.category) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data: rel } = await (supabase.from('workshops') as any)
          .select('id,title,slug,short_description,cover_image,category,workshop_type,city,workshop_date')
          .eq('published', true)
          .eq('organization_id', organizationId)
          .eq('category', data.category)
          .neq('slug', slug)
          .limit(3);
        setRelated((rel as Workshop[]) ?? []);
      }
      setLoading(false);
    })();
  }, [slug, organizationId]);

  if (loading) {
    return (
      <AppLayout>
        <PageWrapper>
          <div className="min-h-screen flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-teal-500/30 border-t-teal-500 rounded-full animate-spin" />
          </div>
        </PageWrapper>
      </AppLayout>
    );
  }

  if (notFound || !workshop) {
    return (
      <AppLayout>
        <PageWrapper>
          <div className="min-h-[80vh] flex items-center justify-center px-5">
            <div className="text-center max-w-sm">
              <p className="text-white/30 font-body text-sm mb-6">{t('workshopDetail.notFound')}</p>
              <Link href={localePath('/groei', locale)} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/10 text-white/50 text-sm hover:text-white hover:border-white/20 transition-all">
                <ArrowLeft className="w-4 h-4" />{t('workshopDetail.backToWorkshops')}
              </Link>
            </div>
          </div>
        </PageWrapper>
      </AppLayout>
    );
  }

  const gallery      = workshop.gallery_images ?? [];
  const formattedDate = formatDate(workshop.workshop_date);
  const bodyText     = workshop.full_description || workshop.description;

  // Build stats array (only filled entries)
  const stats = [
    { num: workshop.stat_1_number, label: workshop.stat_1_label },
    { num: workshop.stat_2_number, label: workshop.stat_2_label },
    { num: workshop.stat_3_number, label: workshop.stat_3_label },
  ].filter(s => s.num && s.label);

  // Build partners array (combine legacy + new)
  const allPartners = [
    ...(workshop.partner_names ?? []),
    ...(workshop.partner_name && !(workshop.partner_names ?? []).includes(workshop.partner_name) ? [workshop.partner_name] : []),
  ];

  return (
    <AppLayout>
      <PageWrapper>

        {/* ── Cinematic Hero ── */}
        <section ref={heroRef} className="relative overflow-hidden" style={{ height: 'clamp(480px, 72svh, 820px)' }}>
          {workshop.cover_image ? (
            <motion.div className="absolute inset-0" style={{ y: heroY }}>
              <img src={workshop.cover_image} alt={workshop.title} className="w-full h-full object-cover object-center opacity-35" />
            </motion.div>
          ) : (
            <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(20,184,166,0.12) 0%, transparent 60%)' }} />
          )}
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(5,7,9,0.25) 0%, rgba(5,7,9,0.45) 35%, rgba(5,7,9,0.88) 78%, #050709 100%)' }} />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, rgba(5,7,9,0.6) 0%, transparent 55%)' }} />

          <motion.div
            className="absolute inset-0 flex flex-col justify-end px-5 sm:px-10 lg:px-16 pb-12 sm:pb-20 max-w-5xl"
            style={{ opacity: heroOpacity }}
          >
            <motion.div variants={staggerContainer} initial="hidden" animate="visible">
              <motion.div variants={fadeInUp}>
                <Link href={localePath('/groei', locale)} className="inline-flex items-center gap-1.5 text-xs text-white/38 hover:text-white/70 font-body mb-6 transition-colors group">
                  <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
                  {t('workshopDetail.allWorkshops')}
                </Link>
              </motion.div>

              <motion.div variants={fadeInUp} className="flex items-center flex-wrap gap-2 mb-5">
                {workshop.workshop_type && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-3 py-1.5 rounded-lg border backdrop-blur-sm font-body text-teal-400 border-teal-500/25 bg-teal-500/8">
                    {workshop.workshop_type}
                  </span>
                )}
                {workshop.category && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-3 py-1.5 rounded-lg border backdrop-blur-sm font-body text-white/45 border-white/12 bg-white/5">
                    {workshop.category}
                  </span>
                )}
              </motion.div>

              <motion.h1
                variants={fadeInUp}
                className="font-heading font-bold text-white mb-4"
                style={{ fontSize: 'clamp(2rem, 6vw, 4.2rem)', lineHeight: 1.07, letterSpacing: '-0.03em' }}
              >
                {workshop.title}
              </motion.h1>

              {workshop.short_description && (
                <motion.p variants={fadeInUp} className="text-white/55 font-body leading-relaxed max-w-xl mb-6" style={{ fontSize: 'clamp(0.95rem, 2vw, 1.1rem)' }}>
                  {workshop.short_description}
                </motion.p>
              )}

              {/* Meta pills */}
              <motion.div variants={fadeInUp} className="flex flex-wrap gap-2">
                {formattedDate && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.06] border border-white/10 text-xs text-white/55 font-body">
                    <Calendar className="w-3 h-3" />{formattedDate}
                  </span>
                )}
                {(workshop.city || workshop.location) && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.06] border border-white/10 text-xs text-white/55 font-body">
                    <MapPin className="w-3 h-3" />{workshop.city || workshop.location}
                  </span>
                )}
                {workshop.duration_minutes && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.06] border border-white/10 text-xs text-white/55 font-body">
                    <Clock className="w-3 h-3" />{workshop.duration_minutes} {t('workshopDetail.min')}
                  </span>
                )}
                {(workshop.age_group || workshop.target_audience) && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.06] border border-white/10 text-xs text-white/55 font-body">
                    <Users className="w-3 h-3" />{workshop.age_group || workshop.target_audience}
                  </span>
                )}
                {workshop.participants_count != null && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-500/[0.07] border border-teal-500/15 text-xs text-teal-400/80 font-body">
                    <Users className="w-3 h-3" />{workshop.participants_count} {t('workshopDetail.participants')}
                  </span>
                )}
              </motion.div>
            </motion.div>
          </motion.div>
        </section>

        {/* ── Stats bar ── */}
        {stats.length > 0 && (
          <section className="relative border-y border-white/6 overflow-hidden">
            <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(20,184,166,0.04) 0%, transparent 70%)' }} />
            <div className="max-w-4xl mx-auto px-5 sm:px-10 py-10">
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={viewportOnce}
                className="grid grid-cols-3 gap-6"
              >
                {stats.map((s, i) => (
                  <motion.div key={i} variants={fadeInUp} className="text-center">
                    <div
                      className="font-heading font-bold text-teal-400 mb-1"
                      style={{ fontSize: 'clamp(1.8rem, 5vw, 3rem)', lineHeight: 1 }}
                    >
                      {s.num}
                    </div>
                    <div className="text-xs text-white/40 font-body uppercase tracking-[0.15em]">{s.label}</div>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </section>
        )}

        {/* ── Body ── */}
        <div className="max-w-5xl mx-auto px-5 sm:px-10 lg:px-16 py-16 space-y-20">

          {/* Main content + sidebar */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-12 lg:gap-16">

            {/* ── Left column ── */}
            <div className="space-y-16">

              {/* Body text */}
              {bodyText && (
                <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce}>
                  <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-6">
                    <div className="h-px w-8 bg-teal-500/40" />
                    <span className="text-xs font-medium tracking-[0.2em] uppercase text-teal-400/70 font-body">{t('workshopDetail.aboutHeading')}</span>
                  </motion.div>
                  <motion.div variants={fadeInUp} className="font-body text-white/65 leading-[1.8] space-y-4" style={{ fontSize: 'clamp(0.95rem, 2vw, 1.05rem)' }}>
                    {bodyText.split('\n\n').map((para, i) => <p key={i}>{para}</p>)}
                  </motion.div>
                </motion.div>
              )}

              {/* Gallery */}
              {gallery.length > 0 && (
                <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce}>
                  <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-6">
                    <div className="h-px w-8 bg-teal-500/40" />
                    <span className="text-xs font-medium tracking-[0.2em] uppercase text-teal-400/70 font-body">{t('workshopDetail.galleryHeading')}</span>
                  </motion.div>
                  <motion.div variants={fadeInUp} className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {gallery.map((src, i) => (
                      <button
                        key={i}
                        onClick={() => setLightboxIdx(i)}
                        className="relative rounded-xl overflow-hidden border border-white/8 hover:border-teal-500/30 transition-all group aspect-[4/3]"
                      >
                        <img src={src} alt="" className="w-full h-full object-cover opacity-55 group-hover:opacity-80 group-hover:scale-[1.04] transition-all duration-500" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    ))}
                  </motion.div>
                </motion.div>
              )}

              {/* Impact quote */}
              {workshop.impact_quote && (
                <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce}>
                  <motion.div variants={fadeInUp}>
                    <div
                      className="relative rounded-2xl p-8 overflow-hidden"
                      style={{ background: 'linear-gradient(135deg, rgba(20,184,166,0.06) 0%, rgba(13,148,136,0.03) 100%)', border: '1px solid rgba(20,184,166,0.12)' }}
                    >
                      <div className="absolute top-5 left-6 opacity-15">
                        <Quote className="w-10 h-10 text-teal-400" />
                      </div>
                      <blockquote className="relative z-10 font-body text-white/75 leading-[1.85] italic" style={{ fontSize: 'clamp(1rem, 2.2vw, 1.15rem)' }}>
                        &ldquo;{workshop.impact_quote}&rdquo;
                      </blockquote>
                      {workshop.impact_quote_author && (
                        <cite className="block mt-5 text-xs font-body text-teal-400/65 not-italic font-medium tracking-[0.1em]">
                          — {workshop.impact_quote_author}
                        </cite>
                      )}
                    </div>
                  </motion.div>
                </motion.div>
              )}

              {/* Impact result */}
              {workshop.impact_result && (
                <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce}>
                  <motion.div variants={fadeInUp}>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="h-px w-8 bg-teal-500/40" />
                      <span className="text-xs font-medium tracking-[0.2em] uppercase text-teal-400/70 font-body">{t('workshopDetail.resultHeading')}</span>
                    </div>
                    <p className="font-body text-white/60 leading-relaxed" style={{ fontSize: 'clamp(0.95rem, 2vw, 1.05rem)' }}>
                      {workshop.impact_result}
                    </p>
                  </motion.div>
                </motion.div>
              )}

              {/* Video */}
              {workshop.video_url && (
                <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce}>
                  <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-5">
                    <div className="h-px w-8 bg-teal-500/40" />
                    <span className="text-xs font-medium tracking-[0.2em] uppercase text-teal-400/70 font-body">{t('workshopDetail.videoHeading')}</span>
                  </motion.div>
                  <motion.div variants={fadeInUp} className="rounded-2xl overflow-hidden border border-white/8 aspect-video">
                    <iframe
                      src={workshop.video_url}
                      title={workshop.title}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </motion.div>
                </motion.div>
              )}

              {/* Partners section */}
              {allPartners.length > 0 && (
                <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce}>
                  <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-6">
                    <div className="h-px w-8 bg-teal-500/40" />
                    <span className="text-xs font-medium tracking-[0.2em] uppercase text-teal-400/70 font-body">
                      {allPartners.length === 1 ? t('workshopDetail.partnerSingle') : t('workshopDetail.partnerPlural')}
                    </span>
                  </motion.div>
                  <motion.div variants={fadeInUp} className="flex flex-wrap gap-3">
                    {allPartners.map((p, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2.5 px-4 py-3 rounded-2xl border border-white/8 bg-white/[0.025]"
                      >
                        <Building2 className="w-4 h-4 text-teal-400/45 flex-shrink-0" />
                        <span className="font-body text-white/65 text-sm font-medium">{p}</span>
                      </div>
                    ))}
                  </motion.div>
                </motion.div>
              )}
            </div>

            {/* ── Sidebar ── */}
            <motion.aside
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={viewportOnce}
              className="space-y-5 lg:sticky lg:top-24 lg:self-start"
            >
              {/* Info card */}
              <motion.div
                variants={fadeInUp}
                className="rounded-2xl border border-teal-500/15 p-5 space-y-4"
                style={{ background: 'linear-gradient(160deg, rgba(10,20,18,0.98) 0%, rgba(8,14,12,1) 100%)' }}
              >
                <p className="text-xs font-medium tracking-[0.15em] uppercase text-teal-400/50 font-body">{t('workshopDetail.infoHeading')}</p>
                {formattedDate && (
                  <div className="flex items-start gap-3">
                    <Calendar className="w-4 h-4 text-teal-400/50 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-[10px] text-white/28 font-body uppercase tracking-wider mb-0.5">{t('workshopDetail.dateLabel')}</p>
                      <p className="text-white/75 font-body text-sm">{formattedDate}</p>
                    </div>
                  </div>
                )}
                {(workshop.city || workshop.location) && (
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-teal-400/50 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-[10px] text-white/28 font-body uppercase tracking-wider mb-0.5">{t('workshopDetail.locationLabel')}</p>
                      <p className="text-white/75 font-body text-sm">{[workshop.city, workshop.location].filter(Boolean).join(' · ')}</p>
                    </div>
                  </div>
                )}
                {workshop.duration_minutes && (
                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-teal-400/50 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-[10px] text-white/28 font-body uppercase tracking-wider mb-0.5">{t('workshopDetail.durationLabel')}</p>
                      <p className="text-white/75 font-body text-sm">{workshop.duration_minutes} {t('workshopDetail.minutes')}</p>
                    </div>
                  </div>
                )}
                {(workshop.age_group || workshop.target_audience) && (
                  <div className="flex items-start gap-3">
                    <Users className="w-4 h-4 text-teal-400/50 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-[10px] text-white/28 font-body uppercase tracking-wider mb-0.5">{t('workshopDetail.targetGroup')}</p>
                      <p className="text-white/75 font-body text-sm">{workshop.age_group || workshop.target_audience}</p>
                    </div>
                  </div>
                )}
                {workshop.participants_count != null && (
                  <div className="flex items-start gap-3">
                    <Users className="w-4 h-4 text-teal-400/50 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-[10px] text-white/28 font-body uppercase tracking-wider mb-0.5">{t('workshopDetail.participantsLabel')}</p>
                      <p className="text-white/75 font-body text-sm">{workshop.participants_count}</p>
                    </div>
                  </div>
                )}
              </motion.div>

              {/* CTA card */}
              <motion.div
                variants={fadeInUp}
                className="rounded-2xl p-5 space-y-3"
                style={{
                  background: 'linear-gradient(135deg, rgba(20,184,166,0.08) 0%, rgba(13,148,136,0.04) 100%)',
                  border: '1px solid rgba(20,184,166,0.15)',
                }}
              >
                <p className="text-white/50 font-body text-sm leading-relaxed">
                  {t('workshopDetail.ctaBody')}
                </p>
                {workshop.cta_link ? (
                  <a
                    href={workshop.cta_link}
                    target={workshop.cta_link.startsWith('mailto') ? undefined : '_blank'}
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-3 px-5 rounded-xl bg-gradient-to-r from-teal-700 to-teal-600 hover:from-teal-600 hover:to-teal-500 text-white text-sm font-semibold transition-all"
                  >
                    {workshop.cta_text || t('workshopDetail.ctaButton')}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <Link
                    href={localePath('/contact', locale)}
                    className="flex items-center justify-center gap-2 w-full py-3 px-5 rounded-xl bg-gradient-to-r from-teal-700 to-teal-600 hover:from-teal-600 hover:to-teal-500 text-white text-sm font-semibold transition-all"
                  >
                    {workshop.cta_text || t('workshopDetail.ctaButton')}
                  </Link>
                )}
              </motion.div>
            </motion.aside>
          </div>

          {/* ── Related workshops ── */}
          {related.length > 0 && (
            <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce} className="border-t border-white/6 pt-16">
              <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-10">
                <div className="h-px w-8 bg-teal-500/40" />
                <span className="text-xs font-medium tracking-[0.2em] uppercase text-teal-400/70 font-body">{t('workshopDetail.relatedHeading')}</span>
              </motion.div>
              <motion.div variants={staggerContainer} className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {related.map((w) => (
                  <motion.div key={w.id} variants={fadeInUp}>
                    <Link href={localePath(`/workshops/${w.slug}`, locale)} className="group block rounded-2xl overflow-hidden border border-white/7 bg-white/[0.02] hover:border-teal-500/20 transition-all duration-300 hover:bg-white/[0.04]">
                      {w.cover_image ? (
                        <div className="relative overflow-hidden aspect-[16/9]">
                          <img src={w.cover_image} alt={w.title} className="w-full h-full object-cover opacity-45 group-hover:opacity-65 group-hover:scale-[1.03] transition-all duration-500" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                        </div>
                      ) : (
                        <div className="aspect-[16/9] bg-teal-500/5 border-b border-white/6 flex items-center justify-center">
                          <div className="w-8 h-8 rounded-xl bg-teal-500/10 border border-teal-500/15 flex items-center justify-center">
                            <MessageCircle className="w-4 h-4 text-teal-400/40" />
                          </div>
                        </div>
                      )}
                      <div className="p-4">
                        {w.workshop_type && (
                          <span className="text-[10px] font-medium text-teal-400/55 font-body uppercase tracking-wider">{w.workshop_type}</span>
                        )}
                        <h3 className="font-heading font-semibold text-white text-sm mt-1 mb-1 group-hover:text-teal-100 transition-colors line-clamp-2">{w.title}</h3>
                        {w.city && <p className="text-xs text-white/28 font-body flex items-center gap-1"><MapPin className="w-3 h-3" />{w.city}</p>}
                        <div className="flex items-center gap-1 mt-3 text-xs font-semibold text-teal-400/65 group-hover:text-teal-300 transition-colors">
                          {t('workshopDetail.viewWorkshop')} <ArrowRight className="w-3 h-3" />
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          )}

          {/* ── Workshop request CTA ── */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="border-t border-white/6 pt-16"
          >
            <div
              className="relative rounded-2xl p-8 sm:p-12 overflow-hidden"
              style={{ background: 'linear-gradient(135deg, rgba(20,184,166,0.06) 0%, rgba(8,10,14,1) 100%)', border: '1px solid rgba(20,184,166,0.12)' }}
            >
              <motion.div
                className="absolute inset-0 pointer-events-none"
                style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(20,184,166,0.07) 0%, transparent 65%)' }}
                animate={{ scale: [1, 1.04, 1], opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
              />
              <div className="relative z-10 text-center max-w-xl mx-auto">
                <motion.h2 variants={fadeInUp} className="font-heading font-bold text-white mb-4" style={{ fontSize: 'clamp(1.5rem, 4vw, 2.4rem)', letterSpacing: '-0.02em' }}>
                  {t('workshopDetail.bottomCtaHeading')}
                </motion.h2>
                <motion.p variants={fadeInUp} className="text-white/45 font-body text-sm leading-relaxed mb-8">
                  {t('workshopDetail.bottomCtaBody')}
                </motion.p>
                <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Link
                    href={localePath('/contact', locale)}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-teal-700 to-teal-600 hover:from-teal-600 hover:to-teal-500 text-white text-sm font-semibold transition-all"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {t('workshopDetail.bottomCtaPrimary')}
                  </Link>
                  <Link
                    href={localePath('/groei', locale)}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl border border-white/10 text-white/55 text-sm hover:text-white hover:border-white/20 transition-all"
                  >
                    {t('workshopDetail.bottomCtaSecondary')}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </motion.div>
              </div>
            </div>
          </motion.div>

          {/* ── Back link ── */}
          <motion.div variants={fadeInUp} initial="hidden" whileInView="visible" viewport={viewportOnce}>
            <Link href={localePath('/groei', locale)} className="inline-flex items-center gap-2 text-sm text-white/30 hover:text-white/65 font-body transition-colors group">
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
              {t('workshopDetail.backToAll')}
            </Link>
          </motion.div>
        </div>

        {/* Lightbox */}
        <AnimatePresence>
          {lightboxIdx !== null && (
            <GalleryLightbox images={gallery} initial={lightboxIdx} onClose={() => setLightboxIdx(null)} />
          )}
        </AnimatePresence>
      </PageWrapper>
    </AppLayout>
  );
}
