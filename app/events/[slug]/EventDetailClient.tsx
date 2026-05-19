'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import AppLayout from '@/components/layout/AppLayout';
import { supabase } from '@/lib/supabase';
import {
  CalendarDays, MapPin, Users, ArrowLeft, ExternalLink,
  Share2, Check, Loader as Loader2, CircleAlert as AlertCircle,
  Phone, Mail, User, ChevronRight,
  MessageCircle, Link2, Ticket,
} from 'lucide-react';

export interface EventFull {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  short_description: string | null;
  cover_image: string | null;
  city: string | null;
  location_name: string | null;
  location_address: string | null;
  google_maps_url: string | null;
  start_date: string | null;
  end_date: string | null;
  max_participants: number | null;
  reservations_enabled: boolean;
  featured: boolean;
  gallery_images: string[];
  video_url: string | null;
  event_type: string | null;
  price_cents: number | null;
  age_group: string | null;
}

// ─── Helpers ───────────────────────────────────────────────────

const viewportOnce = { once: true, margin: '-40px' };

function fmtDate(iso: string | null) {
  if (!iso) return null;
  return new Intl.DateTimeFormat('nl-NL', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  }).format(new Date(iso));
}

function fmtTime(iso: string | null) {
  if (!iso) return null;
  return new Intl.DateTimeFormat('nl-NL', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
}

function fmtPrice(cents: number | null) {
  if (!cents || cents === 0) return 'Gratis';
  return new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' }).format(cents / 100);
}

const EVENT_TYPE_LABELS: Record<string, string> = {
  workshop: 'Workshop',
  event: 'Evenement',
  training: 'Training',
  webinar: 'Webinar',
  seminar: 'Seminar',
  meetup: 'Meetup',
};

// ─── Badge strip ────────────────────────────────────────────────

function BadgeStrip({ event, spotsLeft }: { event: EventFull; spotsLeft: number | null }) {
  const badges: { label: string; color: string }[] = [];

  if (event.event_type && EVENT_TYPE_LABELS[event.event_type]) {
    badges.push({ label: EVENT_TYPE_LABELS[event.event_type], color: 'ocean' });
  }

  if (!event.price_cents || event.price_cents === 0) {
    badges.push({ label: 'Gratis', color: 'emerald' });
  } else {
    badges.push({ label: fmtPrice(event.price_cents), color: 'amber' });
  }

  if (event.age_group) {
    badges.push({ label: event.age_group, color: 'neutral' });
  }

  if (spotsLeft !== null && spotsLeft > 0 && spotsLeft <= 10) {
    badges.push({ label: `Nog ${spotsLeft} plekken`, color: 'amber' });
  }

  if (!badges.length) return null;

  const colorMap: Record<string, string> = {
    ocean:   'bg-sky-500/10 border-sky-500/25 text-sky-300',
    emerald: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300',
    amber:   'bg-amber-500/10 border-amber-500/25 text-amber-300',
    neutral: 'bg-white/[0.06] border-white/12 text-white/45',
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {badges.map(b => (
        <span
          key={b.label}
          className={`inline-flex items-center text-[11px] font-medium px-2.5 py-1 rounded-lg border backdrop-blur-sm font-body ${colorMap[b.color]}`}
        >
          {b.label}
        </span>
      ))}
    </div>
  );
}

// ─── Share section ──────────────────────────────────────────────

function ShareSection({ title, slug }: { title: string; slug: string }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window !== 'undefined' ? `${window.location.origin}/events/${slug}` : `/events/${slug}`;
  const waUrl = `https://wa.me/?text=${encodeURIComponent(`${title} — ${url}`)}`;
  const twUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="p-5 rounded-2xl border border-white/6 bg-white/[0.02]">
      <p className="text-xs font-medium text-white/25 uppercase tracking-[0.18em] font-body mb-4">Deel dit event</p>
      <div className="grid grid-cols-3 gap-2">
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center gap-2 py-3.5 px-2 rounded-xl border border-white/8 bg-white/[0.02] hover:bg-emerald-500/8 hover:border-emerald-500/20 transition-all duration-200 group"
        >
          <div className="w-8 h-8 rounded-lg bg-emerald-500/12 border border-emerald-500/18 flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors">
            <MessageCircle className="w-4 h-4 text-emerald-400" />
          </div>
          <span className="text-[11px] text-white/30 font-body group-hover:text-white/55 transition-colors">WhatsApp</span>
        </a>
        <a
          href={twUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center gap-2 py-3.5 px-2 rounded-xl border border-white/8 bg-white/[0.02] hover:bg-sky-500/8 hover:border-sky-500/20 transition-all duration-200 group"
        >
          <div className="w-8 h-8 rounded-lg bg-sky-500/12 border border-sky-500/18 flex items-center justify-center group-hover:bg-sky-500/20 transition-colors">
            <Share2 className="w-4 h-4 text-sky-400" />
          </div>
          <span className="text-[11px] text-white/30 font-body group-hover:text-white/55 transition-colors">X / Twitter</span>
        </a>
        <button
          onClick={copy}
          className="flex flex-col items-center gap-2 py-3.5 px-2 rounded-xl border border-white/8 bg-white/[0.02] hover:bg-white/[0.05] transition-all duration-200 group"
        >
          <div className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-all duration-200 ${copied ? 'bg-emerald-500/15 border-emerald-500/25' : 'bg-white/[0.04] border-white/10 group-hover:bg-white/[0.08]'}`}>
            {copied
              ? <Check className="w-4 h-4 text-emerald-400" />
              : <Link2 className="w-4 h-4 text-white/30 group-hover:text-white/55 transition-colors" />
            }
          </div>
          <span className={`text-[11px] font-body transition-colors ${copied ? 'text-emerald-400' : 'text-white/30 group-hover:text-white/55'}`}>
            {copied ? 'Gekopieerd!' : 'Kopieer'}
          </span>
        </button>
      </div>
    </div>
  );
}

// ─── Reservation form ───────────────────────────────────────────

interface RegFormProps {
  eventId: string;
  eventTitle: string;
  spotsLeft: number | null;
  onSuccess: () => void;
}

function ReservationForm({ eventId, eventTitle, spotsLeft, onSuccess }: RegFormProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const full = spotsLeft !== null && spotsLeft <= 0;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;
    setState('sending');
    setErrorMsg('');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from('event_registrations').insert({
      event_id: eventId,
      full_name: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim() || null,
      status: 'confirmed',
    });

    if (error) {
      const dup = error.message?.includes('unique') || error.code === '23505';
      setErrorMsg(dup ? 'Je bent al ingeschreven voor dit event.' : 'Er ging iets mis. Probeer het opnieuw.');
      setState('error');
    } else {
      setState('success');
      onSuccess();
    }
  };

  if (state === 'success') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-8 px-4"
      >
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.08, type: 'spring', stiffness: 220 }}
          className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center mx-auto mb-4"
        >
          <Check className="w-7 h-7 text-emerald-400" />
        </motion.div>
        <h3 className="font-heading font-bold text-white text-lg mb-2">Plek gereserveerd!</h3>
        <p className="text-white/40 font-body text-sm leading-relaxed max-w-xs mx-auto">
          Aanmelding ontvangen voor{' '}
          <strong className="text-white/65">{eventTitle}</strong>. Tot snel!
        </p>
      </motion.div>
    );
  }

  if (full) {
    return (
      <div className="text-center py-8 px-4">
        <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto mb-3">
          <Users className="w-5 h-5 text-rose-400" />
        </div>
        <p className="text-white/45 font-body text-sm font-medium">Dit event is volgeboekt.</p>
        <p className="text-white/20 font-body text-xs mt-1">Kom later terug voor nieuwe data.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="relative">
        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 pointer-events-none" />
        <input
          type="text"
          required
          value={fullName}
          onChange={e => setFullName(e.target.value)}
          placeholder="Volledige naam"
          className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.05] border border-white/8 text-white/90 placeholder:text-white/20 text-sm font-body outline-none focus:border-ember-500/40 focus:bg-white/[0.07] transition-all duration-200"
        />
      </div>

      <div className="relative">
        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 pointer-events-none" />
        <input
          type="email"
          required
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="E-mailadres"
          className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.05] border border-white/8 text-white/90 placeholder:text-white/20 text-sm font-body outline-none focus:border-ember-500/40 focus:bg-white/[0.07] transition-all duration-200"
        />
      </div>

      <div className="relative">
        <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 pointer-events-none" />
        <input
          type="tel"
          value={phone}
          onChange={e => setPhone(e.target.value)}
          placeholder="Telefoonnummer (optioneel)"
          className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.05] border border-white/8 text-white/90 placeholder:text-white/20 text-sm font-body outline-none focus:border-ember-500/40 focus:bg-white/[0.07] transition-all duration-200"
        />
      </div>

      <AnimatePresence>
        {state === 'error' && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-start gap-2 text-rose-400 text-xs font-body bg-rose-500/8 border border-rose-500/15 rounded-xl px-3 py-2.5"
          >
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
            {errorMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {spotsLeft !== null && spotsLeft <= 5 && spotsLeft > 0 && (
        <p className="text-amber-400/70 text-xs font-body flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block flex-shrink-0" />
          Nog {spotsLeft} {spotsLeft === 1 ? 'plek' : 'plekken'} beschikbaar
        </p>
      )}

      <button
        type="submit"
        disabled={state === 'sending'}
        className="w-full py-3.5 rounded-xl font-semibold text-sm text-white transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60 hover:brightness-110 active:scale-[0.98]"
        style={{ background: 'linear-gradient(135deg, #c2410c 0%, #ea580c 50%, #f97316 100%)' }}
      >
        {state === 'sending'
          ? <><Loader2 className="w-4 h-4 animate-spin" /> Bezig…</>
          : <><Ticket className="w-4 h-4" /> Reserveer jouw plek</>
        }
      </button>

      <p className="text-white/15 text-[11px] font-body text-center">
        Gratis aanmelden · Geen verplichtingen
      </p>
    </form>
  );
}

// ─── Sidebar ────────────────────────────────────────────────────

function EventSidebar({
  event,
  registrationCount,
  spotsLeft,
  isFull,
  onRegistrationSuccess,
}: {
  event: EventFull;
  registrationCount: number;
  spotsLeft: number | null;
  isFull: boolean;
  onRegistrationSuccess: () => void;
}) {
  const pct = event.max_participants != null && event.max_participants > 0
    ? Math.min(100, Math.round((registrationCount / event.max_participants) * 100))
    : 0;

  return (
    <div className="space-y-4">
      {/* Info + reservation card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={viewportOnce}
        transition={{ duration: 0.5 }}
        className="rounded-2xl border border-white/8 overflow-hidden"
        style={{ background: 'linear-gradient(160deg, rgba(14,17,28,0.95) 0%, rgba(10,12,20,0.98) 100%)' }}
      >
        <div className="h-px bg-gradient-to-r from-transparent via-ember-500/40 to-transparent" />

        <div className="p-5 space-y-4">
          {/* Date */}
          {event.start_date && (
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-ember-500/12 border border-ember-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <CalendarDays className="w-4 h-4 text-ember-400" />
              </div>
              <div>
                <p className="text-white/75 font-body text-sm font-medium leading-snug">{fmtDate(event.start_date)}</p>
                <div className="flex items-center gap-1.5 mt-0.5 text-xs text-white/30 font-body flex-wrap">
                  {fmtTime(event.start_date) && <span>{fmtTime(event.start_date)} uur</span>}
                  {event.end_date && fmtTime(event.end_date) && fmtTime(event.end_date) !== fmtTime(event.start_date) && (
                    <><span className="text-white/15">–</span><span>{fmtTime(event.end_date)} uur</span></>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Location */}
          {(event.city || event.location_name) && (
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/8 flex items-center justify-center flex-shrink-0 mt-0.5">
                <MapPin className="w-4 h-4 text-white/28" />
              </div>
              <div className="min-w-0">
                {event.location_name && (
                  <p className="text-white/60 font-body text-sm leading-snug">{event.location_name}</p>
                )}
                {event.city && (
                  <p className="text-white/28 font-body text-xs mt-0.5">{event.city}</p>
                )}
                {event.google_maps_url && (
                  <a
                    href={event.google_maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-ember-400/60 hover:text-ember-400 font-body mt-1.5 transition-colors"
                  >
                    <ExternalLink className="w-2.5 h-2.5" />
                    Open in Maps
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Capacity */}
          {event.max_participants != null && (
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/8 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Users className="w-4 h-4 text-white/28" />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`font-body text-sm font-medium ${isFull ? 'text-rose-400' : spotsLeft !== null && spotsLeft <= 5 ? 'text-amber-400' : 'text-white/60'}`}>
                  {isFull ? 'Volgeboekt' : `${spotsLeft} van ${event.max_participants} vrij`}
                </p>
                <div className="mt-2 h-1.5 rounded-full bg-white/6 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{
                      background: isFull
                        ? '#f43f5e'
                        : spotsLeft !== null && spotsLeft <= 5
                          ? 'linear-gradient(90deg, #d97706, #f59e0b)'
                          : 'linear-gradient(90deg, #c2410c, #f97316)',
                    }}
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
                <p className="text-[10px] text-white/18 font-body mt-1">{registrationCount} ingeschreven</p>
              </div>
            </div>
          )}

          {/* Free badge */}
          {(!event.price_cents || event.price_cents === 0) && (
            <div className="pt-1">
              <span className="inline-flex items-center text-[11px] font-medium px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-body">
                Gratis evenement
              </span>
            </div>
          )}
        </div>

        {/* Registration form */}
        {event.reservations_enabled && (
          <>
            <div className="h-px bg-white/5" />
            <div className="px-5 py-5">
              <p className="text-[11px] font-medium text-white/25 uppercase tracking-[0.18em] font-body mb-4">
                {isFull ? 'Inschrijvingen gesloten' : 'Reserveer jouw plek'}
              </p>
              <ReservationForm
                eventId={event.id}
                eventTitle={event.title}
                spotsLeft={spotsLeft}
                onSuccess={onRegistrationSuccess}
              />
            </div>
          </>
        )}
      </motion.div>

      {/* Share */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={viewportOnce}
        transition={{ duration: 0.45, delay: 0.08 }}
      >
        <ShareSection title={event.title} slug={event.slug} />
      </motion.div>
    </div>
  );
}

// ─── Main client component ──────────────────────────────────────

export default function EventDetailClient() {
  const params = useParams();
  const slug = params?.slug as string;

  const [event, setEvent] = useState<EventFull | null | 'loading'>('loading');
  const [registrationCount, setRegistrationCount] = useState(0);
  const [notFound404, setNotFound404] = useState(false);

  const loadCounts = useCallback(async (id: string) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { count } = await (supabase as any)
      .from('event_registrations')
      .select('id', { count: 'exact', head: true })
      .eq('event_id', id)
      .eq('status', 'confirmed');
    setRegistrationCount(count ?? 0);
  }, []);

  useEffect(() => {
    if (!slug) return;
    (async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data } = await (supabase as any)
        .from('events')
        .select('*')
        .eq('slug', slug)
        .eq('published', true)
        .maybeSingle();

      if (!data) { setNotFound404(true); setEvent(null); return; }
      setEvent(data);
      await loadCounts(data.id);
    })();
  }, [slug, loadCounts]);

  if (notFound404) return notFound();

  if (event === 'loading') {
    return (
      <AppLayout>
        <div className="min-h-screen flex items-center justify-center bg-[#080a0e]">
          <div className="w-8 h-8 rounded-full border-2 border-ember-500/30 border-t-ember-400 animate-spin" />
        </div>
      </AppLayout>
    );
  }

  if (!event) return null;

  const spotsLeft = event.max_participants != null ? event.max_participants - registrationCount : null;
  const isFull = spotsLeft !== null && spotsLeft <= 0;
  const gallery: string[] = Array.isArray(event.gallery_images) ? event.gallery_images : [];

  return (
    <AppLayout>
      {/* ── Cinematic hero ── */}
      <section className="relative flex flex-col overflow-hidden" style={{ height: 'clamp(520px, 72svh, 860px)' }}>

        {event.cover_image ? (
          <Image
            src={event.cover_image}
            alt={event.title}
            fill
            sizes="100vw"
            className="object-cover object-center"
            priority
            style={{ opacity: 0.50 }}
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(160deg, #04060a 0%, #06091a 50%, #080a0e 100%)' }}
          />
        )}

        {/* Gradient: lighter touch, more image visible */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#080a0e] via-[#080a0e]/55 to-[#080a0e]/12" />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 25% 65%, rgba(249,115,22,0.10) 0%, transparent 55%)' }}
        />

        {/* Back nav */}
        <div className="absolute top-0 left-0 right-0 z-20 pt-24 px-5 sm:px-10">
          <Link
            href="/events"
            className="inline-flex items-center gap-2 text-white/40 hover:text-white/80 text-sm font-body transition-colors duration-200 group"
          >
            <motion.span className="inline-flex" whileHover={{ x: -3 }} transition={{ duration: 0.2 }}>
              <ArrowLeft className="w-4 h-4" />
            </motion.span>
            Events
          </Link>
        </div>

        {/* Hero text */}
        <div className="relative z-10 flex flex-col justify-end h-full pb-14 sm:pb-20 px-5 sm:px-10 max-w-5xl mx-auto w-full">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl"
          >
            {/* Badges */}
            <div className="mb-4">
              <BadgeStrip event={event} spotsLeft={spotsLeft} />
            </div>

            {/* Date */}
            {event.start_date && (
              <div className="flex items-center gap-2 text-ember-400 text-sm font-body font-medium mb-3">
                <CalendarDays className="w-4 h-4 flex-shrink-0" />
                <span>{fmtDate(event.start_date)}</span>
                {fmtTime(event.start_date) && (
                  <>
                    <span className="text-white/20">·</span>
                    <span className="text-white/45">{fmtTime(event.start_date)} uur</span>
                  </>
                )}
              </div>
            )}

            {/* Title */}
            <h1
              className="font-heading font-bold text-white mb-4"
              style={{
                fontSize: 'clamp(1.9rem, 5.5vw, 3.8rem)',
                lineHeight: 1.06,
                letterSpacing: '-0.03em',
                textShadow: '0 2px 32px rgba(0,0,0,0.55), 0 1px 4px rgba(0,0,0,0.35)',
              }}
            >
              {event.title}
            </h1>

            {/* Location pill */}
            {(event.city || event.location_name) && (
              <div className="flex items-center gap-2 text-white/38 text-sm font-body">
                <MapPin className="w-3.5 h-3.5 text-white/22 flex-shrink-0" />
                {event.location_name && <span>{event.location_name}</span>}
                {event.location_name && event.city && <span className="text-white/15">·</span>}
                {event.city && <span>{event.city}</span>}
              </div>
            )}
          </motion.div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-[#080a0e] to-transparent pointer-events-none z-10" />
      </section>

      {/* ── Body ── */}
      <section className="bg-[#080a0e] relative pb-24">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(249,115,22,0.04) 0%, transparent 45%)' }}
        />

        <div className="max-w-5xl mx-auto px-5 sm:px-8 pt-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-10 xl:gap-14">

            {/* ── Left ── */}
            <div className="space-y-10 min-w-0">

              {/* Short description pull-quote */}
              {event.short_description && (
                <p className="text-white/65 font-body text-lg leading-relaxed border-l-2 border-ember-500/35 pl-5">
                  {event.short_description}
                </p>
              )}

              {/* Full description */}
              {event.description && (
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={viewportOnce}
                  transition={{ duration: 0.6 }}
                >
                  <h2 className="font-heading font-bold text-white text-xl mb-5">Over dit event</h2>
                  <div className="space-y-4">
                    {event.description.split('\n').filter(Boolean).map((para, i) => (
                      <p key={i} className="text-white/50 font-body text-base leading-[1.78]">
                        {para}
                      </p>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Location detail */}
              {(event.location_name || event.location_address || event.google_maps_url) && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={viewportOnce}
                  transition={{ duration: 0.5 }}
                  className="p-5 rounded-2xl border border-white/6 bg-white/[0.02] flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/8 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4 text-ember-400/60" />
                  </div>
                  <div className="min-w-0">
                    {event.location_name && (
                      <p className="font-body font-semibold text-white/72 text-sm">{event.location_name}</p>
                    )}
                    {event.location_address && (
                      <p className="font-body text-white/35 text-xs mt-0.5">{event.location_address}</p>
                    )}
                    {event.city && (
                      <p className="font-body text-white/25 text-xs">{event.city}</p>
                    )}
                    {event.google_maps_url && (
                      <a
                        href={event.google_maps_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-ember-400 hover:text-ember-300 font-body mt-3 transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" />
                        Bekijk op Google Maps
                        <ChevronRight className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </motion.div>
              )}

              {/* Mobile sidebar */}
              <div className="lg:hidden">
                <EventSidebar
                  event={event}
                  registrationCount={registrationCount}
                  spotsLeft={spotsLeft}
                  isFull={isFull}
                  onRegistrationSuccess={() => loadCounts(event.id)}
                />
              </div>

              {/* Gallery */}
              {gallery.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={viewportOnce}
                  transition={{ duration: 0.6 }}
                >
                  <h2 className="font-heading font-bold text-white text-xl mb-5">Foto&apos;s</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {gallery.map((url, i) => (
                      <div
                        key={i}
                        className="relative rounded-xl overflow-hidden group"
                        style={{ aspectRatio: '4/3' }}
                      >
                        <Image
                          src={url}
                          alt=""
                          fill
                          sizes="(max-width: 640px) 50vw, 33vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Video */}
              {event.video_url && (
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={viewportOnce}
                  transition={{ duration: 0.6 }}
                >
                  <h2 className="font-heading font-bold text-white text-xl mb-4">Video</h2>
                  <div className="rounded-2xl overflow-hidden bg-black border border-white/6" style={{ aspectRatio: '16/9' }}>
                    <video src={event.video_url} controls playsInline className="w-full h-full object-contain" />
                  </div>
                </motion.div>
              )}
            </div>

            {/* ── Right sidebar (desktop) ── */}
            <div className="hidden lg:block">
              <div className="lg:sticky lg:top-28">
                <EventSidebar
                  event={event}
                  registrationCount={registrationCount}
                  spotsLeft={spotsLeft}
                  isFull={isFull}
                  onRegistrationSuccess={() => loadCounts(event.id)}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </AppLayout>
  );
}
