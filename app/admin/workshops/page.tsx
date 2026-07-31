'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { AdminInput, AdminTextarea, AdminSelect, AdminDivider } from '@/components/admin/AdminField';
import ImageUpload from '@/components/admin/ImageUpload';
import { supabase } from '@/lib/supabase';
import { useOrgFilter } from '@/hooks/useOrgFilter';
import { Plus, Eye, EyeOff, Pencil, Trash2, X, Check, CalendarDays, Star, GripVertical, Image as ImageIcon, Quote, ChartBar as BarChart2, Users, Building2, ChevronUp, ChevronDown } from 'lucide-react';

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
  created_at: string;
}

// ─────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────

const CATEGORY_OPTIONS = [
  { value: '', label: 'Kies categorie…' },
  { value: 'Mentale gezondheid', label: 'Mentale gezondheid' },
  { value: 'Identiteit', label: 'Identiteit & zelfwaarde' },
  { value: 'Sociale druk', label: 'Sociale druk' },
  { value: 'Relaties', label: 'Relaties & grenzen' },
  { value: 'Toekomst', label: 'Toekomst & stress' },
  { value: 'Anders', label: 'Anders' },
];

const TYPE_OPTIONS = [
  { value: '', label: 'Kies type…' },
  { value: 'Schoolworkshop', label: 'Schoolworkshop' },
  { value: 'Community event', label: 'Community event' },
  { value: 'Training', label: 'Training' },
  { value: 'Lezing', label: 'Lezing' },
  { value: 'Masterclass', label: 'Masterclass' },
  { value: 'Anders', label: 'Anders' },
];

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').replace(/-+/g, '-');
}

function emptyWorkshop(): Partial<Workshop> {
  return {
    title: '', slug: '', short_description: '', description: '', full_description: '',
    workshop_type: '', cover_image: '', gallery_images: [],
    workshop_date: null, city: '', location: '',
    duration_minutes: null, target_audience: '', age_group: '',
    participants_count: null, category: '',
    partner_name: '', partner_names: [],
    impact_quote: '', impact_quote_author: '', impact_result: '',
    stat_1_number: '', stat_1_label: '',
    stat_2_number: '', stat_2_label: '',
    stat_3_number: '', stat_3_label: '',
    video_url: '', cta_text: 'Workshop aanvragen', cta_link: '',
    featured: false, published: false,
  };
}

// ─────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────

