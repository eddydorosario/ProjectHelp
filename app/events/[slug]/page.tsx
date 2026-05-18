'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import AppLayout from '@/components/layout/AppLayout';
import { supabase } from '@/lib/supabase';
import { CalendarDays, MapPin, Users, ArrowLeft, ExternalLink, Share2, Check, Loader as Loader2, CircleAlert as AlertCircle, Phone, Mail, User, ChevronRight } from 'lucide-react';

interface EventFull {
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
}

// ─── Helpers ───────────────────────────────────────────────────────────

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

// ─── Share buttons ─────────────────────────────────────────────────────

function ShareBar({ title, slug }: { title: string; slug: string }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window !== 'undefined' ? `${window.location.origin}/events/${slug}` : `/events/${slug}`;
  const wa = `https://wa.me/?text=${encodeURIComponent(`${title} — ${url}`)}`;
  const tw = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-xs text-white/25 font-body mr-1">Delen:</span>
      <a
        href={wa}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-white/10 bg-white/[0.04] text-white/50 hover:text-white/80 hover:border-white/18 transition-all font-body"
      >
        <Share2 className="w-3 h-3" />
        WhatsApp
      </a>
      <a
        href={tw}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-white/10 bg-white/[0.04] text-white/50 hover:text-white/80 hover:border-white/18 transition-all font-body"
      >
        X / Twitter
      </a>
      <button
        onClick={copy}
        className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-white/10 bg-white/[0.04] text-white/50 hover:text-white/80 hover:border-white/18 transition-all font-body"
      >
        {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <ExternalLink className="w-3 h-3" />}
        {copied ? 'Gekopieerd!' : 'Kopieer link'}
      </button>
    </div>
  );
}

// ─── Reservation form ──────────────────────────────────────────────────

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
        className="text-center py-8 px-6"
      >
        <motion.div
          initial={{ scale: 0.5 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
          className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center mx-auto mb-4"
        >
          <Check className="w-6 h-6 text-emerald-400" />
        </motion.div>
        <h3 className="font-heading font-bold text-white text-lg mb-2">Plek gereserveerd!</h3>
        <p className="text-white/40 font-body text-sm leading-relaxed max-w-xs mx-auto">
          We hebben je aanmelding ontvangen voor <strong className="text-white/60">{eventTitle}</strong>. Tot snel!
        </p>
      </motion.div>
    );
  }

  if (full) {
    return (
      <div className="text-center py-8 px-6">
        <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto mb-3">
          <Users className="w-5 h-5 text-rose-400" />
        </div>
        <p className="text-white/50 font-body text-sm">Dit event is volgeboekt.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {/* Name */}
      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-white/40 font-body uppercase tracking-wide">
          Volledige naam <span className="text-ember-400">*</span>
        </label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
          <input
            type="text"
            required
            value={fullName}
            onChange={e => setFullName(e.target.value)}
            placeholder="Jouw naam"
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.05] border border-white/8 text-white placeholder:text-white/20 text-sm font-body outline-none focus:border-ember-500/40 focus:bg-white/[0.07] transition-all"
          />
        </div>
      </div>

      {/* Email */}
      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-white/40 font-body uppercase tracking-wide">
          E-mailadres <span className="text-ember-400">*</span>
        </label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
          <input
            type="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="jouw@email.nl"
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.05] border border-white/8 text-white placeholder:text-white/20 text-sm font-body outline-none focus:border-ember-500/40 focus:bg-white/[0.07] transition-all"
          />
        </div>
      </div>

      {/* Phone */}
      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-white/40 font-body uppercase tracking-wide">
          Telefoonnummer <span className="text-white/20 font-normal normal-case">(optioneel)</span>
        </label>
        <div className="relative">
          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
          <input
            type="tel"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            placeholder="+31 6 …"
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.05] border border-white/8 text-white placeholder:text-white/20 text-sm font-body outline-none focus:border-ember-500/40 focus:bg-white/[0.07] transition-all"
          />
        </div>
      </div>

      {/* Error */}
      <AnimatePresence>
        {state === 'error' && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 text-rose-400 text-xs font-body bg-rose-500/8 border border-rose-500/15 rounded-xl px-3 py-2.5"
          >
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            {errorMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Spots warning */}
      {spotsLeft !== null && spotsLeft <= 5 && spotsLeft > 0 && (
        <p className="text-amber-400/70 text-xs font-body">
          Let op: nog slechts {spotsLeft} {spotsLeft === 1 ? 'plek' : 'plekken'} beschikbaar.
        </p>
      )}

      <button
        type="submit"
        disabled={state === 'sending'}
        className="w-full py-3.5 rounded-xl font-semibold text-sm text-white transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-60"
        style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)' }}
      >
        {state === 'sending' ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Bezig met inschrijven…</>
        ) : (
          <><Check className="w-4 h-4" /> Reserveer mijn plek</>
        )}
      </button>

      <p className="text-white/15 text-xs font-body text-center">
        Door in te schrijven ga je akkoord met onze voorwaarden.
      </p>
    </form>
  );
}

