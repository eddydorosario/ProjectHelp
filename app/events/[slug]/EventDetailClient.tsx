'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import AppLayout from '@/components/layout/AppLayout';
import { supabase } from '@/lib/supabase';
import {
  CalendarDays, MapPin, Users, ArrowLeft, ExternalLink,
  Share2, Check, Loader as Loader2, CircleAlert as AlertCircle,
  Phone, Mail, User, ChevronRight,
  MessageCircle, Link2, Ticket, ArrowRight,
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
  cta_enabled: boolean;
  cta_text: string | null;
  cta_url: string | null;
}

// ─── Constants ──────────────────────────────────────────────────

const viewportOnce = { once: true, margin: '-40px' };

const EVENT_TYPE_LABELS: Record<string, string> = {
  workshop: 'Workshop',
  event: 'Evenement',
  training: 'Training',
  webinar: 'Webinar',
  seminar: 'Seminar',
  meetup: 'Meetup',
};

// ─── Helpers ────────────────────────────────────────────────────

function fmtDate(iso: string | null) {
  if (!iso) return null;
  try {
    return new Intl.DateTimeFormat('nl-NL', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    }).format(new Date(iso));
  } catch { return iso; }
}

function fmtTime(iso: string | null) {
  if (!iso) return null;
  try {
    return new Intl.DateTimeFormat('nl-NL', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  } catch { return null; }
}

function fmtPrice(cents: number | null) {
  if (!cents || cents === 0) return 'Gratis';
  return new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' }).format(cents / 100);
}

// ─── Rich text renderer ─────────────────────────────────────────
// Renders HTML from the rich text editor, or falls back to plain
// paragraph splitting for legacy plain-text content.

function RichText({ html }: { html: string }) {
  const isHtml = /<[a-z][\s\S]*>/i.test(html);

  if (isHtml) {
    return (
      <div
        className="rich-content"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  // Legacy plain text: split on double-newline for paragraphs, single for breaks
  return (
    <div className="rich-content">
      {html.split(/\n\n+/).filter(Boolean).map((block, i) => (
        <p key={i}>
          {block.split('\n').map((line, j, arr) => (
            <span key={j}>
              {line}
              {j < arr.length - 1 && <br />}
            </span>
          ))}
        </p>
      ))}
    </div>
  );
}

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

  const cls: Record<string, string> = {
    ocean:   'bg-sky-500/12 border-sky-500/25 text-sky-200',
    emerald: 'bg-emerald-500/12 border-emerald-500/25 text-emerald-200',
    amber:   'bg-amber-500/12 border-amber-500/25 text-amber-200',
    neutral: 'bg-white/[0.07] border-white/14 text-white/55',
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {badges.map(b => (
        <span key={b.label} className={`inline-flex items-center text-[11px] font-semibold px-3 py-1 rounded-lg border backdrop-blur-sm font-body tracking-wide ${cls[b.color]}`}>
          {b.label}
        </span>
      ))}
    </div>
  );
}

// ─── External CTA button ─────────────────────────────────────────

function ExternalCTA({ text, url }: { text: string; url: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewportOnce}
      transition={{ duration: 0.5 }}
      className="relative rounded-2xl border border-ember-500/25 overflow-hidden"
      style={{ background: 'linear-gradient(135deg, rgba(194,65,12,0.12) 0%, rgba(8,10,14,0.95) 60%)' }}
    >
      {/* Subtle top glow line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-ember-500/50 to-transparent" />

      <div className="p-6 sm:p-7">
        <p className="text-white/45 font-body text-[11px] uppercase tracking-[0.22em] mb-4">Aanmelden</p>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex sm:inline-flex items-center justify-center gap-3 w-full sm:w-auto px-7 py-4 rounded-xl font-semibold text-white text-sm transition-all duration-300 active:scale-[0.98]"
          style={{
            background: 'linear-gradient(135deg, #c2410c 0%, #ea580c 55%, #f97316 100%)',
            boxShadow: '0 6px 28px rgba(249,115,22,0.28), 0 2px 8px rgba(0,0,0,0.4)',
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 36px rgba(249,115,22,0.40), 0 2px 8px rgba(0,0,0,0.4)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 6px 28px rgba(249,115,22,0.28), 0 2px 8px rgba(0,0,0,0.4)'; }}
        >
          <ExternalLink className="w-4 h-4 flex-shrink-0" />
          <span>{text}</span>
          <ArrowRight className="w-4 h-4 flex-shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
        </a>
        <p className="text-white/30 font-body text-[11px] mt-4 flex items-center gap-1.5">
          <ExternalLink className="w-3 h-3 flex-shrink-0 opacity-60" />
          Opent een externe pagina in een nieuw tabblad
        </p>
      </div>
    </motion.div>
  );
}

// ─── Share section ───────────────────────────────────────────────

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
      <p className="text-[11px] font-medium text-white/40 uppercase tracking-[0.18em] font-body mb-4">Deel dit event</p>
      <div className="grid grid-cols-3 gap-2">
        {[
          { href: waUrl, icon: MessageCircle, label: 'WhatsApp', hoverBg: 'hover:bg-emerald-500/8 hover:border-emerald-500/20', iconBg: 'bg-emerald-500/12 border-emerald-500/18', iconColor: 'text-emerald-400' },
          { href: twUrl, icon: Share2, label: 'X / Twitter', hoverBg: 'hover:bg-sky-500/8 hover:border-sky-500/20', iconBg: 'bg-sky-500/12 border-sky-500/18', iconColor: 'text-sky-400' },
        ].map(({ href, icon: Icon, label, hoverBg, iconBg, iconColor }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex flex-col items-center gap-2 py-3.5 px-2 rounded-xl border border-white/8 bg-white/[0.02] ${hoverBg} transition-all duration-200 group`}
          >
            <div className={`w-8 h-8 rounded-lg ${iconBg} border flex items-center justify-center group-hover:scale-110 transition-transform duration-200`}>
              <Icon className={`w-4 h-4 ${iconColor}`} />
            </div>
            <span className="text-[11px] text-white/45 font-body group-hover:text-white/70 transition-colors">{label}</span>
          </a>
        ))}
        <button
          onClick={copy}
          className="flex flex-col items-center gap-2 py-3.5 px-2 rounded-xl border border-white/8 bg-white/[0.02] hover:bg-white/[0.05] transition-all duration-200 group"
        >
          <div className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-all duration-200 group-hover:scale-110 ${copied ? 'bg-emerald-500/15 border-emerald-500/25' : 'bg-white/[0.04] border-white/10'}`}>
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Link2 className="w-4 h-4 text-white/30 group-hover:text-white/55 transition-colors" />}
          </div>
          <span className={`text-[11px] font-body transition-colors ${copied ? 'text-emerald-400' : 'text-white/30 group-hover:text-white/60'}`}>
            {copied ? 'Gekopieerd!' : 'Kopieer'}
          </span>
        </button>
      </div>
    </div>
  );
}

// ─── Reservation form ────────────────────────────────────────────

function ReservationForm({ eventId, eventTitle, spotsLeft, onSuccess }: {
  eventId: string; eventTitle: string; spotsLeft: number | null; onSuccess: () => void;
}) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const full = spotsLeft !== null && spotsLeft <= 0;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;
    setState('sending'); setErrorMsg('');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from('event_registrations').insert({
      event_id: eventId, full_name: fullName.trim(),
      email: email.trim().toLowerCase(), phone: phone.trim() || null, status: 'confirmed',
    });
    if (error) {
      const dup = error.message?.includes('unique') || error.code === '23505';
      setErrorMsg(dup ? 'Je bent al ingeschreven voor dit event.' : 'Er ging iets mis. Probeer het opnieuw.');
      setState('error');
    } else { setState('success'); onSuccess(); }
  };

  if (state === 'success') {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-8 px-4">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.08, type: 'spring', stiffness: 220 }}
          className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center mx-auto mb-4"
        >
          <Check className="w-7 h-7 text-emerald-400" />
        </motion.div>
        <h3 className="font-heading font-bold text-white text-lg mb-2">Plek gereserveerd!</h3>
        <p className="text-white/65 font-body text-sm leading-relaxed max-w-xs mx-auto">
          Aanmelding ontvangen voor <strong className="text-white/88">{eventTitle}</strong>. Tot snel!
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
        <p className="text-white/75 font-body text-sm font-semibold">Dit event is volgeboekt.</p>
        <p className="text-white/40 font-body text-xs mt-1">Kom later terug voor nieuwe data.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      {[
        { icon: User, type: 'text', value: fullName, set: setFullName, placeholder: 'Volledige naam', required: true },
        { icon: Mail, type: 'email', value: email, set: setEmail, placeholder: 'E-mailadres', required: true },
        { icon: Phone, type: 'tel', value: phone, set: setPhone, placeholder: 'Telefoonnummer (optioneel)', required: false },
      ].map(({ icon: Icon, type, value, set, placeholder, required }) => (
        <div key={placeholder} className="relative">
          <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/35 pointer-events-none" />
          <input
            type={type} required={required} value={value}
            onChange={e => set(e.target.value)} placeholder={placeholder}
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.07] border border-white/12 text-white placeholder:text-white/35 text-sm font-body outline-none focus:border-ember-500/55 focus:bg-white/[0.10] transition-all duration-200"
          />
        </div>
      ))}

      <AnimatePresence>
        {state === 'error' && (
          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="flex items-start gap-2 text-rose-300 text-xs font-body bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2.5"
          >
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
            {errorMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {spotsLeft !== null && spotsLeft <= 5 && spotsLeft > 0 && (
        <p className="text-amber-300/80 text-xs font-body flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block flex-shrink-0" />
          Nog {spotsLeft} {spotsLeft === 1 ? 'plek' : 'plekken'} beschikbaar
        </p>
      )}

      <button
        type="submit" disabled={state === 'sending'}
        className="w-full py-3.5 rounded-xl font-semibold text-sm text-white transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60 hover:brightness-110 active:scale-[0.98]"
        style={{ background: 'linear-gradient(135deg, #c2410c 0%, #ea580c 50%, #f97316 100%)' }}
      >
        {state === 'sending'
          ? <><Loader2 className="w-4 h-4 animate-spin" />Bezig…</>
          : <><Ticket className="w-4 h-4" />Reserveer jouw plek</>
        }
      </button>
      <p className="text-white/35 text-[11px] font-body text-center">Gratis aanmelden · Geen verplichtingen</p>
    </form>
  );
}

// ─── Sidebar ─────────────────────────────────────────────────────

function EventSidebar({ event, registrationCount, spotsLeft, isFull, onRegistrationSuccess }: {
  event: EventFull; registrationCount: number; spotsLeft: number | null;
  isFull: boolean; onRegistrationSuccess: () => void;
}) {
  const pct = event.max_participants != null && event.max_participants > 0
    ? Math.min(100, Math.round((registrationCount / event.max_participants) * 100)) : 0;

  return (
    <div className="space-y-4">
      <motion.div
        initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
        viewport={viewportOnce} transition={{ duration: 0.5 }}
        className="rounded-2xl border border-white/10 overflow-hidden"
        style={{ background: 'linear-gradient(160deg, rgba(18,21,34,0.97) 0%, rgba(11,13,22,0.99) 100%)' }}
      >
        <div className="h-px bg-gradient-to-r from-transparent via-ember-500/50 to-transparent" />

        <div className="p-5 space-y-5">
          {/* Date */}
          {event.start_date && (
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-ember-500/15 border border-ember-500/25 flex items-center justify-center flex-shrink-0 mt-0.5">
                <CalendarDays className="w-4 h-4 text-ember-400" />
              </div>
              <div>
                <p className="text-white/92 font-body text-sm font-semibold leading-snug">{fmtDate(event.start_date)}</p>
                <div className="flex items-center gap-1.5 mt-1 text-xs text-white/55 font-body flex-wrap">
                  {fmtTime(event.start_date) && <span>{fmtTime(event.start_date)} uur</span>}
                  {event.end_date && fmtTime(event.end_date) && fmtTime(event.end_date) !== fmtTime(event.start_date) && (
                    <><span className="text-white/20">–</span><span>{fmtTime(event.end_date)} uur</span></>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Location */}
          {(event.city || event.location_name) && (
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <MapPin className="w-4 h-4 text-white/40" />
              </div>
              <div className="min-w-0">
                {event.location_name && <p className="text-white/88 font-body text-sm leading-snug">{event.location_name}</p>}
                {event.city && <p className="text-white/55 font-body text-xs mt-0.5">{event.city}</p>}
                {event.google_maps_url && (
                  <a href={event.google_maps_url} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-ember-400/70 hover:text-ember-400 font-body mt-2 transition-colors"
                  >
                    <ExternalLink className="w-2.5 h-2.5" />Open in Maps
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Capacity */}
          {event.max_participants != null && (
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Users className="w-4 h-4 text-white/40" />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`font-body text-sm font-semibold ${isFull ? 'text-rose-400' : spotsLeft !== null && spotsLeft <= 5 ? 'text-amber-300' : 'text-white/88'}`}>
                  {isFull ? 'Volgeboekt' : `${spotsLeft} van ${event.max_participants} plekken vrij`}
                </p>
                <div className="mt-2 h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <motion.div className="h-full rounded-full"
                    style={{ background: isFull ? '#f43f5e' : spotsLeft !== null && spotsLeft <= 5 ? 'linear-gradient(90deg,#d97706,#f59e0b)' : 'linear-gradient(90deg,#c2410c,#f97316)' }}
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
                <p className="text-[10px] text-white/40 font-body mt-1">{registrationCount} ingeschreven</p>
              </div>
            </div>
          )}

          {/* Free badge */}
          {(!event.price_cents || event.price_cents === 0) && (
            <div className="pt-0">
              <span className="inline-flex items-center text-[11px] font-semibold px-3 py-1 rounded-lg bg-emerald-500/12 border border-emerald-500/22 text-emerald-200 font-body">
                Gratis evenement
              </span>
            </div>
          )}
        </div>

        {/* Reservation form */}
        {event.reservations_enabled && (
          <>
            <div className="h-px bg-white/6" />
            <div className="px-5 py-5">
              <p className="text-[11px] font-semibold text-white/45 uppercase tracking-[0.18em] font-body mb-4">
                {isFull ? 'Inschrijvingen gesloten' : 'Schrijf je in'}
              </p>
              <ReservationForm eventId={event.id} eventTitle={event.title} spotsLeft={spotsLeft} onSuccess={onRegistrationSuccess} />
            </div>
          </>
        )}

        {/* External CTA inside sidebar — shown always when enabled */}
        {event.cta_enabled && event.cta_url && event.cta_text && (
          <>
            <div className="h-px bg-white/6" />
            <div className="px-5 py-5 space-y-2.5">
              {event.reservations_enabled && (
                <p className="text-[11px] font-medium text-white/35 uppercase tracking-[0.18em] font-body">
                  Externe aanmelding
                </p>
              )}
              <a
                href={event.cta_url} target="_blank" rel="noopener noreferrer"
                className="group flex items-center justify-center gap-2.5 w-full py-3.5 rounded-xl font-semibold text-sm text-white transition-all duration-300 hover:brightness-110 hover:shadow-lg active:scale-[0.98]"
                style={{
                  background: 'linear-gradient(135deg, #c2410c 0%, #ea580c 50%, #f97316 100%)',
                  boxShadow: '0 4px 20px rgba(249,115,22,0.2)',
                }}
              >
                <ExternalLink className="w-4 h-4 flex-shrink-0" />
                <span>{event.cta_text}</span>
                <ArrowRight className="w-4 h-4 flex-shrink-0 group-hover:translate-x-0.5 transition-transform duration-200" />
              </a>
              <p className="text-white/35 text-[11px] font-body text-center">Opent een externe pagina</p>
            </div>
          </>
        )}
      </motion.div>

      {/* Share */}
      <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={viewportOnce} transition={{ duration: 0.45, delay: 0.08 }}>
        <ShareSection title={event.title} slug={event.slug} />
      </motion.div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────

export default function EventDetailClient() {
  const params = useParams();
  const slug = params?.slug as string;
  const [event, setEvent] = useState<EventFull | null | 'loading'>('loading');
  const [registrationCount, setRegistrationCount] = useState(0);
  const [notFound404, setNotFound404] = useState(false);

  const loadCounts = useCallback(async (id: string) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { count } = await (supabase as any).from('event_registrations')
      .select('id', { count: 'exact', head: true }).eq('event_id', id).eq('status', 'confirmed');
    setRegistrationCount(count ?? 0);
  }, []);

  useEffect(() => {
    if (!slug) return;
    (async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data } = await (supabase as any).from('events').select('*')
        .eq('slug', slug).eq('published', true).maybeSingle();
      if (!data) { setNotFound404(true); setEvent(null); return; }
      setEvent(data);
      await loadCounts(data.id);
    })();
  }, [slug, loadCounts]);

  if (notFound404) {
    return (
      <AppLayout>
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#080a0e] px-5 text-center">
          <div className="w-16 h-16 rounded-2xl bg-white/[0.04] border border-white/8 flex items-center justify-center mb-6">
            <CalendarDays className="w-7 h-7 text-white/25" />
          </div>
          <h1 className="font-heading font-bold text-white text-2xl mb-3">Event niet gevonden</h1>
          <p className="text-white/40 font-body text-sm mb-8 max-w-sm">Dit event bestaat niet of is niet langer beschikbaar.</p>
          <Link href="/events" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white/70 border border-white/10 bg-white/[0.04] hover:bg-white/[0.07] hover:text-white transition-all duration-200">
            <ArrowLeft className="w-4 h-4" />
            Terug naar events
          </Link>
        </div>
      </AppLayout>
    );
  }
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
      {/* ── Hero ── */}
      <section className="relative flex flex-col overflow-hidden" style={{ height: 'clamp(540px, 75vh, 900px)' }}>
        {event.cover_image ? (
          <Image src={event.cover_image} alt={event.title} fill sizes="100vw"
            className="object-cover object-top sm:object-center" priority style={{ opacity: 0.6 }} />
        ) : (
          <div className="absolute inset-0" style={{ background: 'linear-gradient(160deg,#04060a 0%,#06091a 50%,#080a0e 100%)' }} />
        )}

        {/* Layered overlays — cinematic with stronger text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#080a0e] via-[#080a0e]/65 to-[#080a0e]/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#080a0e]/55 to-[#080a0e]/10" />
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 20% 80%, rgba(249,115,22,0.15) 0%, transparent 50%)' }} />

        {/* Back nav */}
        <div className="absolute top-0 left-0 right-0 z-20 pt-24 px-5 sm:px-10">
          <Link href="/events" className="inline-flex items-center gap-2 text-white/50 hover:text-white/90 text-sm font-body transition-colors duration-200 group">
            <motion.span className="inline-flex" whileHover={{ x: -3 }} transition={{ duration: 0.2 }}>
              <ArrowLeft className="w-4 h-4" />
            </motion.span>
            Alle events
          </Link>
        </div>

        {/* Hero text */}
        <div className="relative z-10 flex flex-col justify-end h-full pb-16 sm:pb-24 px-5 sm:px-10 max-w-5xl mx-auto w-full">
          <motion.div initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.0, delay: 0.2, ease: [0.22, 1, 0.36, 1] }} className="max-w-2xl"
          >
            {/* Badges */}
            <div className="mb-5"><BadgeStrip event={event} spotsLeft={spotsLeft} /></div>

            {/* Date line */}
            {event.start_date && (
              <div className="flex items-center gap-2 text-ember-300 text-sm font-body font-semibold mb-4"
                style={{ textShadow: '0 1px 8px rgba(0,0,0,0.6)' }}
              >
                <CalendarDays className="w-4 h-4 flex-shrink-0" />
                <span>{fmtDate(event.start_date)}</span>
                {fmtTime(event.start_date) && (
                  <><span className="text-white/30">·</span><span className="text-white/65">{fmtTime(event.start_date)} uur</span></>
                )}
              </div>
            )}

            {/* Title — biggest, brightest element */}
            <h1 className="font-heading font-bold text-white mb-5"
              style={{
                fontSize: 'clamp(2.1rem, 6vw, 4.2rem)', lineHeight: 1.05, letterSpacing: '-0.03em',
                textShadow: '0 2px 24px rgba(0,0,0,0.9), 0 4px 60px rgba(0,0,0,0.7), 0 1px 4px rgba(0,0,0,0.8)',
              }}
            >
              {event.title}
            </h1>

            {/* Short description in hero */}
            {event.short_description && (
              <p className="text-white/80 font-body leading-relaxed mb-5 max-w-xl"
                style={{
                  fontSize: 'clamp(0.95rem, 2vw, 1.075rem)',
                  textShadow: '0 1px 12px rgba(0,0,0,0.8)',
                }}
              >
                {event.short_description}
              </p>
            )}

            {/* Location */}
            {(event.city || event.location_name) && (
              <div className="flex items-center gap-2 text-white/60 text-sm font-body"
                style={{ textShadow: '0 1px 8px rgba(0,0,0,0.6)' }}
              >
                <MapPin className="w-3.5 h-3.5 text-white/40 flex-shrink-0" />
                {event.location_name && <span>{event.location_name}</span>}
                {event.location_name && event.city && <span className="text-white/25">·</span>}
                {event.city && <span>{event.city}</span>}
              </div>
            )}
          </motion.div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#080a0e] to-transparent pointer-events-none z-10" />
      </section>

      {/* ── Body ── */}
      <section className="bg-[#080a0e] relative pb-28">
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(249,115,22,0.04) 0%, transparent 40%)' }} />

        <div className="max-w-5xl mx-auto px-5 sm:px-8 pt-14 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-12 xl:gap-16">

            {/* ── Left column ── */}
            <div className="space-y-12 min-w-0">

              {/* Full description with rich text */}
              {event.description && (
                <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={viewportOnce} transition={{ duration: 0.6 }}
                >
                  <h2 className="font-heading font-bold text-white mb-7 tracking-tight"
                    style={{ fontSize: 'clamp(1.35rem, 3vw, 1.75rem)', letterSpacing: '-0.022em' }}
                  >
                    Over dit event
                  </h2>
                  <RichText html={event.description} />
                </motion.div>
              )}

              {/* External CTA in content column — only when no reservations form (sidebar handles the rest) */}
              {event.cta_enabled && event.cta_url && event.cta_text && !event.reservations_enabled && (
                <ExternalCTA text={event.cta_text} url={event.cta_url} />
              )}

              {/* Location block */}
              {(event.location_name || event.location_address || event.google_maps_url) && (
                <motion.div initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={viewportOnce} transition={{ duration: 0.5 }}
                  className="p-5 rounded-2xl border border-white/8 bg-white/[0.025] flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4 text-ember-400/70" />
                  </div>
                  <div className="min-w-0">
                    {event.location_name && <p className="font-body font-semibold text-white/92 text-sm">{event.location_name}</p>}
                    {event.location_address && <p className="font-body text-white/60 text-xs mt-1">{event.location_address}</p>}
                    {event.city && <p className="font-body text-white/45 text-xs">{event.city}</p>}
                    {event.google_maps_url && (
                      <a href={event.google_maps_url} target="_blank" rel="noopener noreferrer"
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
                <EventSidebar event={event} registrationCount={registrationCount}
                  spotsLeft={spotsLeft} isFull={isFull} onRegistrationSuccess={() => loadCounts(event.id)} />
              </div>

              {/* Gallery */}
              {gallery.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={viewportOnce} transition={{ duration: 0.6 }}
                >
                  <h2 className="font-heading font-bold text-white mb-5 tracking-tight"
                    style={{ fontSize: 'clamp(1.35rem, 3vw, 1.75rem)', letterSpacing: '-0.022em' }}
                  >Foto&apos;s</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {gallery.map((url, i) => (
                      <div key={i} className="relative rounded-xl overflow-hidden group" style={{ aspectRatio: '4/3' }}>
                        <Image src={url} alt="" fill sizes="(max-width:640px) 50vw, 33vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-105" />
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Video */}
              {event.video_url && (
                <motion.div initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={viewportOnce} transition={{ duration: 0.6 }}
                >
                  <h2 className="font-heading font-bold text-white mb-4 tracking-tight"
                    style={{ fontSize: 'clamp(1.35rem, 3vw, 1.75rem)', letterSpacing: '-0.022em' }}
                  >Video</h2>
                  <div className="rounded-2xl overflow-hidden bg-black border border-white/8" style={{ aspectRatio: '16/9' }}>
                    <video src={event.video_url} controls playsInline className="w-full h-full object-contain" />
                  </div>
                </motion.div>
              )}
            </div>

            {/* ── Right sidebar (desktop) ── */}
            <div className="hidden lg:block">
              <div className="lg:sticky lg:top-28">
                <EventSidebar event={event} registrationCount={registrationCount}
                  spotsLeft={spotsLeft} isFull={isFull} onRegistrationSuccess={() => loadCounts(event.id)} />
              </div>
            </div>
          </div>
        </div>
      </section>
    </AppLayout>
  );
}
