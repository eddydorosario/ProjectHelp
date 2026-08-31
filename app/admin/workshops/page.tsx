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
import { useLanguage } from '@/hooks/useLanguage';
import { Plus, Eye, EyeOff, Pencil, Trash2, X, Check, CalendarDays, Star, Image as ImageIcon, Quote, ChartBar as BarChart2, Users, Building2, ChevronUp, ChevronDown } from 'lucide-react';

interface Workshop {
  id: string; title: string; slug: string;
  short_description: string | null; description: string | null; full_description: string | null;
  cover_image: string | null; gallery_images: string[];
  workshop_type: string | null; workshop_date: string | null;
  city: string | null; location: string | null;
  duration_minutes: number | null; target_audience: string | null; age_group: string | null;
  participants_count: number | null; category: string | null;
  partner_name: string | null; partner_names: string[];
  impact_quote: string | null; impact_quote_author: string | null; impact_result: string | null;
  stat_1_number: string | null; stat_1_label: string | null;
  stat_2_number: string | null; stat_2_label: string | null;
  stat_3_number: string | null; stat_3_label: string | null;
  video_url: string | null; cta_text: string | null; cta_link: string | null;
  featured: boolean; published: boolean; created_at: string;
}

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
    stat_1_number: '', stat_1_label: '', stat_2_number: '', stat_2_label: '', stat_3_number: '', stat_3_label: '',
    video_url: '', cta_text: '', cta_link: '',
    featured: false, published: false,
  };
}

