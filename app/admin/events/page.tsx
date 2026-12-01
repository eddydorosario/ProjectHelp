'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { AdminInput, AdminField, AdminDivider } from '@/components/admin/AdminField';
import BilingualEditor, { publishWarningMessage, translationStatus } from '@/components/admin/BilingualEditor';
import ImageUpload from '@/components/admin/ImageUpload';
import { supabase } from '@/lib/supabase';
import { useOrgFilter } from '@/hooks/useOrgFilter';
import { useLanguage } from '@/hooks/useLanguage';
import {
  Plus, Eye, EyeOff, Pencil, Trash2, X, Check,
  CalendarDays, MapPin, Users, Star, Loader as Loader2,
  CircleAlert as AlertCircle, ChevronDown, ChevronUp,
  Bold, Italic, Heading1, Heading2, Heading3,
  List, ListOrdered, Quote, Link as LinkIcon, Minus,
} from 'lucide-react';

interface Event {
  id: string; title: string; slug: string;
  description: string | null; short_description: string | null;
  cover_image: string | null; city: string | null;
  location_name: string | null; location_address: string | null;
  google_maps_url: string | null; start_date: string | null; end_date: string | null;
  max_participants: number | null; reservations_enabled: boolean;
  featured: boolean; published: boolean; gallery_images: string[];
  video_url: string | null; event_type: string | null;
  price_cents: number | null; age_group: string | null;
  cta_enabled: boolean; cta_text: string | null; cta_url: string | null;
  title_en?: string | null; short_description_en?: string | null; description_en?: string | null;
  created_at: string;
}

interface Registration {
  id: string; full_name: string; email: string;
  phone: string | null; status: string; created_at: string;
}

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').replace(/-+/g, '-');
}

function toDatetimeLocal(iso: string | null) {
  if (!iso) return '';
  return new Date(iso).toISOString().slice(0, 16);
}

function fromDatetimeLocal(val: string): string | null {
  if (!val) return null;
  return new Date(val).toISOString();
}

function emptyEvent(): Partial<Event> {
  return {
    title: '', slug: '', description: '', short_description: '',
    cover_image: '', city: '', location_name: '', location_address: '',
    google_maps_url: '', start_date: null, end_date: null,
    max_participants: null, reservations_enabled: true,
    featured: false, published: false, gallery_images: [], video_url: '',
    event_type: null, price_cents: 0, age_group: '',
    cta_enabled: false, cta_text: '', cta_url: '',
    title_en: '', short_description_en: '', description_en: '',
  };
}