// ─── Main page ─────────────────────────────────────────────────────────

export default function EventDetailPage() {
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
      <section className="relative flex flex-col overflow-hidden" style={{ height: 'clamp(480px, 70svh, 800px)' }}>
        {event.cover_image ? (
          <Image
            src={event.cover_image}
            alt={event.title}
            fill
            sizes="100vw"
            className="object-cover object-center"
            priority
            style={{ opacity: 0.35 }}
          />
        ) : (
          <div className="absolute inset-0" style={{ background: 'linear-gradient(160deg, #04060a 0%, #06091a 50%, #080a0e 100%)' }} />
        )}

        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#080a0e] via-[#080a0e]/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#080a0e]/40 to-transparent" />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 30% 60%, rgba(249,115,22,0.07) 0%, transparent 55%)' }}
        />

        {/* Back nav */}
        <div className="absolute top-0 left-0 right-0 z-20 pt-24 px-5 sm:px-10">
          <Link href="/events" className="inline-flex items-center gap-2 text-white/40 hover:text-white/80 text-sm font-body transition-colors group">
            <motion.span className="inline-flex" whileHover={{ x: -3 }} transition={{ duration: 0.2 }}>
              <ArrowLeft className="w-4 h-4" />
            </motion.span>
            Events
          </Link>
        </div>

        {/* Hero content */}
        <div className="relative z-10 flex flex-col justify-end h-full pb-14 sm:pb-20 px-5 sm:px-10 max-w-5xl mx-auto w-full">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {event.featured && (
              <div className="mb-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-amber-500/25 bg-amber-500/10 text-amber-300 backdrop-blur-sm font-body">
                  Uitgelicht evenement
                </span>
              </div>
            )}

            {event.start_date && (
              <div className="flex items-center gap-2 text-ember-400 text-sm font-body font-medium mb-4">
                <CalendarDays className="w-4 h-4" />
                <span>{fmtDate(event.start_date)}</span>
                {fmtTime(event.start_date) && (
                  <><span className="text-white/20">·</span><span className="text-white/45">{fmtTime(event.start_date)}</span></>
                )}
              </div>
            )}

            <h1
              className="font-heading font-bold text-white mb-4"
              style={{
                fontSize: 'clamp(1.8rem, 5vw, 3.5rem)',
                lineHeight: 1.08,
                letterSpacing: '-0.025em',
                textShadow: '0 2px 24px rgba(0,0,0,0.6)',
              }}
            >
              {event.title}
            </h1>

            {(event.city || event.location_name) && (
              <div className="flex items-center gap-2 text-white/40 text-sm font-body">
                <MapPin className="w-3.5 h-3.5 text-white/25" />
                {event.location_name && <span>{event.location_name}</span>}
                {event.location_name && event.city && <span className="text-white/20">·</span>}
                {event.city && <span>{event.city}</span>}
              </div>
            )}
          </motion.div>
        </div>

        {/* Progress bar */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-white/5" />
      </section>

      {/* ── Body ── */}
      <section className="bg-[#080a0e] relative">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(249,115,22,0.04) 0%, transparent 50%)' }}
        />
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-14 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

            {/* ── Left: content ── */}
            <div className="lg:col-span-2 space-y-10">

              {/* Description */}
              {event.description && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={viewportOnce}
                  transition={{ duration: 0.6 }}
                >
                  <h2 className="font-heading font-bold text-white text-lg mb-4">Over dit event</h2>
                  <div className="prose-custom">
                    {event.description.split('\n').filter(Boolean).map((para, i) => (
                      <p key={i} className="text-white/55 font-body text-base leading-relaxed mb-4">
                        {para}
                      </p>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Location info */}
              {(event.location_name || event.location_address || event.google_maps_url) && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={viewportOnce}
                  transition={{ duration: 0.6, delay: 0.05 }}
                  className="p-5 rounded-2xl border border-white/6 bg-white/[0.025]"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/8 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <MapPin className="w-4 h-4 text-ember-400" />
                    </div>
                    <div className="min-w-0">
                      {event.location_name && (
                        <p className="font-body font-semibold text-white/80 text-sm">{event.location_name}</p>
                      )}
                      {event.location_address && (
                        <p className="font-body text-white/40 text-xs mt-0.5">{event.location_address}</p>
                      )}
                      {event.city && (
                        <p className="font-body text-white/30 text-xs">{event.city}</p>
                      )}
                      {event.google_maps_url && (
                        <a
                          href={event.google_maps_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs text-ember-400 hover:text-ember-300 font-body mt-2 transition-colors"
                        >
                          <ExternalLink className="w-3 h-3" />
                          Open in Google Maps
                          <ChevronRight className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Share */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={viewportOnce}
                transition={{ duration: 0.5 }}
              >
                <ShareBar title={event.title} slug={event.slug} />
              </motion.div>

              {/* Post-event gallery */}
              {gallery.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={viewportOnce}
                  transition={{ duration: 0.6 }}
                >
                  <h2 className="font-heading font-bold text-white text-lg mb-5">Foto's</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {gallery.map((url, i) => (
                      <div key={i} className="relative rounded-xl overflow-hidden" style={{ aspectRatio: '4/3' }}>
                        <Image src={url} alt="" fill sizes="(max-width: 640px) 50vw, 33vw" className="object-cover" />
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Post-event video */}
              {event.video_url && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={viewportOnce}
                  transition={{ duration: 0.6 }}
                >
                  <h2 className="font-heading font-bold text-white text-lg mb-4">Video</h2>
                  <div className="rounded-2xl overflow-hidden bg-black border border-white/6" style={{ aspectRatio: '16/9' }}>
                    <video src={event.video_url} controls playsInline className="w-full h-full object-contain" />
                  </div>
                </motion.div>
              )}
            </div>

            {/* ── Right: sidebar ── */}
            <div className="space-y-5">

              {/* Event info card */}
              <motion.div
                initial={{ opacity: 0, x: 12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={viewportOnce}
                transition={{ duration: 0.55 }}
                className="p-5 rounded-2xl border border-white/8 bg-white/[0.025] space-y-4"
              >
                {event.start_date && (
                  <div className="flex items-start gap-3">
                    <CalendarDays className="w-4 h-4 text-ember-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-white/70 font-body text-sm">{fmtDate(event.start_date)}</p>
                      {fmtTime(event.start_date) && (
                        <p className="text-white/35 font-body text-xs mt-0.5">{fmtTime(event.start_date)} uur</p>
                      )}
                      {event.end_date && fmtTime(event.end_date) !== fmtTime(event.start_date) && (
                        <p className="text-white/25 font-body text-xs">tot {fmtTime(event.end_date)}</p>
                      )}
                    </div>
                  </div>
                )}

                {(event.city || event.location_name) && (
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-white/25 mt-0.5 flex-shrink-0" />
                    <div>
                      {event.location_name && <p className="text-white/60 font-body text-sm">{event.location_name}</p>}
                      {event.city && <p className="text-white/30 font-body text-xs mt-0.5">{event.city}</p>}
                    </div>
                  </div>
                )}

                {event.max_participants != null && (
                  <div className="flex items-start gap-3">
                    <Users className="w-4 h-4 text-white/25 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className={`font-body text-sm font-medium ${isFull ? 'text-rose-400' : spotsLeft !== null && spotsLeft <= 5 ? 'text-amber-400' : 'text-white/60'}`}>
                        {isFull ? 'Volgeboekt' : `${spotsLeft} van ${event.max_participants} plekken vrij`}
                      </p>
                      {!isFull && spotsLeft !== null && (
                        <div className="mt-2 h-1.5 rounded-full bg-white/8 overflow-hidden">
                          <motion.div
                            className="h-full rounded-full"
                            style={{
                              background: spotsLeft <= 5 ? '#f59e0b' : 'linear-gradient(90deg, #ea580c, #f97316)',
                              width: `${Math.round((registrationCount / event.max_participants) * 100)}%`,
                            }}
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.round((registrationCount / event.max_participants) * 100)}%` }}
                            transition={{ duration: 0.8 }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>

              {/* Reservation form */}
              {event.reservations_enabled && (
                <motion.div
                  initial={{ opacity: 0, x: 12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={viewportOnce}
                  transition={{ duration: 0.55, delay: 0.08 }}
                  className="rounded-2xl border border-white/8 bg-white/[0.025] overflow-hidden"
                >
                  <div className="px-5 pt-5 pb-4 border-b border-white/5">
                    <h2 className="font-heading font-bold text-white text-base">Reserveer een plek</h2>
                    {spotsLeft !== null && !isFull && (
                      <p className="text-white/30 font-body text-xs mt-0.5">Schrijf je gratis in</p>
                    )}
                  </div>
                  <div className="p-5">
                    <ReservationForm
                      eventId={event.id}
                      eventTitle={event.title}
                      spotsLeft={spotsLeft}
                      onSuccess={() => loadCounts(event.id)}
                    />
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </section>
    </AppLayout>
  );
}

// ─── viewport helper (re-use from lib) ────────────────────────────────
const viewportOnce = { once: true, margin: '-40px' };