export default function WorkshopsAdmin() {
  const [workshops, setWorkshops]     = useState<Workshop[]>([]);
  const [loading, setLoading]         = useState(true);
  const [panelOpen, setPanelOpen]     = useState(false);
  const [editing, setEditing]         = useState<Partial<Workshop> | null>(null);
  const [saving, setSaving]           = useState(false);
  const [deleting, setDeleting]       = useState(false);
  const [toast, setToast]             = useState('');
  const [toastType, setToastType]     = useState<'success' | 'error'>('success');
  const [deleteId, setDeleteId]       = useState<string | null>(null);
  const [galleryUrlInput, setGalleryUrlInput] = useState('');
  const [partnerInput, setPartnerInput] = useState('');

  // Which sections of the edit panel are expanded
  const [sections, setSections] = useState({
    basis: true, details: true, media: true, gallery: true,
    impact: true, stats: true, partners: true, cta: true,
  });
  const toggleSection = (k: keyof typeof sections) =>
    setSections(s => ({ ...s, [k]: !s[k] }));

  const { orgId, isGlobal, ownOrgId, loading: orgLoading } = useOrgFilter();

  const load = useCallback(async () => {
    if (orgLoading) return;
    setLoading(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let q = (supabase.from('workshops') as any)
      .select('*')
      .order('featured', { ascending: false })
      .order('created_at', { ascending: false });
    if (!isGlobal && orgId) q = q.eq('organization_id', orgId);
    const { data } = await q;
    setWorkshops((data as Workshop[]) ?? []);
    setLoading(false);
  }, [orgLoading, isGlobal, orgId]);

  useEffect(() => { load(); }, [load]);

  const openNew  = () => { setEditing(emptyWorkshop()); setPanelOpen(true); setGalleryUrlInput(''); setPartnerInput(''); };
  const openEdit = (w: Workshop) => {
    setEditing({ ...w, gallery_images: w.gallery_images ?? [], partner_names: w.partner_names ?? [] });
    setPanelOpen(true);
    setGalleryUrlInput('');
    setPartnerInput('');
  };
  const closePanel = () => { setPanelOpen(false); setEditing(null); };

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast(msg); setToastType(type); setTimeout(() => setToast(''), 4000);
  };

  const set = (patch: Partial<Workshop>) => setEditing(e => e ? { ...e, ...patch } : e);

  // Gallery helpers
  const addGalleryUrl = () => {
    const url = galleryUrlInput.trim();
    if (!url) return;
    setEditing(prev => prev ? { ...prev, gallery_images: [...(prev.gallery_images ?? []), url] } : prev);
    setGalleryUrlInput('');
  };
  const removeGalleryImage = (idx: number) =>
    setEditing(prev => prev ? { ...prev, gallery_images: (prev.gallery_images ?? []).filter((_, i) => i !== idx) } : prev);
  const moveGalleryImage = (idx: number, dir: -1 | 1) => {
    setEditing(prev => {
      if (!prev) return prev;
      const imgs = [...(prev.gallery_images ?? [])];
      const target = idx + dir;
      if (target < 0 || target >= imgs.length) return prev;
      [imgs[idx], imgs[target]] = [imgs[target], imgs[idx]];
      return { ...prev, gallery_images: imgs };
    });
  };
  const setCoverFromGallery = (url: string) => set({ cover_image: url });

  // Partner helpers
  const addPartner = () => {
    const p = partnerInput.trim();
    if (!p) return;
    setEditing(prev => prev ? { ...prev, partner_names: [...(prev.partner_names ?? []), p] } : prev);
    setPartnerInput('');
  };
  const removePartner = (idx: number) =>
    setEditing(prev => prev ? { ...prev, partner_names: (prev.partner_names ?? []).filter((_, i) => i !== idx) } : prev);

  // Save
  const handleSave = async () => {
    if (!editing?.title?.trim()) { showToast('Vul een titel in.', 'error'); return; }
    setSaving(true);
    const slug = editing.slug?.trim() || slugify(editing.title.trim());
    const payload = {
      title:               editing.title.trim(),
      slug,
      short_description:   editing.short_description?.trim() || null,
      description:         editing.description?.trim() || null,
      full_description:    editing.full_description?.trim() || null,
      cover_image:         editing.cover_image?.trim() || null,
      gallery_images:      editing.gallery_images ?? [],
      workshop_type:       editing.workshop_type?.trim() || null,
      workshop_date:       editing.workshop_date || null,
      city:                editing.city?.trim() || null,
      location:            editing.location?.trim() || null,
      duration_minutes:    editing.duration_minutes ?? null,
      target_audience:     editing.target_audience?.trim() || null,
      age_group:           editing.age_group?.trim() || null,
      participants_count:  editing.participants_count ?? null,
      category:            editing.category?.trim() || null,
      partner_name:        editing.partner_name?.trim() || null,
      partner_names:       editing.partner_names ?? [],
      impact_quote:        editing.impact_quote?.trim() || null,
      impact_quote_author: editing.impact_quote_author?.trim() || null,
      impact_result:       editing.impact_result?.trim() || null,
      stat_1_number:       editing.stat_1_number?.trim() || null,
      stat_1_label:        editing.stat_1_label?.trim() || null,
      stat_2_number:       editing.stat_2_number?.trim() || null,
      stat_2_label:        editing.stat_2_label?.trim() || null,
      stat_3_number:       editing.stat_3_number?.trim() || null,
      stat_3_label:        editing.stat_3_label?.trim() || null,
      video_url:           editing.video_url?.trim() || null,
      cta_text:            editing.cta_text?.trim() || 'Workshop aanvragen',
      cta_link:            editing.cta_link?.trim() || null,
      featured:            editing.featured ?? false,
      published:           editing.published ?? false,
    };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const table = supabase.from('workshops') as any;
    if (!editing.id) {
      const insertPayload = isGlobal ? payload : { ...payload, organization_id: ownOrgId };
      const { data, error } = await table.insert(insertPayload).select().single();
      if (error || !data) { setSaving(false); console.error('[WorkshopsAdmin] save failed:', error); showToast('Opslaan mislukt. Probeer het opnieuw.', 'error'); return; }
    } else {
      // Ownership guard
      const target = workshops.find(w => w.id === editing.id);
      if (!isGlobal && target && (target as Workshop & { organization_id?: string }).organization_id && (target as Workshop & { organization_id?: string }).organization_id !== ownOrgId) {
        setSaving(false); showToast('Geen toegang: deze workshop behoort tot een andere organisatie.', 'error'); return;
      }
      const { data, error } = await table.update(payload).eq('id', editing.id).select().single();
      if (error || !data) { setSaving(false); console.error('[WorkshopsAdmin] save failed:', error); showToast('Opslaan mislukt. Probeer het opnieuw.', 'error'); return; }
    }
    setSaving(false);
    showToast(!editing.id ? 'Workshop aangemaakt.' : 'Wijzigingen opgeslagen.');
    closePanel(); load();
  };

  const handleTogglePublish = async (w: Workshop) => {
    const newVal = !w.published;
    setWorkshops(prev => prev.map(x => x.id === w.id ? { ...x, published: newVal } : x));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.from('workshops') as any).update({ published: newVal }).eq('id', w.id).select().single();
    if (error || !data) {
      setWorkshops(prev => prev.map(x => x.id === w.id ? { ...x, published: w.published } : x));
      showToast('Bijwerken mislukt.', 'error');
    } else {
      setWorkshops(prev => prev.map(x => x.id === w.id ? { ...x, published: data.published } : x));
      showToast(data.published ? 'Gepubliceerd.' : 'Offline gehaald.');
    }
  };

  const handleToggleFeatured = async (w: Workshop) => {
    const newVal = !w.featured;
    setWorkshops(prev => prev.map(x => x.id === w.id ? { ...x, featured: newVal } : x));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('workshops') as any).update({ featured: newVal }).eq('id', w.id);
    if (error) {
      setWorkshops(prev => prev.map(x => x.id === w.id ? { ...x, featured: w.featured } : x));
      showToast('Bijwerken mislukt.', 'error');
    } else showToast(newVal ? 'Als uitgelicht gemarkeerd.' : 'Uitgelicht verwijderd.');
  };

  const handleDelete = async () => {
    if (!deleteId || deleting) return;
    // Ownership guard
    const target = workshops.find(w => w.id === deleteId);
    if (!isGlobal && target && (target as Workshop & { organization_id?: string }).organization_id && (target as Workshop & { organization_id?: string }).organization_id !== ownOrgId) {
      showToast('Geen toegang: deze workshop behoort tot een andere organisatie.', 'error');
      setDeleteId(null);
      return;
    }
    setDeleting(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('workshops') as any).delete().eq('id', deleteId);
    setDeleting(false);
    if (error) { console.error('[WorkshopsAdmin] delete failed:', error); showToast('Verwijderen mislukt. Probeer het opnieuw.', 'error'); return; }
    setWorkshops(prev => prev.filter(w => w.id !== deleteId));
    setDeleteId(null);
    showToast('Workshop verwijderd.');
    load();
  };

  // ─── Collapsible panel section helper ───
  function PanelSection({
    id, label, icon: Icon, children,
  }: { id: keyof typeof sections; label: string; icon: React.ElementType; children: React.ReactNode }) {
    const open = sections[id];
    return (
      <div>
        <button
          type="button"
          onClick={() => toggleSection(id)}
          className="w-full flex items-center justify-between py-1 mb-3 group"
        >
          <div className="flex items-center gap-2">
            <Icon className="w-3.5 h-3.5 text-teal-400/50" />
            <span className="text-[10px] font-medium tracking-[0.2em] uppercase text-white/30 font-body">{label}</span>
          </div>
          {open ? <ChevronUp className="w-3.5 h-3.5 text-white/20" /> : <ChevronDown className="w-3.5 h-3.5 text-white/20" />}
        </button>
        <div className="h-px bg-white/6 mb-4" />
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="space-y-4 pb-2">{children}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // ─── Render ───
  return (
    <AdminShell>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-5xl">
        <AdminPageHeader
          title="Workshops"
          description="Beheer workshops, foto-galerijen, impactcijfers en CTA's."
          action={
            <button onClick={openNew} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-700 to-teal-600 hover:from-teal-600 hover:to-teal-500 text-white text-sm font-semibold transition-all">
              <Plus className="w-4 h-4" />Nieuwe workshop
            </button>
          }
        />

        {loading ? (
          <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-20 rounded-2xl bg-white/[0.03] animate-pulse border border-white/6" />)}</div>
        ) : workshops.length === 0 ? (
          <AdminCard>
            <div className="flex flex-col items-center py-12 text-center">
              <CalendarDays className="w-10 h-10 text-white/12 mb-4" />
              <p className="text-white/30 font-body text-sm">Nog geen workshops. Voeg de eerste toe.</p>
            </div>
          </AdminCard>
        ) : (
          <div className="space-y-2">
            {workshops.map((w, i) => (
              <motion.div key={w.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className="flex items-center gap-3 p-4 rounded-2xl border border-white/7 bg-white/[0.025] hover:bg-white/[0.04] transition-colors group"
              >
                {w.cover_image ? (
                  <div className="w-14 h-10 rounded-xl flex-shrink-0 bg-cover bg-center opacity-60" style={{ backgroundImage: `url(${w.cover_image})` }} />
                ) : (
                  <div className="w-14 h-10 rounded-xl flex-shrink-0 bg-teal-500/8 border border-teal-500/15 flex items-center justify-center">
                    <CalendarDays className="w-4 h-4 text-teal-400/50" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-heading font-semibold text-white text-sm truncate">{w.title}</p>
                    {w.featured && <Star className="w-3 h-3 text-teal-400 fill-teal-400 flex-shrink-0" strokeWidth={0} />}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded font-body ${w.published ? 'bg-emerald-500/12 text-emerald-400' : 'bg-white/6 text-white/30'}`}>
                      {w.published ? 'Gepubliceerd' : 'Concept'}
                    </span>
                    {w.workshop_type && <span className="text-[10px] text-teal-400/50 font-body">{w.workshop_type}</span>}
                    {w.category && <span className="text-[10px] text-white/28 font-body">{w.category}</span>}
                    {w.city && <span className="text-[10px] text-white/22 font-body">{w.city}</span>}
                    {w.workshop_date && <span className="text-[10px] text-white/22 font-body">{w.workshop_date}</span>}
                    {w.participants_count != null && (
                      <span className="flex items-center gap-0.5 text-[10px] text-white/20 font-body">
                        <Users className="w-2.5 h-2.5" />{w.participants_count}
                      </span>
                    )}
                    {(w.gallery_images ?? []).length > 0 && (
                      <span className="flex items-center gap-0.5 text-[10px] text-white/20 font-body">
                        <ImageIcon className="w-2.5 h-2.5" />{w.gallery_images.length} foto&#39;s
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleToggleFeatured(w)} title={w.featured ? 'Uitgelicht verwijderen' : 'Als uitgelicht markeren'}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${w.featured ? 'text-teal-400 bg-teal-500/10' : 'text-white/30 hover:text-teal-400 hover:bg-teal-500/8'}`}>
                    <Star className={`w-3.5 h-3.5 ${w.featured ? 'fill-teal-400' : ''}`} strokeWidth={w.featured ? 0 : 1.5} />
                  </button>
                  <button onClick={() => handleTogglePublish(w)} className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white/80 hover:bg-white/6 transition-colors">
                    {w.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <button onClick={() => openEdit(w)} className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-teal-400 hover:bg-teal-500/8 transition-colors">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => setDeleteId(w.id)} className="w-8 h-8 rounded-lg flex items-center justify-center text-white/30 hover:text-rose-400 hover:bg-rose-500/8 transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* ── Edit panel ── */}
      <AnimatePresence>
        {panelOpen && editing && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closePanel} />
            <motion.div
              className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-2xl bg-[#07090f] border-l border-white/8 flex flex-col"
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
            >
              {/* Panel header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/7 flex-shrink-0">
                <h2 className="font-heading font-bold text-white text-lg">{editing.id ? 'Workshop bewerken' : 'Nieuwe workshop'}</h2>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Star className={`w-3.5 h-3.5 ${editing.featured ? 'text-teal-400 fill-teal-400' : 'text-white/30'}`} strokeWidth={editing.featured ? 0 : 1.5} />
                    <span className="text-xs text-white/40 font-body">Uitgelicht</span>
                    <button onClick={() => set({ featured: !editing.featured })} className={`relative w-9 h-5 rounded-full transition-colors duration-200 ${editing.featured ? 'bg-teal-500' : 'bg-white/12'}`}>
                      <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${editing.featured ? 'translate-x-4' : 'translate-x-0.5'}`} />
                    </button>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <span className="text-xs text-white/40 font-body">Gepubliceerd</span>
                    <button onClick={() => set({ published: !editing.published })} className={`relative w-9 h-5 rounded-full transition-colors duration-200 ${editing.published ? 'bg-emerald-500' : 'bg-white/12'}`}>
                      <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${editing.published ? 'translate-x-4' : 'translate-x-0.5'}`} />
                    </button>
                  </label>
                  <button onClick={closePanel} className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white border border-white/8">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">

                {/* ── BASIS ── */}
                <PanelSection id="basis" label="Basis informatie" icon={CalendarDays}>
                  <AdminInput label="Titel *" required value={editing.title ?? ''} onChange={e => set({ title: e.target.value })} placeholder="Workshop titel…" />
                  <AdminInput label="Slug (URL)" value={editing.slug ?? ''} onChange={e => set({ slug: e.target.value })} placeholder="automatisch op basis van titel" />
                  <AdminSelect label="Type" value={editing.workshop_type ?? ''} onChange={e => set({ workshop_type: e.target.value })} options={TYPE_OPTIONS} />
                  <AdminSelect label="Categorie" value={editing.category ?? ''} onChange={e => set({ category: e.target.value })} options={CATEGORY_OPTIONS} />
                  <AdminInput label="Korte omschrijving (voor kaarten)" value={editing.short_description ?? ''} onChange={e => set({ short_description: e.target.value })} placeholder="1–2 zinnen voor de listing…" />
                  <AdminTextarea label="Volledige omschrijving" rows={6} value={editing.full_description ?? ''} onChange={e => set({ full_description: e.target.value })} placeholder="Uitgebreide beschrijving van de workshop…" />
                  <AdminTextarea label="Samenvatting (legacy)" rows={3} value={editing.description ?? ''} onChange={e => set({ description: e.target.value })} placeholder="Optionele legacy omschrijving…" />
                </PanelSection>

                {/* ── DETAILS ── */}
                <PanelSection id="details" label="Praktische details" icon={Users}>
                  <div className="grid grid-cols-2 gap-4">
                    <AdminInput label="Datum" type="date" value={editing.workshop_date ?? ''} onChange={e => set({ workshop_date: e.target.value || null })} />
                    <AdminInput label="Stad" value={editing.city ?? ''} onChange={e => set({ city: e.target.value })} placeholder="Almere, Den Haag…" />
                  </div>
                  <AdminInput label="Locatienaam" value={editing.location ?? ''} onChange={e => set({ location: e.target.value })} placeholder="Bibliotheek Almere of Online" />
                  <div className="grid grid-cols-2 gap-4">
                    <AdminInput label="Duur (minuten)" type="number" value={editing.duration_minutes ?? ''} onChange={e => set({ duration_minutes: parseInt(e.target.value) || null })} placeholder="90" />
                    <AdminInput label="Leeftijdsgroep" value={editing.age_group ?? ''} onChange={e => set({ age_group: e.target.value })} placeholder="12–18 jaar" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <AdminInput label="Doelgroep" value={editing.target_audience ?? ''} onChange={e => set({ target_audience: e.target.value })} placeholder="Jongeren, Ouders…" />
                    <AdminInput label="Aantal deelnemers" type="number" value={editing.participants_count ?? ''} onChange={e => set({ participants_count: parseInt(e.target.value) || null })} placeholder="50" />
                  </div>
                </PanelSection>

                {/* ── COVER & MEDIA ── */}
                <PanelSection id="media" label="Cover afbeelding" icon={ImageIcon}>
                  <ImageUpload
                    value={editing.cover_image ?? ''}
                    onChange={url => set({ cover_image: url })}
                    label="Cover afbeelding"
                  />
                  {(editing.gallery_images ?? []).length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs text-white/30 font-body mb-2">Of kies uit galerij:</p>
                      <div className="flex flex-wrap gap-2">
                        {(editing.gallery_images ?? []).map((url, i) => (
                          <button
                            key={i}
                            onClick={() => setCoverFromGallery(url)}
                            className={`w-16 h-12 rounded-lg overflow-hidden border-2 transition-all ${editing.cover_image === url ? 'border-teal-400' : 'border-white/10 hover:border-white/30'}`}
                          >
                            <img src={url} alt="" className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="space-y-2 mt-2">
                    <AdminInput label="Video URL (optioneel)" value={editing.video_url ?? ''} onChange={e => set({ video_url: e.target.value })} placeholder="https://www.youtube.com/embed/…" />
                  </div>
                </PanelSection>

                {/* ── GALLERY ── */}
                <PanelSection id="gallery" label="Fotogalerij" icon={ImageIcon}>
                  <p className="text-xs text-white/30 font-body">Voeg foto-URL&#39;s toe via upload of handmatige URL. Gebruik pijltjes om te herordenen. Klik op foto voor cover.</p>
                  {(editing.gallery_images ?? []).length > 0 && (
                    <div className="space-y-2">
                      {(editing.gallery_images ?? []).map((url, idx) => (
                        <div key={idx} className={`flex items-center gap-2 p-2 rounded-xl border transition-all ${editing.cover_image === url ? 'border-teal-500/30 bg-teal-500/5' : 'bg-white/[0.03] border-white/8'}`}>
                          <button onClick={() => setCoverFromGallery(url)} className="flex-shrink-0 relative">
                            <div className="w-12 h-9 rounded-lg overflow-hidden border border-white/8">
                              <img src={url} alt="" className="w-full h-full object-cover opacity-70 hover:opacity-100 transition-opacity" />
                            </div>
                            {editing.cover_image === url && (
                              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-teal-500 flex items-center justify-center">
                                <Check className="w-2 h-2 text-white" />
                              </span>
                            )}
                          </button>
                          <p className="flex-1 text-xs text-white/38 font-body truncate">{url}</p>
                          <div className="flex gap-1 flex-shrink-0">
                            <button onClick={() => moveGalleryImage(idx, -1)} disabled={idx === 0} className="w-6 h-6 rounded flex items-center justify-center text-white/25 hover:text-white disabled:opacity-20 transition-colors">
                              <ChevronUp className="w-3 h-3" />
                            </button>
                            <button onClick={() => moveGalleryImage(idx, 1)} disabled={idx === (editing.gallery_images ?? []).length - 1} className="w-6 h-6 rounded flex items-center justify-center text-white/25 hover:text-white disabled:opacity-20 transition-colors">
                              <ChevronDown className="w-3 h-3" />
                            </button>
                            <button onClick={() => removeGalleryImage(idx)} className="w-6 h-6 rounded flex items-center justify-center text-white/25 hover:text-rose-400 transition-colors">
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-2">
                    <input
                      value={galleryUrlInput}
                      onChange={e => setGalleryUrlInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && addGalleryUrl()}
                      placeholder="https://images.pexels.com/… (URL van foto)"
                      className="flex-1 bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2 text-white font-body text-sm placeholder:text-white/20 outline-none focus:border-teal-500/40 transition-all"
                    />
                    <button onClick={addGalleryUrl} className="px-3 py-2 rounded-xl bg-teal-700/40 border border-teal-500/20 text-teal-400 text-sm hover:bg-teal-700/60 transition-colors flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span className="text-xs font-medium">Toevoegen</span>
                    </button>
                  </div>
                </PanelSection>

                {/* ── PARTNERS ── */}
                <PanelSection id="partners" label="Partners" icon={Building2}>
                  <AdminInput label="Primaire partner (legacy)" value={editing.partner_name ?? ''} onChange={e => set({ partner_name: e.target.value })} placeholder="GGD Haaglanden…" />
                  <div>
                    <p className="text-xs font-medium text-white/50 font-body tracking-wide uppercase mb-1.5">Alle partners</p>
                    {(editing.partner_names ?? []).length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {(editing.partner_names ?? []).map((p, i) => (
                          <span key={i} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-body bg-white/5 border border-white/10 text-white/65">
                            {p}
                            <button onClick={() => removePartner(i)} className="text-white/30 hover:text-rose-400 transition-colors">
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-2">
                      <input
                        value={partnerInput}
                        onChange={e => setPartnerInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && addPartner()}
                        placeholder="Naam van partner organisatie…"
                        className="flex-1 bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2 text-white font-body text-sm placeholder:text-white/20 outline-none focus:border-teal-500/40 transition-all"
                      />
                      <button onClick={addPartner} className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white/50 text-xs hover:text-white hover:border-white/20 transition-colors">
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </PanelSection>

                {/* ── IMPACT ── */}
                <PanelSection id="impact" label="Impact & quote" icon={Quote}>
                  <AdminTextarea label="Impact quote / testimonial" rows={3} value={editing.impact_quote ?? ''} onChange={e => set({ impact_quote: e.target.value })} placeholder="&ldquo;Deze workshop heeft mijn kijk op mezelf veranderd.&rdquo;" />
                  <AdminInput label="Naam / bron van de quote" value={editing.impact_quote_author ?? ''} onChange={e => set({ impact_quote_author: e.target.value })} placeholder="Deelnemer, 16 jaar" />
                  <AdminInput label="Impact resultaat (1 zin)" value={editing.impact_result ?? ''} onChange={e => set({ impact_result: e.target.value })} placeholder="92% van de deelnemers voelde zich gehoord." />
                </PanelSection>

                {/* ── STATS ── */}
                <PanelSection id="stats" label="Statistieken (3 cijfers)" icon={BarChart2}>
                  <p className="text-xs text-white/30 font-body">Laat worden leeggelaten als er geen statistieken zijn.</p>
                  {([1, 2, 3] as const).map(n => (
                    <div key={n} className="grid grid-cols-2 gap-3">
                      <AdminInput
                        label={`Stat ${n} — Cijfer`}
                        value={(editing as Record<string, string | null | undefined>)[`stat_${n}_number`] ?? ''}
                        onChange={e => set({ [`stat_${n}_number`]: e.target.value } as Partial<Workshop>)}
                        placeholder="250+"
                      />
                      <AdminInput
                        label={`Stat ${n} — Label`}
                        value={(editing as Record<string, string | null | undefined>)[`stat_${n}_label`] ?? ''}
                        onChange={e => set({ [`stat_${n}_label`]: e.target.value } as Partial<Workshop>)}
                        placeholder="Deelnemers"
                      />
                    </div>
                  ))}
                </PanelSection>

                {/* ── CTA ── */}
                <PanelSection id="cta" label="Call-to-action knop" icon={Star}>
                  <AdminInput label="CTA tekst" value={editing.cta_text ?? ''} onChange={e => set({ cta_text: e.target.value })} placeholder="Workshop aanvragen" />
                  <AdminInput label="CTA link (URL of mailto:)" value={editing.cta_link ?? ''} onChange={e => set({ cta_link: e.target.value })} placeholder="https://… of mailto:info@projecthelp.nl" />
                </PanelSection>

              </div>

              <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-white/7 flex-shrink-0">
                <button onClick={closePanel} className="px-4 py-2.5 rounded-xl text-sm text-white/40 hover:text-white/70 font-body transition-colors">Annuleren</button>
                <button onClick={handleSave} disabled={saving || !editing.title} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-700 to-teal-600 hover:from-teal-600 hover:to-teal-500 text-white text-sm font-semibold transition-all disabled:opacity-50">
                  {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Check className="w-4 h-4" />}
                  {saving ? 'Opslaan…' : (editing.id ? 'Opslaan' : 'Aanmaken')}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Delete confirm ── */}
      <AnimatePresence>
        {deleteId && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => !deleting && setDeleteId(null)} />
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center px-4 pointer-events-none"
              initial={{ opacity: 0, scale: 0.95, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
            >
              <div className="pointer-events-auto bg-[#0a0c12] border border-white/10 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-4">
                  <Trash2 className="w-4 h-4 text-rose-400" />
                </div>
                <h3 className="font-heading font-bold text-white text-lg mb-2">Workshop definitief verwijderen?</h3>
                <p className="text-white/40 font-body text-sm mb-6 leading-relaxed">Dit verwijdert de workshop en alle bijbehorende gegevens permanent.</p>
                <div className="flex gap-3">
                  <button onClick={() => setDeleteId(null)} disabled={deleting} className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/50 text-sm font-body hover:text-white/80 hover:border-white/20 transition-colors disabled:opacity-40">Annuleren</button>
                  <button onClick={handleDelete} disabled={deleting} className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold transition-colors disabled:opacity-60">
                    {deleting ? 'Verwijderen…' : 'Definitief verwijderen'}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Toast ── */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
            className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] text-white text-sm font-body font-medium px-5 py-3 rounded-xl shadow-xl whitespace-nowrap ${toastType === 'error' ? 'bg-rose-600' : 'bg-emerald-600'}`}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </AdminShell>
  );
}
