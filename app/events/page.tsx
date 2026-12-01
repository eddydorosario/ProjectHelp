'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import AppLayout from '@/components/layout/AppLayout';
import { supabase } from '@/lib/supabase';
import { staggerContainer, fadeInUp, viewportOnce } from '@/lib/animations';
import { CalendarDays, MapPin, Users, ArrowRight, Sparkles } from 'lucide-react';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { localePath } from '@/lib/i18n/config';

interface Event {
  id: string;
  title: string;
  title_en?: string | null;
  slug: string;
  short_description: string | null;
  short_description_en?: string | null;
  cover_image: string | null;
  city: string | null;
  location_name: string | null;
  start_date: string | null;
  end_date: string | null;
  max_participants: number | null;
  reservations_enabled: boolean;
  featured: boolean;
}

function formatDate(iso: string | null, locale: string) {
  if (!iso) return null;
  try {
    return new Intl.DateTimeFormat(locale, {
      weekday: 'short', day: 'numeric', month: 'long', year: 'numeric',
    }).format(new Date(iso));
  } catch { return iso; }
}

function formatTime(iso: string | null, locale: string) {
  if (!iso) return null;
  try {
    return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  } catch { return null; }
}

function EventCard({ event, index, registrationCounts, locale, T }: {
  event: Event; index: number; registrationCounts: Record<string, number>; locale: string;
  T: {
    featured: string; full: string; spotsLeft: (n: number) => string; free: (n: number) => string;
    view: string; fullShort: string;
  };
}) {
  const taken = registrationCounts[event.id] ?? 0;
  const spots = event.max_participants != null ? event.max_participants - taken : null;
  const full = spots !== null && spots <= 0;
  const almostFull = spots !== null && spots > 0 && spots <= 5;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewportOnce}
      transition={{ duration: 0.55, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link href={localePath(`/events/${event.slug}`, locale)} className="group block h-full">
        <div className="relative h-full rounded-2xl border border-white/6 bg-white/[0.02] overflow-hidden hover:border-white/12 transition-all duration-500 flex flex-col">

          {/* Cover image */}
          <div className="relative overflow-hidden" style={{ aspectRatio: '16/9' }}>
            {event.cover_image ? (
              <Image
                src={event.cover_image}
                alt={event.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-[#0d1520] to-[#060810] flex items-center justify-center">
                <CalendarDays className="w-10 h-10 text-white/10" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

            {event.featured && (
              <div className="absolute top-3 left-3">
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-500/30 text-amber-300 backdrop-blur-sm font-body">
                  <Sparkles className="w-2.5 h-2.5" />
                  {T.featured}
                </span>
              </div>
            )}

            {full && (
              <div className="absolute top-3 right-3">
                <span className="text-[10px] font-medium px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-500/30 text-rose-300 backdrop-blur-sm font-body">
                  {T.full}
                </span>
              </div>
            )}
            {almostFull && !full && (
              <div className="absolute top-3 right-3">
                <span className="text-[10px] font-medium px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-500/30 text-amber-300 backdrop-blur-sm font-body">
                  {T.spotsLeft(spots ?? 0)}
                </span>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex flex-col flex-1 p-5">
            {/* Date */}
            {event.start_date && (
              <div className="flex items-center gap-2 text-xs text-ember-400 font-body font-medium mb-3">
                <CalendarDays className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{formatDate(event.start_date, locale)}</span>
                {formatTime(event.start_date, locale) && (
                  <span className="text-white/25">·</span>
                )}
                {formatTime(event.start_date, locale) && (
                  <span className="text-white/40">{formatTime(event.start_date, locale)}</span>
                )}
              </div>
            )}

            <h3 className="font-heading font-bold text-white text-base leading-snug mb-2 group-hover:text-ember-100 transition-colors duration-300">
              {event.title}
            </h3>

            {event.short_description && (
              <p className="text-white/40 font-body text-sm leading-relaxed line-clamp-2 mb-4 flex-1">
                {event.short_description}
              </p>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between mt-auto pt-3 border-t border-white/5">
              <div className="flex items-center gap-3">
                {(event.city || event.location_name) && (
                  <span className="flex items-center gap-1.5 text-xs text-white/30 font-body">
                    <MapPin className="w-3 h-3 flex-shrink-0" />
                    {event.city ?? event.location_name}
                  </span>
                )}
                {spots !== null && !full && (
                  <span className="flex items-center gap-1.5 text-xs text-white/25 font-body">
                    <Users className="w-3 h-3 flex-shrink-0" />
                    {spots} {T.free(spots ?? 0)}
                  </span>
                )}
              </div>
              <span className={`text-xs font-medium font-body flex items-center gap-1 transition-all duration-300 ${full ? 'text-white/20' : 'text-ember-400 group-hover:gap-2'}`}>
                {full ? T.fullShort : T.view}
                {!full && <ArrowRight className="w-3 h-3" />}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [registrationCounts, setRegistrationCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const { organizationId, locale } = usePublicLocale();
  const isEn = locale === 'en';

  const T = isEn
    ? {
        heroKicker: 'Agenda',
        heroSub: 'Upcoming workshops, trainings and live events by Project HELP. Reserve your spot.',
        emptyTitle: 'No events planned',
        emptyText: 'Come back later for upcoming workshops and events.',
        featured: 'Featured',
        full: 'Fully booked',
        spotsLeft: (n: number) => `${n} spots left`,
        free: () => 'free',
        view: 'View',
        fullShort: 'Full',
        allEvents: 'All events',
        featuredEvents: 'Featured events',
      }
    : {
        heroKicker: 'Agenda',
        heroSub: 'Komende workshops, trainingen en live evenementen van Project HELP. Reserveer jouw plek.',
        emptyTitle: 'Geen evenementen gepland',
        emptyText: 'Kom later terug voor komende workshops en events.',
        featured: 'Uitgelicht',
        full: 'Volgeboekt',
        spotsLeft: (n: number) => `Nog ${n} plekken`,
        free: () => 'vrij',
        view: 'Bekijk',
        fullShort: 'Vol',
        allEvents: 'Alle events',
        featuredEvents: 'Uitgelichte events',
      };

  useEffect(() => {
    (async () => {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const sb = supabase as any;
        const baseCols = 'id,title,slug,short_description,cover_image,city,location_name,start_date,end_date,max_participants,reservations_enabled,featured';
        let res = await sb
          .from('events')
          .select(`${baseCols},title_en,short_description_en`)
          .eq('published', true)
          .eq('organization_id', organizationId)
          .order('start_date', { ascending: true, nullsFirst: false });
        // English columns not migrated yet — retry with base columns only
        if (res.error) {
          res = await sb
            .from('events')
            .select(baseCols)
            .eq('published', true)
            .eq('organization_id', organizationId)
            .order('start_date', { ascending: true, nullsFirst: false });
        }
        const eventsData = res.data;

        const list: Event[] = ((eventsData ?? []) as Event[])
          // English pages exclude untranslated events entirely (no Dutch fallback)
          .filter((e) => locale !== 'en' || Boolean((e.title_en ?? '').trim()))
          .map((e) => locale === 'en'
            ? { ...e, title: e.title_en!.trim(), short_description: (e.short_description_en ?? e.short_description) }
            : e,
          );
        setEvents(list);

        if (list.length > 0) {
          const ids = list.map(e => e.id);
          const { data: regData } = await sb
            .from('event_registrations')
            .select('event_id')
            .in('event_id', ids)
            .eq('status', 'confirmed');

          const counts: Record<string, number> = {};
          for (const r of (regData ?? [])) {
            counts[r.event_id] = (counts[r.event_id] ?? 0) + 1;
          }
          setRegistrationCounts(counts);
        }
      } catch {
        // Silently fail — show empty state
      } finally {
        setLoading(false);
      }
    })();
  }, [organizationId, locale]);

  const featured = events.filter(e => e.featured);
  const regular = events.filter(e => !e.featured);

  return (
    <AppLayout>
      {/* ── Hero ── */}
      <section className="relative overflow-hidden pt-36 pb-20 sm:pt-44 sm:pb-28">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(249,115,22,0.07) 0%, transparent 60%)' }}
        />
        <div className="max-w-5xl mx-auto px-5 sm:px-8 relative z-10">
          <motion.div variants={staggerContainer} initial="hidden" animate="visible">
            <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-6">
              <div className="h-px w-8 bg-ember-500/50" />
              <span className="text-xs font-medium tracking-[0.22em] uppercase text-ember-400/60 font-body">{T.heroKicker}</span>
            </motion.div>
            <motion.h1
              variants={fadeInUp}
              className="font-heading font-bold text-white mb-5"
              style={{ fontSize: 'clamp(2.2rem, 6vw, 4.5rem)', lineHeight: 1.05, letterSpacing: '-0.03em' }}
            >
              Events &{' '}
              <span className="text-transparent bg-clip-text" style={{ backgroundImage: 'linear-gradient(135deg, #f97316, #fb923c)' }}>
                Workshops
              </span>
            </motion.h1>
            <motion.p variants={fadeInUp} className="text-white/40 font-body leading-relaxed max-w-xl" style={{ fontSize: 'clamp(1rem, 2vw, 1.125rem)' }}>
              {T.heroSub}
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* ── Content ── */}
      <section className="relative bg-[#080a0e] pb-24">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">

          {loading ? (
            <div className="flex items-center justify-center py-32">
              <div className="w-8 h-8 rounded-full border-2 border-ember-500/30 border-t-ember-400 animate-spin" />
            </div>
          ) : events.length === 0 ? (
            <div className="flex flex-col items-center py-32 text-center">
              <div className="w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/6 flex items-center justify-center mb-4">
                <CalendarDays className="w-6 h-6 text-white/15" />
              </div>
              <p className="text-white/30 font-heading font-semibold text-base mb-1">{T.emptyTitle}</p>
              <p className="text-white/18 font-body text-sm">{T.emptyText}</p>
            </div>
          ) : (
            <>
              {/* Featured */}
              {featured.length > 0 && (
                <div className="mb-14">
                  <div className="flex items-center gap-3 mb-7">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-xs font-medium tracking-[0.18em] uppercase text-white/30 font-body">{T.featuredEvents}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {featured.map((e, i) => (
                      <EventCard key={e.id} event={e} index={i} registrationCounts={registrationCounts} locale={locale} T={T} />
                    ))}
                  </div>
                </div>
              )}

              {/* Regular grid */}
              {regular.length > 0 && (
                <div>
                  {featured.length > 0 && (
                    <div className="flex items-center gap-3 mb-7">
                      <CalendarDays className="w-3.5 h-3.5 text-white/25" />
                      <span className="text-xs font-medium tracking-[0.18em] uppercase text-white/25 font-body">{T.allEvents}</span>
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {regular.map((e, i) => (
                      <EventCard key={e.id} event={e} index={i} registrationCounts={registrationCounts} locale={locale} T={T} />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </AppLayout>
  );
}