export default function WorkshopsAdmin() {
  const { t } = useLanguage();
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [loading, setLoading] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  const [editing, setEditing] = useState<Partial<Workshop> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [galleryUrlInput, setGalleryUrlInput] = useState('');
  const [partnerInput, setPartnerInput] = useState('');

  const [sections, setSections] = useState({
    basis: true, details: true, media: true, gallery: true,
    impact: true, stats: true, partners: true, cta: true,
  });
  const toggleSection = (k: keyof typeof sections) => setSections(s => ({ ...s, [k]: !s[k] }));

  const { orgId, isGlobal, ownOrgId, loading: orgLoading } = useOrgFilter();

  const load = useCallback(async () => {
    if (orgLoading) return;
    setLoading(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let q = (supabase.from('workshops') as any).select('*').order('featured', { ascending: false }).order('created_at', { ascending: false });
    if (!isGlobal && orgId) q = q.eq('organization_id', orgId);
    const { data } = await q;
    setWorkshops((data as Workshop[]) ?? []);
    setLoading(false);
  }, [orgLoading, isGlobal, orgId]);

  useEffect(() => { load(); }, [load]);

  const openNew = () => { setEditing(emptyWorkshop()); setPanelOpen(true); setGalleryUrlInput(''); setPartnerInput(''); };
  const openEdit = (w: Workshop) => {
    setEditing({ ...w, gallery_images: w.gallery_images ?? [], partner_names: w.partner_names ?? [] });
    setPanelOpen(true); setGalleryUrlInput(''); setPartnerInput('');
  };
  const closePanel = () => { setPanelOpen(false); setEditing(null); };

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast(msg); setToastType(type); setTimeout(() => setToast(''), 4000);
  };

  const set = (patch: Partial<Workshop>) => setEditing(e => e ? { ...e, ...patch } : e);

  const addGalleryUrl = () => {
    const url = galleryUrlInput.trim(); if (!url) return;
    setEditing(prev => prev ? { ...prev, gallery_images: [...(prev.gallery_images ?? []), url] } : prev);
    setGalleryUrlInput('');
  };
  const removeGalleryImage = (idx: number) =>
    setEditing(prev => prev ? { ...prev, gallery_images: (prev.gallery_images ?? []).filter((_, i) => i !== idx) } : prev);
  const moveGalleryImage = (idx: number, dir: -1 | 1) => {
    setEditing(prev => {
      if (!prev) return prev;
      const imgs = [...(prev.gallery_images ?? [])]; const target = idx + dir;
      if (target < 0 || target >= imgs.length) return prev;
      [imgs[idx], imgs[target]] = [imgs[target], imgs[idx]];
      return { ...prev, gallery_images: imgs };
    });
  };
  const setCoverFromGallery = (url: string) => set({ cover_image: url });

  const addPartner = () => {
    const p = partnerInput.trim(); if (!p) return;
    setEditing(prev => prev ? { ...prev, partner_names: [...(prev.partner_names ?? []), p] } : prev);
    setPartnerInput('');
  };
  const removePartner = (idx: number) =>
    setEditing(prev => prev ? { ...prev, partner_names: (prev.partner_names ?? []).filter((_, i) => i !== idx) } : prev);

  const handleSave = async () => {
    if (!editing?.title?.trim()) { showToast(t('adminWorkshops.titleRequired'), 'error'); return; }
    setSaving(true);
    const slug = editing.slug?.trim() || slugify(editing.title.trim());
    const payload = {
      title: editing.title.trim(), slug,
      short_description: editing.short_description?.trim() || null,
      description: editing.description?.trim() || null,
      full_description: editing.full_description?.trim() || null,
      cover_image: editing.cover_image?.trim() || null,
      gallery_images: editing.gallery_images ?? [],
      workshop_type: editing.workshop_type?.trim() || null,
      workshop_date: editing.workshop_date || null,
      city: editing.city?.trim() || null, location: editing.location?.trim() || null,
      duration_minutes: editing.duration_minutes ?? null,
      target_audience: editing.target_audience?.trim() || null,
      age_group: editing.age_group?.trim() || null,
      participants_count: editing.participants_count ?? null,
      category: editing.category?.trim() || null,
      partner_name: editing.partner_name?.trim() || null,
      partner_names: editing.partner_names ?? [],
      impact_quote: editing.impact_quote?.trim() || null,
      impact_quote_author: editing.impact_quote_author?.trim() || null,
      impact_result: editing.impact_result?.trim() || null,
      stat_1_number: editing.stat_1_number?.trim() || null, stat_1_label: editing.stat_1_label?.trim() || null,
      stat_2_number: editing.stat_2_number?.trim() || null, stat_2_label: editing.stat_2_label?.trim() || null,
      stat_3_number: editing.stat_3_number?.trim() || null, stat_3_label: editing.stat_3_label?.trim() || null,
      video_url: editing.video_url?.trim() || null,
      cta_text: editing.cta_text?.trim() || null,
      cta_link: editing.cta_link?.trim() || null,
      featured: editing.featured ?? false, published: editing.published ?? false,
    };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const table = supabase.from('workshops') as any;
    if (!editing.id) {
      const insertPayload = isGlobal ? payload : { ...payload, organization_id: ownOrgId };
      const { data, error } = await table.insert(insertPayload).select().single();
      if (error || !data) { setSaving(false); console.error('[WorkshopsAdmin] save failed:', error); showToast(t('adminWorkshops.saveFailed'), 'error'); return; }
    } else {
      const target = workshops.find(w => w.id === editing.id);
      if (!isGlobal && target && (target as Workshop & { organization_id?: string }).organization_id && (target as Workshop & { organization_id?: string }).organization_id !== ownOrgId) {
        setSaving(false); showToast(t('adminWorkshops.noAccessOtherOrg'), 'error'); return;
      }
      const { data, error } = await table.update(payload).eq('id', editing.id).select().single();
      if (error || !data) { setSaving(false); console.error('[WorkshopsAdmin] save failed:', error); showToast(t('adminWorkshops.saveFailed'), 'error'); return; }
    }
    setSaving(false);
    showToast(!editing.id ? t('adminWorkshops.createdToast') : t('adminWorkshops.savedToast'));
    closePanel(); load();
  };

  const handleTogglePublish = async (w: Workshop) => {
    const newVal = !w.published;
    setWorkshops(prev => prev.map(x => x.id === w.id ? { ...x, published: newVal } : x));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.from('workshops') as any).update({ published: newVal }).eq('id', w.id).select().single();
    if (error || !data) {
      setWorkshops(prev => prev.map(x => x.id === w.id ? { ...x, published: w.published } : x));
      showToast(t('adminWorkshops.updateFailed'), 'error');
    } else {
      setWorkshops(prev => prev.map(x => x.id === w.id ? { ...x, published: data.published } : x));
      showToast(data.published ? t('adminWorkshops.publishedToast') : t('adminWorkshops.unpublishedToast'));
    }
  };

  const handleToggleFeatured = async (w: Workshop) => {
    const newVal = !w.featured;
    setWorkshops(prev => prev.map(x => x.id === w.id ? { ...x, featured: newVal } : x));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('workshops') as any).update({ featured: newVal }).eq('id', w.id);
    if (error) {
      setWorkshops(prev => prev.map(x => x.id === w.id ? { ...x, featured: w.featured } : x));
      showToast(t('adminWorkshops.updateFailed'), 'error');
    } else showToast(newVal ? t('adminWorkshops.featuredToast') : t('adminWorkshops.unfeaturedToast'));
  };

  const handleDelete = async () => {
    if (!deleteId || deleting) return;
    const target = workshops.find(w => w.id === deleteId);
    if (!isGlobal && target && (target as Workshop & { organization_id?: string }).organization_id && (target as Workshop & { organization_id?: string }).organization_id !== ownOrgId) {
      showToast(t('adminWorkshops.noAccessOtherOrg'), 'error'); setDeleteId(null); return;
    }
    setDeleting(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('workshops') as any).delete().eq('id', deleteId);
    setDeleting(false);
    if (error) { console.error('[WorkshopsAdmin] delete failed:', error); showToast(t('adminWorkshops.deleteFailed'), 'error'); return; }
    setWorkshops(prev => prev.filter(w => w.id !== deleteId));
    setDeleteId(null);
    showToast(t('adminWorkshops.deleteSuccess'));
    load();
  };

  function PanelSection({ id, label, icon: Icon, children }: { id: keyof typeof sections; label: string; icon: React.ElementType; children: React.ReactNode }) {
    const open = sections[id];
    return (
      <div>
        <button type="button" onClick={() => toggleSection(id)} className="w-full flex items-center justify-between py-1 mb-3 group">
          <div className="flex items-center gap-2">
            <Icon className="w-3.5 h-3.5 text-teal-400/50" />
            <span className="text-[10px] font-medium tracking-[0.2em] uppercase text-white/30 font-body">{label}</span>
          </div>
          {open ? <ChevronUp className="w-3.5 h-3.5 text-white/20" /> : <ChevronDown className="w-3.5 h-3.5 text-white/20" />}
        </button>
        <div className="h-px bg-white/6 mb-4" />
        <AnimatePresence initial={false}>
          {open && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
              <div className="space-y-4 pb-2">{children}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  const categoryOptions = [
    { value: '', label: t('adminWorkshops.categoryChoose') },
    { value: 'Mentale gezondheid', label: t('adminWorkshops.catMentalHealth') },
    { value: 'Identiteit', label: t('adminWorkshops.catIdentity') },
    { value: 'Sociale druk', label: t('adminWorkshops.catSocialPressure') },
    { value: 'Relaties', label: t('adminWorkshops.catRelationships') },
    { value: 'Toekomst', label: t('adminWorkshops.catFuture') },
    { value: 'Anders', label: t('adminWorkshops.catOther') },
  ];

  const typeOptions = [
    { value: '', label: t('adminWorkshops.typeChoose') },
    { value: 'Schoolworkshop', label: t('adminWorkshops.typeSchoolworkshop') },
    { value: 'Community event', label: t('adminWorkshops.typeCommunityEvent') },
    { value: 'Training', label: t('adminWorkshops.typeTraining') },
    { value: 'Lezing', label: t('adminWorkshops.typeLezing') },
    { value: 'Masterclass', label: t('adminWorkshops.typeMasterclass') },
    { value: 'Anders', label: t('adminWorkshops.typeAnders') },
  ];

  return (
    <AdminShell>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-5xl">
        <AdminPageHeader
          title={t('adminWorkshops.title')}
          description={t('adminWorkshops.description')}
          action={
            <button onClick={openNew} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-700 to-teal-600 hover:from-teal-600 hover:to-teal-500 text-white text-sm font-semibold transition-all">
              <Plus className="w-4 h-4" />{t('adminWorkshops.createNew')}
            </button>
          }
        />

        {loading ? (
          <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-20 rounded-2xl bg-white/[0.03] animate-pulse border border-white/6" />)}</div>
        ) : workshops.length === 0 ? (
          <AdminCard>
            <div className="flex flex-col items-center py-12 text-center">
              <CalendarDays className="w-10 h-10 text-white/12 mb-4" />
              <p className="text-white/30 font-body text-sm">{t('adminWorkshops.noWorkshops')}</p>
            </div>
          </AdminCard>
        ) : (
          <div className="space-y-2">
            {workshops.map((w, i) => (
              <motion.div key={w.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className="flex items-center gap-3 p-4 rounded-2xl border border-white/7 bg-white/[0.025] hover:bg-white/[0.04] transition-colors group">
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
                      {w.published ? t('adminWorkshops.published') : t('adminWorkshops.draft')}
                    </span>
                    {w.workshop_type && <span className="text-[10px] text-teal-400/50 font-body">{w.workshop_type}</span>}
                    {w.category && <span className="text-[10px] text-white/28 font-body">{w.category}</span>}
                    {w.city && <span className="text-[10px] text-white/22 font-body">{w.city}</span>}
                    {w.workshop_date && <span className="text-[10px] text-white/22 font-body">{w.workshop_date}</span>}
                    {w.participants_count != null && <span className="flex items-center gap-0.5 text-[10px] text-white/20 font-body"><Users className="w-2.5 h-2.5" />{w.participants_count}</span>}
                    {(w.gallery_images ?? []).length > 0 && (
                      <span className="flex items-center gap-0.5 text-[10px] text-white/20 font-body"><ImageIcon className="w-2.5 h-2.5" />{w.gallery_images.length} {t('adminWorkshops.photos')}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleToggleFeatured(w)} title={w.featured ? t('adminWorkshops.removeFeatured') : t('adminWorkshops.addFeatured')}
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

      <AnimatePresence>
        {panelOpen && editing && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closePanel} />
            <motion.div className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-2xl bg-[#07090f] border-l border-white/8 flex flex-col"
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}>
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/7 flex-shrink-0">
                <h2 className="font-heading font-bold text-white text-lg">{editing.id ? t('adminWorkshops.editTitle') : t('adminWorkshops.newTitle')}</h2>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Star className={`w-3.5 h-3.5 ${editing.featured ? 'text-teal-400 fill-teal-400' : 'text-white/30'}`} strokeWidth={editing.featured ? 0 : 1.5} />
                    <span className="text-xs text-white/40 font-body">{t('adminWorkshops.featured')}</span>
                    <button onClick={() => set({ featured: !editing.featured })} className={`relative w-9 h-5 rounded-full transition-colors duration-200 ${editing.featured ? 'bg-teal-500' : 'bg-white/12'}`}>
                      <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${editing.featured ? 'translate-x-4' : 'translate-x-0.5'}`} />
                    </button>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <span className="text-xs text-white/40 font-body">{t('adminWorkshops.publishedLabel')}</span>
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
                <PanelSection id="basis" label={t('adminWorkshops.basisSection')} icon={CalendarDays}>
                  <AdminInput label={t('adminWorkshops.titleLabel')} required value={editing.title ?? ''} onChange={e => set({ title: e.target.value })} placeholder={t('adminWorkshops.titlePlaceholder')} />
                  <AdminInput label={t('adminWorkshops.slugLabel')} value={editing.slug ?? ''} onChange={e => set({ slug: e.target.value })} placeholder={t('adminWorkshops.slugPlaceholder')} />
                  <AdminSelect label={t('adminWorkshops.typeLabel')} value={editing.workshop_type ?? ''} onChange={e => set({ workshop_type: e.target.value })} options={typeOptions} />
                  <AdminSelect label={t('adminWorkshops.categoryLabel')} value={editing.category ?? ''} onChange={e => set({ category: e.target.value })} options={categoryOptions} />
                  <AdminInput label={t('adminWorkshops.shortDescLabel')} value={editing.short_description ?? ''} onChange={e => set({ short_description: e.target.value })} placeholder={t('adminWorkshops.shortDescPlaceholder')} />
                  <AdminTextarea label={t('adminWorkshops.fullDescLabel')} rows={6} value={editing.full_description ?? ''} onChange={e => set({ full_description: e.target.value })} placeholder={t('adminWorkshops.fullDescPlaceholder')} />
                  <AdminTextarea label={t('adminWorkshops.legacyDescLabel')} rows={3} value={editing.description ?? ''} onChange={e => set({ description: e.target.value })} placeholder={t('adminWorkshops.legacyDescPlaceholder')} />
                </PanelSection>

                <PanelSection id="details" label={t('adminWorkshops.detailsSection')} icon={Users}>
                  <div className="grid grid-cols-2 gap-4">
                    <AdminInput label={t('adminWorkshops.dateLabel')} type="date" value={editing.workshop_date ?? ''} onChange={e => set({ workshop_date: e.target.value || null })} />
                    <AdminInput label={t('adminWorkshops.cityLabel')} value={editing.city ?? ''} onChange={e => set({ city: e.target.value })} placeholder={t('adminWorkshops.cityPlaceholder')} />
                  </div>
                  <AdminInput label={t('adminWorkshops.locationLabel')} value={editing.location ?? ''} onChange={e => set({ location: e.target.value })} placeholder={t('adminWorkshops.locationPlaceholder')} />
                  <div className="grid grid-cols-2 gap-4">
                    <AdminInput label={t('adminWorkshops.durationLabel')} type="number" value={editing.duration_minutes ?? ''} onChange={e => set({ duration_minutes: parseInt(e.target.value) || null })} placeholder={t('adminWorkshops.durationPlaceholder')} />
                    <AdminInput label={t('adminWorkshops.ageGroupLabel')} value={editing.age_group ?? ''} onChange={e => set({ age_group: e.target.value })} placeholder={t('adminWorkshops.ageGroupPlaceholder')} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <AdminInput label={t('adminWorkshops.targetAudienceLabel')} value={editing.target_audience ?? ''} onChange={e => set({ target_audience: e.target.value })} placeholder={t('adminWorkshops.targetAudiencePlaceholder')} />
                    <AdminInput label={t('adminWorkshops.participantsLabel')} type="number" value={editing.participants_count ?? ''} onChange={e => set({ participants_count: parseInt(e.target.value) || null })} placeholder={t('adminWorkshops.participantsPlaceholder')} />
                  </div>
                </PanelSection>

                <PanelSection id="media" label={t('adminWorkshops.coverSection')} icon={ImageIcon}>
                  <ImageUpload value={editing.cover_image ?? ''} onChange={url => set({ cover_image: url })} label={t('adminWorkshops.coverLabel')} />
                  {(editing.gallery_images ?? []).length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs text-white/30 font-body mb-2">{t('adminWorkshops.orChooseFromGallery')}</p>
                      <div className="flex flex-wrap gap-2">
                        {(editing.gallery_images ?? []).map((url, i) => (
                          <button key={i} onClick={() => setCoverFromGallery(url)} className={`w-16 h-12 rounded-lg overflow-hidden border-2 transition-all ${editing.cover_image === url ? 'border-teal-400' : 'border-white/10 hover:border-white/30'}`}>
                            <img src={url} alt="" className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="space-y-2 mt-2">
                    <AdminInput label={t('adminWorkshops.videoUrlLabel')} value={editing.video_url ?? ''} onChange={e => set({ video_url: e.target.value })} placeholder={t('adminWorkshops.videoUrlPlaceholder')} />
                  </div>
                </PanelSection>

                <PanelSection id="gallery" label={t('adminWorkshops.gallerySection')} icon={ImageIcon}>
                  <p className="text-xs text-white/30 font-body">{t('adminWorkshops.galleryHint')}</p>
                  {(editing.gallery_images ?? []).length > 0 && (
                    <div className="space-y-2">
                      {(editing.gallery_images ?? []).map((url, idx) => (
                        <div key={idx} className={`flex items-center gap-2 p-2 rounded-xl border transition-all ${editing.cover_image === url ? 'border-teal-500/30 bg-teal-500/5' : 'bg-white/[0.03] border-white/8'}`}>
                          <button onClick={() => setCoverFromGallery(url)} className="flex-shrink-0 relative">
                            <div className="w-12 h-9 rounded-lg overflow-hidden border border-white/8">
                              <img src={url} alt="" className="w-full h-full object-cover opacity-70 hover:opacity-100 transition-opacity" />
                            </div>
                            {editing.cover_image === url && <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-teal-500 flex items-center justify-center"><Check className="w-2 h-2 text-white" /></span>}
                          </button>
                          <p className="flex-1 text-xs text-white/38 font-body truncate">{url}</p>
                          <div className="flex gap-1 flex-shrink-0">
                            <button onClick={() => moveGalleryImage(idx, -1)} disabled={idx === 0} className="w-6 h-6 rounded flex items-center justify-center text-white/25 hover:text-white disabled:opacity-20 transition-colors"><ChevronUp className="w-3 h-3" /></button>
                            <button onClick={() => moveGalleryImage(idx, 1)} disabled={idx === (editing.gallery_images ?? []).length - 1} className="w-6 h-6 rounded flex items-center justify-center text-white/25 hover:text-white disabled:opacity-20 transition-colors"><ChevronDown className="w-3 h-3" /></button>
                            <button onClick={() => removeGalleryImage(idx)} className="w-6 h-6 rounded flex items-center justify-center text-white/25 hover:text-rose-400 transition-colors"><X className="w-3 h-3" /></button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-2">
                    <input value={galleryUrlInput} onChange={e => setGalleryUrlInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && addGalleryUrl()}
                      placeholder={t('adminWorkshops.galleryUrlPlaceholder')}
                      className="flex-1 bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2 text-white font-body text-sm placeholder:text-white/20 outline-none focus:border-teal-500/40 transition-all" />
                    <button onClick={addGalleryUrl} className="px-3 py-2 rounded-xl bg-teal-700/40 border border-teal-500/20 text-teal-400 text-sm hover:bg-teal-700/60 transition-colors flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5" /><span className="text-xs font-medium">{t('adminWorkshops.addToGallery')}</span>
                    </button>
                  </div>
                </PanelSection>

                <PanelSection id="partners" label={t('adminWorkshops.partnersSection')} icon={Building2}>
                  <AdminInput label={t('adminWorkshops.primaryPartnerLabel')} value={editing.partner_name ?? ''} onChange={e => set({ partner_name: e.target.value })} placeholder={t('adminWorkshops.primaryPartnerPlaceholder')} />
                  <div>
                    <p className="text-xs font-medium text-white/50 font-body tracking-wide uppercase mb-1.5">{t('adminWorkshops.allPartnersLabel')}</p>
                    {(editing.partner_names ?? []).length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {(editing.partner_names ?? []).map((p, i) => (
                          <span key={i} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-body bg-white/5 border border-white/10 text-white/65">
                            {p}
                            <button onClick={() => removePartner(i)} className="text-white/30 hover:text-rose-400 transition-colors"><X className="w-3 h-3" /></button>
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-2">
                      <input value={partnerInput} onChange={e => setPartnerInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && addPartner()}
                        placeholder={t('adminWorkshops.partnerInputPlaceholder')}
                        className="flex-1 bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2 text-white font-body text-sm placeholder:text-white/20 outline-none focus:border-teal-500/40 transition-all" />
                      <button onClick={addPartner} className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white/50 text-xs hover:text-white hover:border-white/20 transition-colors"><Plus className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                </PanelSection>

                <PanelSection id="impact" label={t('adminWorkshops.impactSection')} icon={Quote}>
                  <AdminTextarea label={t('adminWorkshops.impactQuoteLabel')} rows={3} value={editing.impact_quote ?? ''} onChange={e => set({ impact_quote: e.target.value })} placeholder={t('adminWorkshops.impactQuotePlaceholder')} />
                  <AdminInput label={t('adminWorkshops.impactAuthorLabel')} value={editing.impact_quote_author ?? ''} onChange={e => set({ impact_quote_author: e.target.value })} placeholder={t('adminWorkshops.impactAuthorPlaceholder')} />
                  <AdminInput label={t('adminWorkshops.impactResultLabel')} value={editing.impact_result ?? ''} onChange={e => set({ impact_result: e.target.value })} placeholder={t('adminWorkshops.impactResultPlaceholder')} />
                </PanelSection>

                <PanelSection id="stats" label={t('adminWorkshops.statsSection')} icon={BarChart2}>
                  <p className="text-xs text-white/30 font-body">{t('adminWorkshops.statsHint')}</p>
                  {([1, 2, 3] as const).map(n => (
                    <div key={n} className="grid grid-cols-2 gap-3">
                      <AdminInput label={`${t('adminWorkshops.statNumber')} ${n}`} value={(editing as Record<string, string | null | undefined>)[`stat_${n}_number`] ?? ''} onChange={e => set({ [`stat_${n}_number`]: e.target.value } as Partial<Workshop>)} placeholder="250+" />
                      <AdminInput label={`${t('adminWorkshops.statLabel')} ${n}`} value={(editing as Record<string, string | null | undefined>)[`stat_${n}_label`] ?? ''} onChange={e => set({ [`stat_${n}_label`]: e.target.value } as Partial<Workshop>)} placeholder={t('adminWorkshops.participantsLabel')} />
                    </div>
                  ))}
                </PanelSection>

                <PanelSection id="cta" label={t('adminWorkshops.ctaSection')} icon={Star}>
                  <AdminInput label={t('adminWorkshops.ctaTextLabel')} value={editing.cta_text ?? ''} onChange={e => set({ cta_text: e.target.value })} placeholder={t('adminWorkshops.ctaTextPlaceholder')} />
                  <AdminInput label={t('adminWorkshops.ctaLinkLabel')} value={editing.cta_link ?? ''} onChange={e => set({ cta_link: e.target.value })} placeholder={t('adminWorkshops.ctaLinkPlaceholder')} />
                </PanelSection>
              </div>

              <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-white/7 flex-shrink-0">
                <button onClick={closePanel} className="px-4 py-2.5 rounded-xl text-sm text-white/40 hover:text-white/70 font-body transition-colors">{t('adminWorkshops.cancel')}</button>
                <button onClick={handleSave} disabled={saving || !editing.title} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-700 to-teal-600 hover:from-teal-600 hover:to-teal-500 text-white text-sm font-semibold transition-all disabled:opacity-50">
                  {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Check className="w-4 h-4" />}
                  {saving ? t('adminWorkshops.saving') : (editing.id ? t('adminWorkshops.save') : t('adminWorkshops.create'))}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteId && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => !deleting && setDeleteId(null)} />
            <motion.div className="fixed inset-0 z-50 flex items-center justify-center px-4 pointer-events-none"
              initial={{ opacity: 0, scale: 0.95, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 8 }} transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}>
              <div className="pointer-events-auto bg-[#0a0c12] border border-white/10 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-4"><Trash2 className="w-4 h-4 text-rose-400" /></div>
                <h3 className="font-heading font-bold text-white text-lg mb-2">{t('adminWorkshops.deleteConfirmTitle')}</h3>
                <p className="text-white/40 font-body text-sm mb-6 leading-relaxed">{t('adminWorkshops.deleteConfirmBody')}</p>
                <div className="flex gap-3">
                  <button onClick={() => setDeleteId(null)} disabled={deleting} className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/50 text-sm font-body hover:text-white/80 hover:border-white/20 transition-colors disabled:opacity-40">{t('adminWorkshops.cancel')}</button>
                  <button onClick={handleDelete} disabled={deleting} className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold transition-colors disabled:opacity-60">
                    {deleting ? t('adminWorkshops.deleting') : t('adminWorkshops.deletePermanently')}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
            className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] text-white text-sm font-body font-medium px-5 py-3 rounded-xl shadow-xl whitespace-nowrap ${toastType === 'error' ? 'bg-rose-600' : 'bg-emerald-600'}`}>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </AdminShell>
  );
}