function RichTextEditor({ value, onChange, t }: { value: string; onChange: (v: string) => void; t: (key: string) => string }) {
  const editorRef = useRef<HTMLDivElement>(null);
  const isHtml = value && /<[a-z][\s\S]*>/i.test(value);

  useEffect(() => {
    if (!editorRef.current) return;
    if (editorRef.current.innerHTML !== value) editorRef.current.innerHTML = value ?? '';
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const exec = (cmd: string, arg?: string) => {
    editorRef.current?.focus(); document.execCommand(cmd, false, arg); sync();
  };
  const sync = () => { if (editorRef.current) onChange(editorRef.current.innerHTML); };
  const handleInput = () => sync();
  const insertLink = () => { const url = prompt('URL:'); if (url) exec('createLink', url); };

  const tools: { icon: React.ElementType; cmd?: string; arg?: string; label: string; special?: 'link' | 'hr' }[] = [
    { icon: Bold,          cmd: 'bold',              label: t('adminEvents.toolbarBold') },
    { icon: Italic,        cmd: 'italic',            label: t('adminEvents.toolbarItalic') },
    { icon: Heading1,      cmd: 'formatBlock',       arg: 'H1', label: 'H1' },
    { icon: Heading2,      cmd: 'formatBlock',       arg: 'H2', label: 'H2' },
    { icon: Heading3,      cmd: 'formatBlock',       arg: 'H3', label: 'H3' },
    { icon: List,          cmd: 'insertUnorderedList', label: t('adminEvents.toolbarList') },
    { icon: ListOrdered,   cmd: 'insertOrderedList',  label: t('adminEvents.toolbarOrderedList') },
    { icon: Quote,         cmd: 'formatBlock',       arg: 'BLOCKQUOTE', label: t('adminEvents.toolbarQuote') },
    { icon: LinkIcon,      special: 'link',           label: t('adminEvents.toolbarLink') },
    { icon: Minus,         special: 'hr',             label: t('adminEvents.toolbarHr') },
  ];

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-white/40 font-body uppercase tracking-wide">{t('adminEvents.fullDescLabel')}</label>
      <div className="rounded-xl border border-white/8 overflow-hidden bg-white/[0.03]">
        <div className="flex items-center gap-1 flex-wrap px-3 py-2 border-b border-white/6 bg-white/[0.02]">
          {tools.map(({ icon: Icon, cmd, arg, label, special }) => (
            <button key={label} type="button" title={label}
              onClick={() => {
                if (special === 'link') { insertLink(); return; }
                if (special === 'hr') { exec('insertHorizontalRule'); return; }
                if (cmd) exec(cmd, arg);
              }}
              className="w-7 h-7 rounded-lg flex items-center justify-center transition-all text-xs font-bold bg-white/[0.04] border border-white/8 text-white/40 hover:text-white/75 hover:bg-white/[0.08]">
              <Icon className="w-3.5 h-3.5" />
            </button>
          ))}
          {!isHtml && value?.trim() && (
            <span className="ml-auto text-[10px] text-amber-400/60 font-body">{t('adminEvents.plainTextHint')}</span>
          )}
        </div>
        <div ref={editorRef} contentEditable suppressContentEditableWarning onInput={handleInput} onBlur={sync}
          className="rich-content min-h-[200px] max-h-[500px] overflow-y-auto px-4 py-4 outline-none text-white/75 text-sm leading-relaxed focus:bg-white/[0.02] transition-colors"
          style={{ fontFamily: 'var(--font-inter), system-ui, sans-serif' }}
          data-placeholder={t('adminEvents.fullDescPlaceholder')} />
      </div>
      <p className="text-white/18 text-[10px] font-body">{t('adminEvents.fullDescHint')}</p>
    </div>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <label className="flex items-center gap-2.5 cursor-pointer">
      <div onClick={onChange} className={`w-9 h-5 rounded-full border transition-all duration-200 relative flex-shrink-0 cursor-pointer ${checked ? 'bg-ember-500 border-ember-400' : 'bg-white/[0.04] border-white/12'}`}>
        <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-200 ${checked ? 'left-[18px]' : 'left-0.5'}`} />
      </div>
      <span className="text-xs text-white/55 font-body">{label}</span>
    </label>
  );
}

function ParticipantDrawer({ event, onClose, t, dateLocale }: { event: Event; onClose: () => void; t: (key: string) => string; dateLocale: string }) {
  const [regs, setRegs] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data } = await (supabase as any)
        .from('event_registrations').select('id,full_name,email,phone,status,created_at')
        .eq('event_id', event.id).order('created_at');
      setRegs(data ?? []); setLoading(false);
    })();
  }, [event.id]);

  const confirmed = regs.filter(r => r.status === 'confirmed');
  const fmtDate = (iso: string | null) => {
    if (!iso) return '—';
    return new Intl.DateTimeFormat(dateLocale, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  };

  return (
    <motion.div className="fixed inset-0 z-50 flex items-start justify-end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div className="relative w-full max-w-md h-full bg-[#06080f] border-l border-white/6 flex flex-col"
        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/6">
          <div>
            <p className="text-sm font-semibold text-white font-body">{event.title}</p>
            <p className="text-xs text-white/30 font-body mt-0.5">{confirmed.length} {t('adminEvents.registrationsCount')}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-xl bg-white/[0.04] border border-white/8 flex items-center justify-center text-white/35 hover:text-white/70 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2">
          {loading ? (
            <div className="flex items-center justify-center py-12"><Loader2 className="w-5 h-5 animate-spin text-white/20" /></div>
          ) : regs.length === 0 ? (
            <p className="text-white/20 text-sm font-body text-center py-12">{t('adminEvents.noRegistrations')}</p>
          ) : (
            regs.map(r => (
              <div key={r.id} className="p-3.5 rounded-xl border border-white/6 bg-white/[0.025]">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white/80 font-body truncate">{r.full_name}</p>
                    <p className="text-xs text-white/35 font-body truncate">{r.email}</p>
                    {r.phone && <p className="text-xs text-white/25 font-body">{r.phone}</p>}
                  </div>
                  <span className={`flex-shrink-0 text-[10px] px-2 py-0.5 rounded-md font-body font-medium ${r.status === 'confirmed' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25' : 'bg-white/[0.04] text-white/30 border border-white/8'}`}>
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

export default function AdminEventsPage() {
  const { t, locale } = useLanguage();
  const [events, setEvents] = useState<Event[]>([]);
  const [regCounts, setRegCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Event> | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [participantEvent, setParticipantEvent] = useState<Event | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { orgId, isGlobal, ownOrgId, loading: orgLoading } = useOrgFilter();
  const dateLocale = locale === 'pt' ? 'pt-PT' : 'nl-NL';

  const fmtDate = (iso: string | null) => {
    if (!iso) return '—';
    return new Intl.DateTimeFormat(dateLocale, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  };

  const load = useCallback(async () => {
    if (orgLoading) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sb = supabase as any;
    let q = sb.from('events').select('*').order('start_date', { ascending: true, nullsFirst: false });
    if (!isGlobal && orgId) q = q.eq('organization_id', orgId);
    const { data } = await q;
    const list: Event[] = data ?? [];
    setEvents(list);
    if (list.length > 0) {
      const { data: regData } = await sb.from('event_registrations')
        .select('event_id').in('event_id', list.map((e: Event) => e.id)).eq('status', 'confirmed');
      const counts: Record<string, number> = {};
      for (const r of (regData ?? [])) counts[r.event_id] = (counts[r.event_id] ?? 0) + 1;
      setRegCounts(counts);
    }
    setLoading(false);
  }, [orgLoading, isGlobal, orgId]);

  useEffect(() => { load(); }, [load]);

  const openNew = () => { setEditing(emptyEvent()); setEditingId(null); setSaveError(''); };
  const openEdit = (ev: Event) => { setEditing({ ...ev }); setEditingId(ev.id); setSaveError(''); };
  const closeEditor = () => { setEditing(null); setEditingId(null); setSaveError(''); };

  const handleTitleChange = (val: string) => {
    setEditing(prev => ({ ...prev!, title: val, slug: editingId ? prev!.slug ?? '' : slugify(val) }));
  };

  const save = async () => {
    if (!editing?.title?.trim()) { setSaveError(t('adminEvents.titleRequired')); return; }
    if (!editing?.slug?.trim()) { setSaveError(t('adminEvents.slugRequired')); return; }
    setSaving(true); setSaveError('');

    const payload = {
      title: editing.title.trim(), slug: slugify(editing.slug.trim()),
      description: editing.description?.trim() || null,
      short_description: editing.short_description?.trim() || null,
      cover_image: editing.cover_image?.trim() || null,
      city: editing.city?.trim() || null,
      location_name: editing.location_name?.trim() || null,
      location_address: editing.location_address?.trim() || null,
      google_maps_url: editing.google_maps_url?.trim() || null,
      start_date: editing.start_date || null, end_date: editing.end_date || null,
      max_participants: editing.max_participants ?? null,
      reservations_enabled: editing.reservations_enabled ?? true,
      featured: editing.featured ?? false, published: editing.published ?? false,
      gallery_images: editing.gallery_images ?? [],
      video_url: editing.video_url?.trim() || null,
      event_type: editing.event_type?.trim() || null,
      price_cents: editing.price_cents ?? 0,
      age_group: editing.age_group?.trim() || null,
      cta_enabled: editing.cta_enabled ?? false,
      cta_text: editing.cta_text?.trim() || null,
      cta_url: editing.cta_url?.trim() || null,
      title_en: editing.title_en?.trim() || null,
      short_description_en: editing.short_description_en?.trim() || null,
      description_en: editing.description_en?.trim() || null,
      updated_at: new Date().toISOString(),
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sb = supabase as any;
    // If the English columns are not migrated yet (PGRST204), retry without them
    const stripEn = (p: typeof payload) => {
      const { title_en, short_description_en, description_en, ...rest } = p;
      return rest;
    };
    if (editingId) {
      const target = events.find(e => e.id === editingId);
      if (!isGlobal && target && (target as Event & { organization_id?: string }).organization_id && (target as Event & { organization_id?: string }).organization_id !== ownOrgId) {
        setSaveError(t('adminEvents.noAccessOtherOrg')); setSaving(false); return;
      }
      let { error } = await sb.from('events').update(payload).eq('id', editingId);
      if (error && (error as { code?: string }).code === 'PGRST204') {
        ({ error } = await sb.from('events').update(stripEn(payload)).eq('id', editingId));
      }
      if (error) { console.error('[EventsAdmin] save failed:', error); setSaveError(t('adminEvents.saveFailed')); setSaving(false); return; }
    } else {
      const insertPayload = isGlobal ? payload : { ...payload, organization_id: ownOrgId };
      let { error } = await sb.from('events').insert(insertPayload);
      if (error && (error as { code?: string }).code === 'PGRST204') {
        ({ error } = await sb.from('events').insert(stripEn(insertPayload)));
      }
      if (error) { console.error('[EventsAdmin] save failed:', error); setSaveError(t('adminEvents.saveFailed')); setSaving(false); return; }
    }
    setSaving(false); closeEditor(); load();
  };

  const deleteEvent = async (id: string) => {
    if (!confirm(t('adminEvents.deleteConfirm'))) return;
    const target = events.find(e => e.id === id);
    if (!isGlobal && target && (target as Event & { organization_id?: string }).organization_id && (target as Event & { organization_id?: string }).organization_id !== ownOrgId) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any).from('events').delete().eq('id', id);
    setEvents(prev => prev.filter(e => e.id !== id));
  };

  const togglePublish = async (ev: Event) => {
    const next = !ev.published;
    if (next) {
      const status = translationStatus([
        { en: ev.title_en ?? '' },
        { en: ev.short_description_en ?? '' },
        { en: ev.description_en ?? '' },
      ]);
      const warning = publishWarningMessage(status, locale);
      if (warning && !confirm(warning)) return;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any).from('events').update({ published: next }).eq('id', ev.id);
    setEvents(prev => prev.map(e => e.id === ev.id ? { ...e, published: next } : e));
  };

  const eventTypeOptions = [
    { value: '', label: t('adminEvents.eventTypeChoose') },
    { value: 'workshop', label: t('adminEvents.typeWorkshop') },
    { value: 'event', label: t('adminEvents.typeEvent') },
    { value: 'training', label: t('adminEvents.typeTraining') },
    { value: 'webinar', label: t('adminEvents.typeWebinar') },
    { value: 'seminar', label: t('adminEvents.typeSeminar') },
    { value: 'meetup', label: t('adminEvents.typeMeetup') },
  ];

  return (
    <AdminShell>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-4xl">
        <div className="flex items-center justify-between mb-8">
          <AdminPageHeader title={t('adminEvents.title')} description={t('adminEvents.description')} />
          <button onClick={openNew}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium font-body text-white transition-all duration-200"
            style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)' }}>
            <Plus className="w-4 h-4" />{t('adminEvents.createNew')}
          </button>
        </div>

        <AnimatePresence>
          {editing && (
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35 }} className="mb-8">
              <AdminCard>
                <div className="space-y-5">
                  <p className="text-sm font-semibold text-white/70 font-body pb-1">{editingId ? t('adminEvents.editTitle') : t('adminEvents.newTitle')}</p>

                  <AdminDivider label={t('adminEvents.basis')} />
                  <BilingualEditor
                    uiLocale={locale}
                    fields={[
                      {
                        key: 'title', label: t('adminEvents.titleLabel'),
                        nl: editing.title ?? '', en: editing.title_en ?? '',
                        onNl: v => handleTitleChange(v),
                        onEn: val => setEditing(prev => ({ ...prev!, title_en: val })),
                        placeholderNl: t('adminEvents.titlePlaceholder'),
                      },
                      {
                        key: 'short_description', label: t('adminEvents.shortDescLabel'),
                        nl: editing.short_description ?? '', en: editing.short_description_en ?? '',
                        onNl: v => setEditing(prev => ({ ...prev!, short_description: v })),
                        onEn: val => setEditing(prev => ({ ...prev!, short_description_en: val })),
                        multiline: true, rows: 2,
                        placeholderNl: t('adminEvents.shortDescPlaceholder'),
                      },
                      {
                        key: 'description', label: t('adminEvents.fullDescLabel'),
                        nl: editing.description ?? '', en: editing.description_en ?? '',
                        onNl: v => setEditing(prev => ({ ...prev!, description: v })),
                        onEn: val => setEditing(prev => ({ ...prev!, description_en: val })),
                        multiline: true, rows: 8,
                      },
                    ]}
                    sharedNote={t('adminEvents.sharedFieldsHint')}
                  />

                  <AdminDivider label={t('adminEvents.dateLocation')} />
                  <AdminInput label={t('adminEvents.slugLabel')} required value={editing.slug ?? ''} onChange={e => setEditing(prev => ({ ...prev!, slug: e.target.value }))} placeholder={t('adminEvents.slugPlaceholder')} hint={t('adminEvents.slugHint')} />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <AdminInput label={t('adminEvents.startDateLabel')} type="datetime-local" value={toDatetimeLocal(editing.start_date ?? null)} onChange={e => setEditing(prev => ({ ...prev!, start_date: fromDatetimeLocal(e.target.value) }))} />
                    <AdminInput label={t('adminEvents.endDateLabel')} type="datetime-local" value={toDatetimeLocal(editing.end_date ?? null)} onChange={e => setEditing(prev => ({ ...prev!, end_date: fromDatetimeLocal(e.target.value) }))} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <AdminInput label={t('adminEvents.cityLabel')} value={editing.city ?? ''} onChange={e => setEditing(prev => ({ ...prev!, city: e.target.value }))} placeholder={t('adminEvents.cityPlaceholder')} />
                    <AdminInput label={t('adminEvents.locationNameLabel')} value={editing.location_name ?? ''} onChange={e => setEditing(prev => ({ ...prev!, location_name: e.target.value }))} placeholder={t('adminEvents.locationNamePlaceholder')} />
                  </div>
                  <AdminInput label={t('adminEvents.addressLabel')} value={editing.location_address ?? ''} onChange={e => setEditing(prev => ({ ...prev!, location_address: e.target.value }))} placeholder={t('adminEvents.addressPlaceholder')} />
                  <AdminInput label={t('adminEvents.mapsLabel')} value={editing.google_maps_url ?? ''} onChange={e => setEditing(prev => ({ ...prev!, google_maps_url: e.target.value }))} placeholder={t('adminEvents.mapsPlaceholder')} />

                  <AdminDivider label={t('adminEvents.ctaSection')} />
                  <div className="p-4 rounded-xl border border-white/6 bg-white/[0.02] space-y-4">
                    <p className="text-xs text-white/35 font-body">{t('adminEvents.ctaHint')}</p>
                    <Toggle checked={editing.cta_enabled ?? false} onChange={() => setEditing(prev => ({ ...prev!, cta_enabled: !prev!.cta_enabled }))} label={t('adminEvents.ctaEnable')} />
                    {editing.cta_enabled && (
                      <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                        <AdminInput label={t('adminEvents.ctaTextLabel')} value={editing.cta_text ?? ''} onChange={e => setEditing(prev => ({ ...prev!, cta_text: e.target.value }))} placeholder={t('adminEvents.ctaTextPlaceholder')} />
                        <AdminInput label={t('adminEvents.ctaUrlLabel')} value={editing.cta_url ?? ''} onChange={e => setEditing(prev => ({ ...prev!, cta_url: e.target.value }))} placeholder={t('adminEvents.ctaUrlPlaceholder')} />
                      </motion.div>
                    )}
                  </div>

                  <AdminDivider label={t('adminEvents.capacitySection')} />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <AdminInput label={t('adminEvents.maxParticipantsLabel')} type="number" min={1} value={editing.max_participants ?? ''} onChange={e => setEditing(prev => ({ ...prev!, max_participants: e.target.value ? parseInt(e.target.value) : null }))} placeholder={t('adminEvents.maxParticipantsPlaceholder')} hint={t('adminEvents.maxParticipantsHint')} />
                    <AdminField label={t('adminEvents.optionsLabel')}>
                      <div className="space-y-2.5 pt-1">
                        {[
                          { key: 'reservations_enabled', label: t('adminEvents.optReservations') },
                          { key: 'featured', label: t('adminEvents.optFeatured') },
                          { key: 'published', label: t('adminEvents.optPublished') },
                        ].map(({ key, label }) => (
                          <Toggle key={key} label={label} checked={!!(editing[key as keyof typeof editing])} onChange={() => setEditing(prev => ({ ...prev!, [key]: !prev![key as keyof typeof prev] }))} />
                        ))}
                      </div>
                    </AdminField>
                  </div>

                  <AdminDivider label={t('adminEvents.coverSection')} />
                  <ImageUpload label={t('adminEvents.coverLabel')} hint={t('adminEvents.coverHint')} value={editing.cover_image ?? ''} onChange={url => setEditing(prev => ({ ...prev!, cover_image: url }))} folder="events" aspectRatio="cover" />

                  <AdminDivider label={t('adminEvents.badgesSection')} />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-white/40 font-body uppercase tracking-wide">{t('adminEvents.eventTypeLabel')}</label>
                      <select value={editing.event_type ?? ''} onChange={e => setEditing(prev => ({ ...prev!, event_type: e.target.value || null }))}
                        className="w-full px-3 py-3 rounded-xl bg-white/[0.05] border border-white/8 text-white/80 text-sm font-body outline-none focus:border-ember-500/40 transition-all appearance-none">
                        {eventTypeOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                    </div>
                    <AdminInput label={t('adminEvents.priceLabel')} type="number" min={0} value={editing.price_cents ?? 0} onChange={e => setEditing(prev => ({ ...prev!, price_cents: parseInt(e.target.value) || 0 }))} placeholder={t('adminEvents.pricePlaceholder')} hint={t('adminEvents.priceHint')} />
                    <AdminInput label={t('adminEvents.ageGroupLabel')} value={editing.age_group ?? ''} onChange={e => setEditing(prev => ({ ...prev!, age_group: e.target.value }))} placeholder={t('adminEvents.ageGroupPlaceholder')} />
                  </div>

                  <AdminDivider label={t('adminEvents.postEventSection')} />
                  <AdminInput label={t('adminEvents.videoUrlLabel')} value={editing.video_url ?? ''} onChange={e => setEditing(prev => ({ ...prev!, video_url: e.target.value }))} placeholder={t('adminEvents.videoUrlPlaceholder')} />

                  <AnimatePresence>
                    {saveError && (
                      <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="flex items-center gap-2 text-rose-400 text-xs font-body bg-rose-500/8 border border-rose-500/15 rounded-xl px-3 py-2.5">
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />{saveError}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="flex gap-3 pt-1">
                    <button onClick={save} disabled={saving}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium font-body text-white transition-all disabled:opacity-60"
                      style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)' }}>
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                      {saving ? t('adminEvents.saving') : t('adminEvents.save')}
                    </button>
                    <button onClick={closeEditor} className="px-5 py-2.5 rounded-xl text-sm font-medium font-body text-white/50 border border-white/8 hover:text-white/80 hover:border-white/16 transition-all">
                      {t('adminEvents.cancel')}
                    </button>
                  </div>
                </div>
              </AdminCard>
            </motion.div>
          )}
        </AnimatePresence>

        {loading ? (
          <div className="flex items-center justify-center py-24"><Loader2 className="w-6 h-6 animate-spin text-white/20" /></div>
        ) : events.length === 0 ? (
          <div className="flex flex-col items-center py-24 text-center">
            <div className="w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/6 flex items-center justify-center mb-4">
              <CalendarDays className="w-6 h-6 text-white/15" />
            </div>
            <p className="text-white/25 font-body text-sm">{t('adminEvents.noEvents')}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {events.map(ev => {
              const taken = regCounts[ev.id] ?? 0;
              const spots = ev.max_participants != null ? ev.max_participants - taken : null;
              const isExpanded = expandedId === ev.id;
              return (
                <motion.div key={ev.id} layout className="rounded-2xl border border-white/6 bg-white/[0.02] overflow-hidden">
                  <div className="flex items-center gap-4 p-4">
                    {ev.cover_image ? (
                      <div className="w-14 h-14 rounded-xl flex-shrink-0 bg-cover bg-center opacity-70" style={{ backgroundImage: `url(${ev.cover_image})` }} />
                    ) : (
                      <div className="w-14 h-14 rounded-xl flex-shrink-0 bg-white/[0.04] border border-white/6 flex items-center justify-center">
                        <CalendarDays className="w-5 h-5 text-white/15" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <span className={`text-sm font-semibold font-body truncate ${ev.published ? 'text-white/85' : 'text-white/40'}`}>{ev.title}</span>
                        {ev.featured && <Star className="w-3 h-3 text-amber-400 flex-shrink-0" />}
                        {!ev.published && <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-white/[0.04] text-white/25 font-body border border-white/6">{t('adminEvents.draft')}</span>}
                        {(() => {
                          const enDone = Boolean((ev.title_en ?? '').trim());
                          return (
                            <span title={enDone ? 'English vertaald' : 'Geen Engelse vertaling — verborgen op de Engelse site'}
                              className={`inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-md font-body border ${
                                enDone ? 'bg-emerald-500/10 text-emerald-400/80 border-emerald-500/20' : 'bg-white/[0.04] text-white/25 border-white/6'
                              }`}>
                              EN
                            </span>
                          );
                        })()}
                        {ev.cta_enabled && <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-ember-500/10 text-ember-400/70 font-body border border-ember-500/20">CTA</span>}
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-white/28 font-body flex-wrap">
                        {ev.start_date && <span className="flex items-center gap-1"><CalendarDays className="w-3 h-3" />{fmtDate(ev.start_date)}</span>}
                        {ev.city && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{ev.city}</span>}
                        <span className="flex items-center gap-1"><Users className="w-3 h-3" />{taken} {t('adminEvents.registered')}{ev.max_participants != null ? ` / ${ev.max_participants}` : ''}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button onClick={() => setParticipantEvent(ev)} title={t('adminEvents.participants')} className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/8 flex items-center justify-center text-white/35 hover:text-white/70 hover:bg-white/[0.07] transition-all">
                        <Users className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => togglePublish(ev)} title={ev.published ? t('adminEvents.hide') : t('adminEvents.publish')} className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/8 flex items-center justify-center text-white/35 hover:text-white/70 hover:bg-white/[0.07] transition-all">
                        {ev.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                      <button onClick={() => openEdit(ev)} title={t('adminEvents.edit')} className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/8 flex items-center justify-center text-white/35 hover:text-white/70 hover:bg-white/[0.07] transition-all">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => deleteEvent(ev.id)} title={t('adminEvents.delete')} className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/8 flex items-center justify-center text-white/35 hover:text-rose-400 hover:bg-rose-500/10 transition-all">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setExpandedId(isExpanded ? null : ev.id)} className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/8 flex items-center justify-center text-white/25 hover:text-white/55 transition-all">
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden border-t border-white/5">
                        <div className="px-4 py-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-body">
                          <div>
                            <p className="text-white/20 uppercase tracking-wide mb-1">{t('adminEvents.status')}</p>
                            <p className="text-white/55">{ev.published ? t('adminEvents.published') : t('adminEvents.draft')}</p>
                          </div>
                          <div>
                            <p className="text-white/20 uppercase tracking-wide mb-1">{t('adminEvents.registrations')}</p>
                            <p className="text-white/55">{ev.reservations_enabled ? t('adminEvents.reservationsOn') : t('adminEvents.reservationsOff')}</p>
                          </div>
                          <div>
                            <p className="text-white/20 uppercase tracking-wide mb-1">{t('adminEvents.available')}</p>
                            <p className={`${spots !== null && spots <= 0 ? 'text-rose-400' : 'text-white/55'}`}>{spots === null ? t('adminEvents.unlimited') : `${spots} ${t('adminEvents.spots')}`}</p>
                          </div>
                          <div>
                            <p className="text-white/20 uppercase tracking-wide mb-1">{t('adminEvents.slugPath')}</p>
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

      <AnimatePresence>
        {participantEvent && <ParticipantDrawer event={participantEvent} onClose={() => setParticipantEvent(null)} t={t} dateLocale={dateLocale} />}
      </AnimatePresence>
    </AdminShell>
  );
}
