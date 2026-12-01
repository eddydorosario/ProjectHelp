'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import SectionContainer from '@/components/layout/SectionContainer';
import { staggerContainer, fadeInUp, viewportOnce } from '@/lib/animations';
import { CalendarDays, MapPin, ArrowRight, Users, Ticket } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { LOCALE_LANG_TAG, localePath } from '@/lib/i18n/config';

interface EventRow {
  id: string;
  title: string;
  title_en?: string | null;
  short_description_en?: string | null;
  slug: string;
  short_description: string | null;
  cover_image: string | null;
  city: string | null;
  location_name: string | null;
  start_date: string | null;
  max_participants: number | null;
  featured: boolean;
  event_type: string | null;
  price_cents: number | null;
}

interface EventCardLabels {
  featured: string;
  free: string;
  fullyBooked: string;
  view: string;
  full: string;
  soon: string;
}

function fmtDate(iso: string | null, langTag: string, fallback: string) {
  if (!iso) return fallback;
  try {
    return new Intl.DateTimeFormat(langTag, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));
  } catch { return iso; }
}

function fmtTime(iso: string | null, langTag: string) {
  if (!iso) return null;
  try {
    return new Intl.DateTimeFormat(langTag, { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  } catch { return null; }
}

const EVENT_TYPE_KEYS: Record<string, string> = {
  workshop: 'eventsPreview.typeWorkshop',
  event: 'eventsPreview.typeEvent',
  training: 'eventsPreview.typeTraining',
  webinar: 'eventsPreview.typeWebinar',
  seminar: 'eventsPreview.typeSeminar',
  meetup: 'eventsPreview.typeMeetup',
};

function EventCard({ event, registrationCount, labels, langTag, t, locale }: {
  event: EventRow;
  registrationCount: number;
  labels: EventCardLabels;
  langTag: string;
  t: (key: string) => string;
  locale: string;
}) {
  const spots = event.max_participants != null ? event.max_participants - registrationCount : null;
  const isFull = spots !== null && spots <= 0;
  const almostFull = spots !== null && spots > 0 && spots <= 5;
  const isFree = !event.price_cents || event.price_cents === 0;

  return (
    <Link href={localePath(`/events/${event.slug}`, locale)} className="group block h-full">
      <div className="relative h-full rounded-2xl overflow-hidden border border-white/6 hover:border-ember-500/20 transition-all duration-500 flex flex-col"
        style={{ background: 'linear-gradient(160deg, rgba(12,14,22,0.98) 0%, rgba(8,10,17,1) 100%)' }}
      >
        {/* Cover */}
        <div className="relative overflow-hidden" style={{ aspectRatio: '16/9' }}>
          {event.cover_image ? (
            <>
              <Image src={event.cover_image} alt={event.title} fill sizes="(max-width:640px) 100vw, 50vw"
                className="object-cover opacity-55 group-hover:opacity-70 transition-opacity duration-500 group-hover:scale-[1.03] transition-transform" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080a0e] via-transparent to-transparent" />
            </>
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#0d1520] to-[#060810] flex items-center justify-center">
              <CalendarDays className="w-10 h-10 text-white/8" />
            </div>
          )}

          {/* Badges */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
            {event.featured && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-lg bg-amber-500/20 border border-amber-500/30 text-amber-300 font-body backdrop-blur-sm">
                {labels.featured}
              </span>
            )}
            {event.event_type && EVENT_TYPE_KEYS[event.event_type] && (
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-lg bg-sky-500/15 border border-sky-500/25 text-sky-300 font-body backdrop-blur-sm">
                {t(EVENT_TYPE_KEYS[event.event_type])}
              </span>
            )}
            {isFree && (
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-500/25 text-emerald-300 font-body backdrop-blur-sm">
                {labels.free}
              </span>
            )}
          </div>

          {isFull && (
            <div className="absolute top-3 right-3">
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-lg bg-rose-500/20 border border-rose-500/30 text-rose-300 font-body backdrop-blur-sm">
                {labels.fullyBooked}
              </span>
            </div>
          )}
          {almostFull && !isFull && (
            <div className="absolute top-3 right-3">
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-lg bg-amber-500/20 border border-amber-500/30 text-amber-300 font-body backdrop-blur-sm">
                {spots}
              </span>
            </div>
          )}

          {/* Hover glow */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at 50% 80%, rgba(249,115,22,0.12) 0%, transparent 60%)' }} />
        </div>

        {/* Content */}
        <div className="flex flex-col flex-1 p-5">
          {event.start_date && (
            <div className="flex items-center gap-1.5 text-[11px] text-ember-400/80 font-body font-medium mb-2.5">
              <CalendarDays className="w-3 h-3 flex-shrink-0" />
              <span>{fmtDate(event.start_date, langTag, labels.soon)}</span>
              {fmtTime(event.start_date, langTag) && (
                <><span className="text-white/15">·</span><span className="text-white/35">{fmtTime(event.start_date, langTag)}</span></>
              )}
            </div>
          )}

          <h3 className="font-heading font-bold text-white/90 text-base leading-snug mb-2 group-hover:text-white transition-colors duration-300">
            {event.title}
          </h3>

          {event.short_description && (
            <p className="text-white/38 font-body text-sm leading-relaxed line-clamp-2 mb-4 flex-1">
              {event.short_description}
            </p>
          )}

          <div className="flex items-center justify-between mt-auto pt-3 border-t border-white/5">
            <div className="flex items-center gap-3">
              {(event.city || event.location_name) && (
                <span className="flex items-center gap-1 text-[11px] text-white/28 font-body">
                  <MapPin className="w-3 h-3 flex-shrink-0" />
                  {event.city ?? event.location_name}
                </span>
              )}
              {spots !== null && !isFull && (
                <span className="flex items-center gap-1 text-[11px] text-white/22 font-body">
                  <Users className="w-3 h-3 flex-shrink-0" />{spots}
                </span>
              )}
            </div>
            <span className={`text-[11px] font-medium font-body flex items-center gap-1 transition-all duration-200 ${isFull ? 'text-white/18' : 'text-ember-400 group-hover:gap-1.5'}`}>
              {isFull ? labels.full : labels.view}
              {!isFull && <ArrowRight className="w-3 h-3" />}
            </span>
          </div>
        </div>

        {/* Border glow on hover */}
        <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
          style={{ boxShadow: '0 0 0 1px rgba(249,115,22,0.18) inset, 0 12px 50px rgba(249,115,22,0.06)' }} />
      </div>
    </Link>
  );
}

export default function EventsPreview() {
  const [events, setEvents] = useState<EventRow[]>([]);
  const [regCounts, setRegCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const { t, locale, organizationId } = usePublicLocale();
  const langTag = LOCALE_LANG_TAG[locale];
  const isEnglish = locale === 'en';

  const cardLabels: EventCardLabels = {
    featured:    t('home.events.featured'),
    free:        t('home.events.free'),
    fullyBooked: t('home.events.fullyBooked'),
    view:        t('home.events.view'),
    full:        t('home.events.full'),
    soon:        t('home.events.soon'),
  };

  useEffect(() => {
    (async () => {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const sb = supabase as any;
        let query = sb
          .from('events')
          .select('id,title,slug,short_description,cover_image,city,location_name,start_date,max_participants,featured,event_type,price_cents' + (isEnglish ? ',title_en,short_description_en' : ''))
          .eq('published', true)
          .eq('organization_id', organizationId)
          .order('featured', { ascending: false })
          .order('start_date', { ascending: true, nullsFirst: false });
        if (isEnglish) query = query.not('title_en', 'is', null).neq('title_en', '');
        const { data } = await query
          .limit(4);

        const rows: EventRow[] = data ?? [];
        const list = isEnglish
          ? rows.filter(event => event.title_en?.trim()).map(event => ({
              ...event,
              title: event.title_en!.trim(),
              short_description: event.short_description_en?.trim() || null,
            }))
          : rows;
        setEvents(list);

        if (list.length > 0) {
          const { data: regData } = await sb
            .from('event_registrations')
            .select('event_id')
            .in('event_id', list.map((e: EventRow) => e.id))
            .eq('status', 'confirmed');
          const counts: Record<string, number> = {};
          for (const r of (regData ?? [])) counts[r.event_id] = (counts[r.event_id] ?? 0) + 1;
          setRegCounts(counts);
        }
      } catch {
        // Silently fail — hide section if events can't load
      } finally {
        setLoading(false);
      }
    })();
  }, [organizationId, isEnglish]);

  if (!loading && events.length === 0 && locale !== 'nl' && !isEnglish) return null;

  return (
    <SectionContainer className="relative">
      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(249,115,22,0.04) 0%, transparent 55%)' }} />

      <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce} className="mb-10">
        <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-4">
          <div className="h-px w-8 bg-ember-500/50" />
          <span className="text-xs font-medium tracking-[0.2em] uppercase text-ember-400/60 font-body">
            {t('home.events.label')}
          </span>
        </motion.div>
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <motion.h2 variants={fadeInUp} className="font-heading font-bold text-white"
            style={{ fontSize: 'clamp(1.8rem, 5vw, 3.2rem)', lineHeight: 1.1, letterSpacing: '-0.025em' }}
          >
            {t('home.events.headline1')}{' '}
            <span style={{ background: 'linear-gradient(135deg, #f97316 0%, #fb923c 50%, #fbbf24 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              {t('home.events.headline2')}
            </span>
          </motion.h2>
          <motion.div variants={fadeInUp}>
            <Link href={localePath('/events', locale)} className="inline-flex items-center gap-2 text-sm font-medium text-ember-400/70 hover:text-ember-300 transition-colors group">
              {t('home.events.viewAll')}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </motion.div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {[0, 1].map(i => (
            <div key={i} className="rounded-2xl border border-white/5 bg-white/[0.02] animate-pulse" style={{ aspectRatio: '4/3' }} />
          ))}
        </div>
      ) : events.length > 0 && (
        <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce}
          className="grid grid-cols-1 sm:grid-cols-2 gap-5"
        >
          {events.map(ev => (
            <motion.div key={ev.id} variants={fadeInUp}>
              <EventCard event={ev} registrationCount={regCounts[ev.id] ?? 0} labels={cardLabels} langTag={langTag} t={t} locale={locale} />
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Bottom CTA */}
      <motion.div variants={fadeInUp} initial="hidden" whileInView="visible" viewport={viewportOnce} className="mt-8 flex justify-center">
        <Link href={localePath('/events', locale)}
          className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-xl border border-white/8 bg-white/[0.03] text-white/50 hover:text-white/80 hover:border-ember-500/25 hover:bg-ember-500/5 text-sm font-body transition-all duration-300"
        >
          <Ticket className="w-4 h-4" />
          {t('home.events.cta')}
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </motion.div>
    </SectionContainer>
  );
}
