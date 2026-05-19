'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { AdminInput, AdminTextarea, AdminField, AdminDivider } from '@/components/admin/AdminField';
import ImageUpload from '@/components/admin/ImageUpload';
import { supabase } from '@/lib/supabase';
import { Plus, Eye, EyeOff, Pencil, Trash2, X, Check, CalendarDays, MapPin, Users, Star, Loader as Loader2, CircleAlert as AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────

interface Event {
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
  published: boolean;
  gallery_images: string[];
  video_url: string | null;
  event_type: string | null;
  price_cents: number | null;
  age_group: string | null;
  created_at: string;
}

interface Registration {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  status: string;
  created_at: string;
}

// ─── Helpers ──────────────────────────────────────────────────

function slugify(s: string) {
  return s.toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function toDatetimeLocal(iso: string | null) {
  if (!iso) return '';
  return new Date(iso).toISOString().slice(0, 16);
}

function fromDatetimeLocal(val: string): string | null {
  if (!val) return null;
  return new Date(val).toISOString();
}

function fmtDate(iso: string | null) {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
}

function emptyEvent(): Partial<Event> {
  return {
    title: '',
    slug: '',
    description: '',
    short_description: '',
    cover_image: '',
    city: '',
    location_name: '',
    location_address: '',
    google_maps_url: '',
    start_date: null,
    end_date: null,
    max_participants: null,
    reservations_enabled: true,
    featured: false,
    published: false,
    gallery_images: [],
    video_url: '',
    event_type: null,
    price_cents: 0,
    age_group: '',
  };
}

// ─── Participant drawer ────────────────────────────────────────

function ParticipantDrawer({ event, onClose }: { event: Event; onClose: () => void }) {
  const [regs, setRegs] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data } = await (supabase as any)
        .from('event_registrations')
        .select('id,full_name,email,phone,status,created_at')
        .eq('event_id', event.id)
        .order('created_at');
      setRegs(data ?? []);
      setLoading(false);
    })();
  }, [event.id]);

  const confirmed = regs.filter(r => r.status === 'confirmed');

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-start justify-end"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        className="relative w-full max-w-md h-full bg-[#06080f] border-l border-white/6 flex flex-col"
        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/6">
          <div>
            <p className="text-sm font-semibold text-white font-body">{event.title}</p>
            <p className="text-xs text-white/30 font-body mt-0.5">{confirmed.length} inschrijvingen</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-xl bg-white/[0.04] border border-white/8 flex items-center justify-center text-white/35 hover:text-white/70 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-5 h-5 animate-spin text-white/20" />
            </div>
          ) : regs.length === 0 ? (
            <p className="text-white/20 text-sm font-body text-center py-12">Nog geen inschrijvingen.</p>
          ) : (
            regs.map(r => (
              <div key={r.id} className="p-3.5 rounded-xl border border-white/6 bg-white/[0.025]">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white/80 font-body truncate">{r.full_name}</p>
                    <p className="text-xs text-white/35 font-body truncate">{r.email}</p>
                    {r.phone && <p className="text-xs text-white/25 font-body">{r.phone}</p>}
                  </div>
                  <span className={`flex-shrink-0 text-[10px] px-2 py-0.5 rounded-md font-body font-medium ${
                    r.status === 'confirmed' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                    : 'bg-white/[0.04] text-white/30 border border-white/8'
                  }`}>
                    {r.status}
                  </span>
                </div>
                <p className="text-[10px] text-white/18 font-body mt-1.5">{fmtDate(r.created_at)}</p>
              </div>
            ))
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Main page ─────────────────────────────────────────────────

export default function AdminEventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [regCounts, setRegCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Event> | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [participantEvent, setParticipantEvent] = useState<Event | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const load = useCallback(async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sb = supabase as any;
    const { data } = await sb.from('events').select('*').order('start_date', { ascending: true, nullsFirst: false });
    const list: Event[] = data ?? [];
    setEvents(list);

    if (list.length > 0) {
      const { data: regData } = await sb
        .from('event_registrations')
        .select('event_id')
        .in('event_id', list.map(e => e.id))
        .eq('status', 'confirmed');
      const counts: Record<string, number> = {};
      for (const r of (regData ?? [])) counts[r.event_id] = (counts[r.event_id] ?? 0) + 1;
      setRegCounts(counts);
    }

    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const openNew = () => { setEditing(emptyEvent()); setEditingId(null); setSaveError(''); };
  const openEdit = (ev: Event) => { setEditing({ ...ev }); setEditingId(ev.id); setSaveError(''); };
  const closeEditor = () => { setEditing(null); setEditingId(null); setSaveError(''); };

  const handleTitleChange = (val: string) => {
    setEditing(prev => ({
      ...prev!,
      title: val,
      slug: editingId ? prev!.slug ?? '' : slugify(val),
    }));
  };

  const save = async () => {
    if (!editing?.title?.trim()) { setSaveError('Titel is verplicht.'); return; }
    if (!editing?.slug?.trim()) { setSaveError('Slug is verplicht.'); return; }
    setSaving(true); setSaveError('');

    const payload = {
      title: editing.title.trim(),
      slug: slugify(editing.slug.trim()),
      description: editing.description?.trim() || null,
      short_description: editing.short_description?.trim() || null,
      cover_image: editing.cover_image?.trim() || null,
      city: editing.city?.trim() || null,
      location_name: editing.location_name?.trim() || null,
      location_address: editing.location_address?.trim() || null,
      google_maps_url: editing.google_maps_url?.trim() || null,
      start_date: editing.start_date || null,
      end_date: editing.end_date || null,
      max_participants: editing.max_participants ?? null,
      reservations_enabled: editing.reservations_enabled ?? true,
      featured: editing.featured ?? false,
      published: editing.published ?? false,
      gallery_images: editing.gallery_images ?? [],
      video_url: editing.video_url?.trim() || null,
      event_type: editing.event_type?.trim() || null,
      price_cents: editing.price_cents ?? 0,
      age_group: editing.age_group?.trim() || null,
      updated_at: new Date().toISOString(),
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sb = supabase as any;
    if (editingId) {
      const { error } = await sb.from('events').update(payload).eq('id', editingId);
      if (error) { setSaveError(error.message); setSaving(false); return; }
    } else {
      const { error } = await sb.from('events').insert(payload);
      if (error) { setSaveError(error.message); setSaving(false); return; }
    }

    setSaving(false);
    closeEditor();
    load();
  };

  const deleteEvent = async (id: string) => {
    if (!confirm('Event en alle inschrijvingen verwijderen?')) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any).from('events').delete().eq('id', id);
    setEvents(prev => prev.filter(e => e.id !== id));
  };

  const togglePublish = async (ev: Event) => {
    const next = !ev.published;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any).from('events').update({ published: next }).eq('id', ev.id);
    setEvents(prev => prev.map(e => e.id === ev.id ? { ...e, published: next } : e));
  };

  return (
    <AdminShell>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-4xl">
        <div className="flex items-center justify-between mb-8">
          <AdminPageHeader
            title="Events"
            description="Beheer workshops en evenementen. Stel data, locatie en capaciteit in."
          />
          <button
            onClick={openNew}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium font-body text-white transition-all duration-200"
            style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)' }}
          >
            <Plus className="w-4 h-4" />
            Nieuw event
          </button>
        </div>

        {/* ── Editor ── */}
        <AnimatePresence>
          {editing && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
              className="mb-8"
            >
              <AdminCard>
                <div className="space-y-5">
                  <p className="text-sm font-semibold text-white/70 font-body pb-1">
                    {editingId ? 'Event bewerken' : 'Nieuw event'}
                  </p>

                  <AdminDivider label="Basis" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <AdminInput
                      label="Titel"
                      required
                      value={editing.title ?? ''}
                      onChange={e => handleTitleChange(e.target.value)}
                      placeholder="Naam van het event"
                    />
                    <AdminInput
                      label="Slug"
                      required
                      value={editing.slug ?? ''}
                      onChange={e => setEditing(prev => ({ ...prev!, slug: e.target.value }))}
                      placeholder="event-slug"
                      hint="URL: /events/slug"
                    />
                  </div>

                  <AdminInput
                    label="Korte beschrijving"
                    value={editing.short_description ?? ''}
                    onChange={e => setEditing(prev => ({ ...prev!, short_description: e.target.value }))}
                    placeholder="Kort en krachtig (max 2 zinnen)"
                  />

                  <AdminTextarea
                    label="Volledige beschrijving"
                    value={editing.description ?? ''}
                    onChange={e => setEditing(prev => ({ ...prev!, description: e.target.value }))}
                    placeholder="Beschrijf het event in detail..."
                    rows={5}
                  />

                  <AdminDivider label="Datum & locatie" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <AdminInput
                      label="Startdatum & tijd"
                      type="datetime-local"
                      value={toDatetimeLocal(editing.start_date ?? null)}
                      onChange={e => setEditing(prev => ({ ...prev!, start_date: fromDatetimeLocal(e.target.value) }))}
                    />
                    <AdminInput
                      label="Einddatum & tijd"
                      type="datetime-local"
                      value={toDatetimeLocal(editing.end_date ?? null)}
                      onChange={e => setEditing(prev => ({ ...prev!, end_date: fromDatetimeLocal(e.target.value) }))}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <AdminInput
                      label="Stad"
                      value={editing.city ?? ''}
                      onChange={e => setEditing(prev => ({ ...prev!, city: e.target.value }))}
                      placeholder="Amsterdam"
                    />
                    <AdminInput
                      label="Locatienaam"
                      value={editing.location_name ?? ''}
                      onChange={e => setEditing(prev => ({ ...prev!, location_name: e.target.value }))}
                      placeholder="Naam van de locatie"
                    />
                  </div>
                  <AdminInput
                    label="Adres"
                    value={editing.location_address ?? ''}
                    onChange={e => setEditing(prev => ({ ...prev!, location_address: e.target.value }))}
                    placeholder="Straatnaam 1, 1234 AB Stad"
                  />
                  <AdminInput
                    label="Google Maps link"
                    value={editing.google_maps_url ?? ''}
                    onChange={e => setEditing(prev => ({ ...prev!, google_maps_url: e.target.value }))}
                    placeholder="https://maps.google.com/..."
                  />

                  <AdminDivider label="Capaciteit & inschrijvingen" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <AdminInput
                      label="Max deelnemers"
                      type="number"
                      min={1}
                      value={editing.max_participants ?? ''}
                      onChange={e => setEditing(prev => ({ ...prev!, max_participants: e.target.value ? parseInt(e.target.value) : null }))}
                      placeholder="Leeg = onbeperkt"
                      hint="Leeg laten voor geen limiet"
                    />
                    <AdminField label="Opties">
                      <div className="space-y-2.5 pt-1">
                        {[
                          { key: 'reservations_enabled', label: 'Inschrijvingen inschakelen' },
                          { key: 'featured', label: 'Uitgelicht (homepage)' },
                          { key: 'published', label: 'Publiceer event' },
                        ].map(({ key, label }) => (
                          <label key={key} className="flex items-center gap-2.5 cursor-pointer group">
                            <div
                              onClick={() => setEditing(prev => ({ ...prev!, [key]: !prev![key as keyof typeof prev] }))}
                              className={`w-9 h-5 rounded-full border transition-all duration-200 relative flex-shrink-0 cursor-pointer ${
                                editing[key as keyof typeof editing]
                                  ? 'bg-ember-500 border-ember-400'
                                  : 'bg-white/[0.04] border-white/12'
                              }`}
                            >
                              <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-200 ${editing[key as keyof typeof editing] ? 'left-[18px]' : 'left-0.5'}`} />
                            </div>
                            <span className="text-xs text-white/55 font-body">{label}</span>
                          </label>
                        ))}
                      </div>
                    </AdminField>
                  </div>

                  <AdminDivider label="Cover afbeelding" />
                  <ImageUpload
                    label="Cover afbeelding"
                    hint="Aanbevolen: 16:9 verhouding"
                    value={editing.cover_image ?? ''}
                    onChange={url => setEditing(prev => ({ ...prev!, cover_image: url }))}
                    folder="events"
                    aspectRatio="cover"
                  />

                  <AdminDivider label="Badges & type" />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-white/40 font-body uppercase tracking-wide">Type event</label>
                      <select
                        value={editing.event_type ?? ''}
                        onChange={e => setEditing(prev => ({ ...prev!, event_type: e.target.value || null }))}
                        className="w-full px-3 py-3 rounded-xl bg-white/[0.05] border border-white/8 text-white/80 text-sm font-body outline-none focus:border-ember-500/40 transition-all appearance-none"
                      >
                        <option value="">Kies type…</option>
                        <option value="workshop">Workshop</option>
                        <option value="event">Evenement</option>
                        <option value="training">Training</option>
                        <option value="webinar">Webinar</option>
                        <option value="seminar">Seminar</option>
                        <option value="meetup">Meetup</option>
                      </select>
                    </div>
                    <AdminInput
                      label="Prijs (euro cents)"
                      type="number"
                      min={0}
                      value={editing.price_cents ?? 0}
                      onChange={e => setEditing(prev => ({ ...prev!, price_cents: parseInt(e.target.value) || 0 }))}
                      placeholder="0 = Gratis"
                      hint="€5 = 500, €10 = 1000"
                    />
                    <AdminInput
                      label="Leeftijdsgroep"
                      value={editing.age_group ?? ''}
                      onChange={e => setEditing(prev => ({ ...prev!, age_group: e.target.value }))}
                      placeholder="18+, Alle leeftijden…"
                    />
                  </div>

                  <AdminDivider label="Na het event (optioneel)" />
                  <AdminInput
                    label="Video URL"
                    value={editing.video_url ?? ''}
                    onChange={e => setEditing(prev => ({ ...prev!, video_url: e.target.value }))}
                    placeholder="https://... (na afloop)"
                  />

                  {/* Error */}
                  <AnimatePresence>
                    {saveError && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center gap-2 text-rose-400 text-xs font-body bg-rose-500/8 border border-rose-500/15 rounded-xl px-3 py-2.5"
                      >
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                        {saveError}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Actions */}
                  <div className="flex gap-3 pt-1">
                    <button
                      onClick={save}
                      disabled={saving}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium font-body text-white transition-all disabled:opacity-60"
                      style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)' }}
                    >
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                      {saving ? 'Opslaan…' : 'Opslaan'}
                    </button>
                    <button
                      onClick={closeEditor}
                      className="px-5 py-2.5 rounded-xl text-sm font-medium font-body text-white/50 border border-white/8 hover:text-white/80 hover:border-white/16 transition-all"
                    >
                      Annuleren
                    </button>
                  </div>
                </div>
              </AdminCard>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Event list ── */}
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-6 h-6 animate-spin text-white/20" />
          </div>
        ) : events.length === 0 ? (
          <div className="flex flex-col items-center py-24 text-center">
            <div className="w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/6 flex items-center justify-center mb-4">
              <CalendarDays className="w-6 h-6 text-white/15" />
            </div>
            <p className="text-white/25 font-body text-sm">Nog geen events. Maak je eerste event aan.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {events.map(ev => {
              const taken = regCounts[ev.id] ?? 0;
              const spots = ev.max_participants != null ? ev.max_participants - taken : null;
              const isExpanded = expandedId === ev.id;

              return (
                <motion.div
                  key={ev.id}
                  layout
                  className="rounded-2xl border border-white/6 bg-white/[0.02] overflow-hidden"
                >
                  {/* Row */}
                  <div className="flex items-center gap-4 p-4">
                    {/* Cover thumb */}
                    {ev.cover_image ? (
                      <div
                        className="w-14 h-14 rounded-xl flex-shrink-0 bg-cover bg-center opacity-70"
                        style={{ backgroundImage: `url(${ev.cover_image})` }}
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-xl flex-shrink-0 bg-white/[0.04] border border-white/6 flex items-center justify-center">
                        <CalendarDays className="w-5 h-5 text-white/15" />
                      </div>
                    )}

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <span className={`text-sm font-semibold font-body truncate ${ev.published ? 'text-white/85' : 'text-white/40'}`}>
                          {ev.title}
                        </span>
                        {ev.featured && <Star className="w-3 h-3 text-amber-400 flex-shrink-0" />}
                        {!ev.published && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-white/[0.04] text-white/25 font-body border border-white/6">
                            Concept
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-white/28 font-body flex-wrap">
                        {ev.start_date && (
                          <span className="flex items-center gap-1"><CalendarDays className="w-3 h-3" />{fmtDate(ev.start_date)}</span>
                        )}
                        {ev.city && (
                          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{ev.city}</span>
                        )}
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {taken} ingeschreven{ev.max_participants != null ? ` / ${ev.max_participants}` : ''}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button
                        onClick={() => setParticipantEvent(ev)}
                        title="Deelnemers"
                        className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/8 flex items-center justify-center text-white/35 hover:text-white/70 hover:bg-white/[0.07] transition-all"
                      >
                        <Users className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => togglePublish(ev)}
                        title={ev.published ? 'Verberg' : 'Publiceer'}
                        className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/8 flex items-center justify-center text-white/35 hover:text-white/70 hover:bg-white/[0.07] transition-all"
                      >
                        {ev.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => openEdit(ev)}
                        title="Bewerken"
                        className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/8 flex items-center justify-center text-white/35 hover:text-white/70 hover:bg-white/[0.07] transition-all"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deleteEvent(ev.id)}
                        title="Verwijderen"
                        className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/8 flex items-center justify-center text-white/35 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : ev.id)}
                        className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/8 flex items-center justify-center text-white/25 hover:text-white/55 transition-all"
                      >
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  {/* Expanded detail */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden border-t border-white/5"
                      >
                        <div className="px-4 py-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-body">
                          <div>
                            <p className="text-white/20 uppercase tracking-wide mb-1">Status</p>
                            <p className="text-white/55">{ev.published ? 'Gepubliceerd' : 'Concept'}</p>
                          </div>
                          <div>
                            <p className="text-white/20 uppercase tracking-wide mb-1">Inschrijvingen</p>
                            <p className="text-white/55">{ev.reservations_enabled ? 'Aan' : 'Uit'}</p>
                          </div>
                          <div>
                            <p className="text-white/20 uppercase tracking-wide mb-1">Beschikbaar</p>
                            <p className={`${spots !== null && spots <= 0 ? 'text-rose-400' : 'text-white/55'}`}>
                              {spots === null ? 'Onbeperkt' : `${spots} plekken`}
                            </p>
                          </div>
                          <div>
                            <p className="text-white/20 uppercase tracking-wide mb-1">Slug</p>
                            <p className="text-white/35 truncate">/events/{ev.slug}</p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Participant drawer */}
      <AnimatePresence>
        {participantEvent && (
          <ParticipantDrawer event={participantEvent} onClose={() => setParticipantEvent(null)} />
        )}
      </AnimatePresence>
    </AdminShell>
  );
}
