'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { AdminInput, AdminTextarea, AdminSelect, AdminField, AdminDivider } from '@/components/admin/AdminField';
import ImageUpload from '@/components/admin/ImageUpload';
import { supabase } from '@/lib/supabase';
import { useOrgFilter } from '@/hooks/useOrgFilter';
import { useLanguage } from '@/hooks/useLanguage';
import { CATEGORY_LABELS } from '@/lib/stories-data';
import type { Story, StorySection, StoryCategory, RevealPreset } from '@/lib/types';
import {
  Plus, Eye, EyeOff, Pencil, Trash2, X, GripVertical,
  ChevronDown, ChevronUp, Check, BookOpen,
} from 'lucide-react';

type SectionDraft = Omit<StorySection, 'id' | 'created_at' | 'story_id'> & {
  id: string;
  _localId: string;
};

function emptySection(order: number): SectionDraft {
  return {
    id: '',
    _localId: Math.random().toString(36).slice(2),
    section_type: 'text',
    order_index: order,
    content: '',
    metadata: {},
  };
}

function emptyStory(): Partial<Story> {
  return {
    title: '',
    slug: '',
    excerpt: '',
    cover_image: '',
    category: null,
    emotional_tag: '',
    read_time_minutes: null,
    reveal_preset: 'anonymous',
    published: false,
    format: 'written',
    yolocast_id: null,
    video_duration_seconds: null,
    video_intro: null,
    video_reflection: null,
  };
}

function slugify(s: string) {
  return s.toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

// Returns a slug that is unique within the 'written' format namespace.
// Checks the DB and appends -2, -3, … until a free slot is found.
async function uniqueWrittenSlug(base: string, excludeId?: string): Promise<string> {
  const table = supabase.from('stories') as any; // eslint-disable-line @typescript-eslint/no-explicit-any
  let candidate = base;
  let attempt = 1;
  while (true) {
    let q = table.select('id').eq('slug', candidate).eq('format', 'written');
    if (excludeId) q = q.neq('id', excludeId);
    const { data } = await q;
    if (!data || data.length === 0) return candidate;
    attempt++;
    candidate = `${base}-${attempt}`;
  }
}

export default function StoriesAdmin() {
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  const [editing, setEditing] = useState<Partial<Story> | null>(null);
  const [sections, setSections] = useState<SectionDraft[]>([]);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [toast, setToast] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { orgId, isGlobal, ownOrgId, loading: orgLoading } = useOrgFilter();
  const { t } = useLanguage();

  const load = useCallback(async () => {
    if (orgLoading) return;
    setLoading(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let q = (supabase.from('stories') as any)
      .select('*')
      .eq('format', 'written')   // TEXT STORIES ONLY — never show video stories here
      .order('created_at', { ascending: false });
    if (!isGlobal && orgId) q = q.eq('organization_id', orgId);
    const { data, error } = await q;
    console.log('[StoriesAdmin] fetch written stories:', { count: data?.length, error, orgId });
    setStories((data as Story[]) ?? []);
    setLoading(false);
  }, [orgLoading, isGlobal, orgId]);

  useEffect(() => { load(); }, [load]);

  const openNew = () => {
    setEditing(emptyStory());
    setSections([emptySection(0)]);
    setPanelOpen(true);
  };

  const openEdit = async (story: Story) => {
    setEditing(story);
    const { data } = await supabase
      .from('story_sections')
      .select('*')
      .eq('story_id', story.id)
      .order('order_index');
    const mapped: SectionDraft[] = (data ?? []).map((s: StorySection) => ({
      ...s,
      _localId: s.id,
    }));
    setSections(mapped.length ? mapped : [emptySection(0)]);
    setPanelOpen(true);
  };

  const closePanel = () => {
    setPanelOpen(false);
    setEditing(null);
    setSections([]);
  };

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast(msg);
    setToastType(type);
    setTimeout(() => setToast(''), 4000);
  };

  // Shared save logic. `forcePublish` = true when clicking "Publish story"
  const persistStory = async (forcePublish: boolean) => {
    if (!editing?.title?.trim()) {
      showToast(t('adminStories.titleRequired'), 'error');
      return;
    }

    // Safety guard: this page must NEVER touch video stories
    if (editing.id && editing.format === 'video') {
      showToast(t('adminStories.videoStoryError'), 'error');
      console.error('[StoriesAdmin] Blocked: attempted to save video story from text editor', editing.id);
      return;
    }

    forcePublish ? setPublishing(true) : setSaving(true);

    const isNew = !editing.id;
    const baseSlug = editing.slug?.trim() || slugify(editing.title.trim());
    // Ensure slug is unique within the 'written' namespace, auto-increment if needed
    const slug = await uniqueWrittenSlug(baseSlug, editing.id);
    const shouldPublish = forcePublish ? true : (editing.published ?? false);

    const payload = {
      title: editing.title.trim(),
      slug,
      excerpt: editing.excerpt?.trim() ?? '',
      cover_image: editing.cover_image ?? '',
      cover_focal_desktop: editing.cover_focal_desktop?.trim() || null,
      cover_focal_mobile: editing.cover_focal_mobile?.trim() || null,
      category: (editing.category as StoryCategory) || null,
      emotional_tag: editing.emotional_tag?.trim() ?? '',
      read_time_minutes: editing.read_time_minutes ?? null,
      reveal_preset: (editing.reveal_preset as RevealPreset) ?? 'anonymous',
      published: shouldPublish,
      format: 'written' as const,  // ALWAYS written — never overwrite video format
      yolocast_id: null,
      video_duration_seconds: null,
      video_intro: null,
      video_reflection: null,
      ...(isNew && !isGlobal ? { organization_id: ownOrgId } : {}),
    };

    let storyId = editing.id;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const storiesTable = supabase.from('stories') as any;
    if (isNew) {
      console.log('[StoriesAdmin] insert written story:', payload.title, { slug, published: shouldPublish });
      const { data, error } = await storiesTable.insert(payload).select().single();
      console.log('[StoriesAdmin] insert result:', { id: data?.id, error: error?.message });
      if (error || !data) {
        forcePublish ? setPublishing(false) : setSaving(false);
        showToast(
          error?.message?.includes('duplicate')
            ? t('adminStories.slugExists')
            : t('adminStories.saveFailed'),
          'error'
        );
        return;
      }
      storyId = data.id;
    } else {
      // Ownership guard: non-global users cannot mutate rows from other orgs
      if (!isGlobal) {
        const target = stories.find(s => s.id === storyId);
        if (target && (target as Story & { organization_id?: string }).organization_id && (target as Story & { organization_id?: string }).organization_id !== ownOrgId) {
          forcePublish ? setPublishing(false) : setSaving(false);
          showToast(t('adminStories.noAccessOtherOrg'), 'error');
          return;
        }
      }
      // Extra guard: only update if the DB row is actually a written story
      console.log('[StoriesAdmin] update written story id:', storyId, { slug, published: shouldPublish });
      const { data: updated, error } = await storiesTable
        .update(payload)
        .eq('id', storyId!)
        .eq('format', 'written')   // CRITICAL: never update a video row from this page
        .select()
        .single();
      console.log('[StoriesAdmin] update result:', { id: updated?.id, published: updated?.published, error: error?.message });
      if (error || !updated) {
        forcePublish ? setPublishing(false) : setSaving(false);
        showToast(
          error?.message?.includes('duplicate')
            ? t('adminStories.slugExists')
            : t('adminStories.saveFailed'),
          'error'
        );
        return;
      }
      await supabase.from('story_sections').delete().eq('story_id', storyId!);
    }

    const sectionsPayload = sections.map((s, i) => ({
      story_id: storyId!,
      section_type: s.section_type,
      order_index: i,
      content: s.content,
      metadata: s.metadata ?? {},
    }));
    if (sectionsPayload.length) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase.from('story_sections') as any).insert(sectionsPayload);
    }

    forcePublish ? setPublishing(false) : setSaving(false);

    if (forcePublish) {
      showToast(t('adminStories.publishSuccess'), 'success');
    } else {
      showToast(shouldPublish ? t('adminStories.changesSaved') : t('adminStories.draftSaved'), 'success');
    }

    closePanel();

    // Optimistic update: immediately reflect new state in list
    if (isNew) {
      load();
    } else {
      setStories(prev => prev.map(s =>
        s.id === storyId ? ({ ...s, ...payload, id: storyId! } as Story) : s
      ));
    }
  };

  const handleSaveDraft = () => persistStory(false);
  const handlePublish   = () => persistStory(true);

  const handleTogglePublish = async (story: Story) => {
    if (story.format === 'video') {
      showToast(t('adminStories.useVideoPagePublish'), 'error');
      return;
    }
    const newVal = !story.published;
    // Optimistic UI update
    setStories(prev => prev.map(s => s.id === story.id ? { ...s, published: newVal } : s));
    console.log('[StoriesAdmin] toggle publish:', story.id, story.title, '=>', newVal);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.from('stories') as any)
      .update({ published: newVal })
      .eq('id', story.id)
      .eq('format', 'written')
      .select()
      .single();
    console.log('[StoriesAdmin] toggle result:', { published: data?.published, error: error?.message });
    if (error || !data) {
      // Roll back on error
      setStories(prev => prev.map(s => s.id === story.id ? { ...s, published: story.published } : s));
      showToast(t('adminStories.updateFailed'), 'error');
    } else {
      // Use actual DB value, not optimistic
      setStories(prev => prev.map(s => s.id === story.id ? { ...s, published: data.published } : s));
      showToast(data.published ? t('adminStories.publishedToast') : t('adminStories.unpublishedToast'));
    }
  };

  const handleDelete = async () => {
    if (!deleteId || deleting) return;

    // Find the story so we can guard the type and restore on failure
    const target = stories.find(s => s.id === deleteId);
    if (!target) { setDeleteId(null); return; }

    // Guard: this page must only delete written stories
    if (target.format === 'video') {
      showToast(t('adminStories.useVideoPageDelete'), 'error');
      console.error('[StoriesAdmin] Blocked: attempted to delete video story from text admin', deleteId);
      setDeleteId(null);
      return;
    }

    // Ownership guard: non-global users cannot delete rows from other orgs
    if (!isGlobal && (target as Story & { organization_id?: string }).organization_id && (target as Story & { organization_id?: string }).organization_id !== ownOrgId) {
      showToast(t('adminStories.noAccessOtherOrg'), 'error');
      setDeleteId(null);
      return;
    }

    setDeleting(true);
    console.log('[StoriesAdmin] delete written story:', deleteId, target.title);

    // Delete sections first (FK cascade would also handle this, but be explicit)
    const { error: sectionsError } = await supabase
      .from('story_sections')
      .delete()
      .eq('story_id', deleteId);

    if (sectionsError) {
      console.error('[StoriesAdmin] delete sections error:', sectionsError);
      // Non-fatal — continue to delete the story itself
    } else {
      console.log('[StoriesAdmin] sections deleted OK');
    }

    // Delete the story row — scoped to written format so it can never touch video rows
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: storyError, count } = await (supabase.from('stories') as any)
      .delete()
      .eq('id', deleteId)
      .eq('format', 'written')  // CRITICAL: never delete a video row from this page
      .select('id', { count: 'exact', head: true });

    console.log('[StoriesAdmin] delete story result:', { count, error: storyError?.message });

    setDeleting(false);

    if (storyError) {
      showToast(`${t('adminStories.deleteFailed')}: ${storyError.message}`, 'error');
      // Do NOT touch UI state — story is still in DB
      return;
    }

    // Only remove from UI state after confirmed DB deletion
    setStories(prev => prev.filter(s => s.id !== deleteId));
    setDeleteId(null);
    showToast(t('adminStories.deleteSuccess'));
    // Refetch to ensure UI matches DB exactly
    load();
  };

  const updateSection = (localId: string, patch: Partial<SectionDraft>) => {
    setSections(prev => prev.map(s => s._localId === localId ? { ...s, ...patch } : s));
  };

  const moveSection = (localId: string, dir: -1 | 1) => {
    setSections(prev => {
      const idx = prev.findIndex(s => s._localId === localId);
      if (idx + dir < 0 || idx + dir >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[idx + dir]] = [next[idx + dir], next[idx]];
      return next;
    });
  };

  const revealOptions = [
    { value: 'anonymous',      label: t('adminStories.revealAnonymous') },
    { value: 'partial_reveal', label: t('adminStories.revealPartial') },
    { value: 'open_reveal',    label: t('adminStories.revealOpen') },
    { value: 'full_reveal',    label: t('adminStories.revealFull') },
  ];

  const categoryOptions = [
    { value: '', label: t('adminStories.chooseCategory') },
    ...Object.entries(CATEGORY_LABELS).map(([v, l]) => ({ value: v, label: l })),
  ];

  const sectionTypeOptions = [
    { value: 'text',         label: t('adminStories.sectionText') },
    { value: 'quote',        label: t('adminStories.sectionQuote') },
    { value: 'image',        label: t('adminStories.sectionImage') },
    { value: 'before_after', label: t('adminStories.sectionBeforeAfter') },
    { value: 'reflection',   label: t('adminStories.sectionReflection') },
  ];

  return (
    <AdminShell>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-5xl">
        <AdminPageHeader
          title={t('adminStories.title')}
          description={t('adminStories.description')}
          action={
            <button
              onClick={openNew}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-ocean-700 to-ocean-600 hover:from-ocean-600 hover:to-ocean-500 text-white text-sm font-semibold transition-all"
            >
              <Plus className="w-4 h-4" />
              {t('adminStories.createNew')}
            </button>
          }
        />

        {/* Story list */}
        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-20 rounded-2xl bg-white/[0.03] animate-pulse border border-white/6" />
            ))}
          </div>
        ) : stories.length === 0 ? (
          <AdminCard>
            <div className="flex flex-col items-center py-12 text-center">
              <BookOpen className="w-10 h-10 text-white/12 mb-4" />
              <p className="text-white/30 font-body text-sm">{t('adminStories.noStories')}</p>
            </div>
          </AdminCard>
        ) : (
          <div className="space-y-2">
            {stories.map((story, i) => (
              <motion.div
                key={story.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="flex items-center gap-3 p-4 rounded-2xl border border-white/7 bg-white/[0.025] hover:bg-white/[0.04] transition-colors group"
              >
                {/* Cover thumbnail */}
                {story.cover_image ? (
                  <div
                    className="w-12 h-12 rounded-xl flex-shrink-0 bg-cover bg-center opacity-60"
                    style={{ backgroundImage: `url(${story.cover_image})` }}
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl flex-shrink-0 bg-white/5 border border-white/8 flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-white/20" />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <p className="font-heading font-semibold text-white text-sm truncate">{story.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded font-body ${story.published ? 'bg-emerald-500/12 text-emerald-400' : 'bg-white/6 text-white/30'}`}>
                      {story.published ? t('adminStories.publishedBadge') : t('adminStories.draftBadge')}
                    </span>
                    {story.category && (
                      <span className="text-[10px] text-white/25 font-body">{CATEGORY_LABELS[story.category]}</span>
                    )}
                    {story.reveal_preset && (
                      <span className="text-[10px] text-white/20 font-body">{story.reveal_preset}</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleTogglePublish(story)}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${story.published ? 'text-emerald-400/70 hover:text-rose-400 hover:bg-rose-500/8' : 'text-white/40 hover:text-emerald-400 hover:bg-emerald-500/8'}`}
                    title={story.published ? t('adminStories.unpublishTitle') : t('adminStories.publishTitle')}
                  >
                    {story.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={() => openEdit(story)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-ocean-400 hover:bg-ocean-500/8 transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleteId(story.id)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white/30 hover:text-rose-400 hover:bg-rose-500/8 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* ── Editor slide-over panel ── */}
      <AnimatePresence>
        {panelOpen && editing && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={closePanel}
            />
            <motion.div
              className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-2xl bg-[#07090f] border-l border-white/8 flex flex-col"
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Panel header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/7 flex-shrink-0">
                <h2 className="font-heading font-bold text-white text-lg">
                  {editing.id ? t('adminStories.editTitle') : t('adminStories.newTitle')}
                </h2>
                <div className="flex items-center gap-3">
                  {/* Published toggle — only affects the "Save draft" path */}
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <span className="text-xs text-white/40 font-body">{t('adminStories.publishedLabel')}</span>
                    <button
                      type="button"
                      onClick={() => setEditing(e => e ? { ...e, published: !e.published } : e)}
                      className={`relative w-9 h-5 rounded-full transition-colors duration-200 ${editing.published ? 'bg-emerald-500' : 'bg-white/12'}`}
                      aria-label={t('adminStories.togglePublish')}
                    >
                      <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${editing.published ? 'translate-x-4' : 'translate-x-0.5'}`} />
                    </button>
                  </label>
                  <button onClick={closePanel} className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white border border-white/8">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Scrollable body */}
              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">

                {/* Basic info */}
                <div className="space-y-4">
                  <AdminDivider label={t('adminStories.basicInfo')} />

                  <AdminInput
                    label={t('adminStories.titleLabel')}
                    required
                    value={editing.title ?? ''}
                    onChange={e => setEditing(prev => ({
                      ...prev!,
                      title: e.target.value,
                      slug: prev?.slug || slugify(e.target.value),
                    }))}
                    placeholder={t('adminStories.titlePlaceholder')}
                  />

                  <AdminInput
                    label={t('adminStories.slugLabel')}
                    value={editing.slug ?? ''}
                    onChange={e => setEditing(prev => ({ ...prev!, slug: slugify(e.target.value) }))}
                    placeholder={t('adminStories.slugPlaceholder')}
                  />

                  <AdminTextarea
                    label={t('adminStories.excerptLabel')}
                    rows={3}
                    value={editing.excerpt ?? ''}
                    onChange={e => setEditing(prev => ({ ...prev!, excerpt: e.target.value }))}
                    placeholder={t('adminStories.excerptPlaceholder')}
                  />
                </div>

                {/* Categorisation */}
                <div className="space-y-4">
                  <AdminDivider label={t('adminStories.categorisation')} />

                  <div className="grid grid-cols-2 gap-4">
                    <AdminSelect
                      label={t('adminStories.categoryLabel')}
                      value={editing.category ?? ''}
                      onChange={e => setEditing(prev => ({ ...prev!, category: e.target.value as StoryCategory || null }))}
                      options={categoryOptions}
                    />
                    <AdminSelect
                      label={t('adminStories.revealTypeLabel')}
                      value={editing.reveal_preset ?? 'anonymous'}
                      onChange={e => setEditing(prev => ({ ...prev!, reveal_preset: e.target.value as RevealPreset }))}
                      options={revealOptions}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <AdminInput
                      label={t('adminStories.emotionalTagLabel')}
                      value={editing.emotional_tag ?? ''}
                      onChange={e => setEditing(prev => ({ ...prev!, emotional_tag: e.target.value }))}
                      placeholder={t('adminStories.emotionalTagPlaceholder')}
                    />
                    <AdminInput
                      label={t('adminStories.readTimeLabel')}
                      type="number"
                      value={editing.read_time_minutes ?? ''}
                      onChange={e => setEditing(prev => ({ ...prev!, read_time_minutes: parseInt(e.target.value) || null }))}
                      placeholder={t('adminStories.readTimePlaceholder')}
                    />
                  </div>
                </div>

                {/* Media */}
                <div className="space-y-4">
                  <AdminDivider label={t('adminStories.imageSection')} />
                  <ImageUpload
                    label={t('adminStories.coverImageLabel')}
                    hint={t('adminStories.coverImageHint')}
                    value={editing.cover_image ?? ''}
                    onChange={url => setEditing(prev => ({ ...prev!, cover_image: url }))}
                    folder="stories"
                    aspectRatio="cover"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <AdminInput
                      label={t('adminStories.focalDesktopLabel')}
                      placeholder={t('adminStories.focalDesktopPlaceholder')}
                      value={editing.cover_focal_desktop ?? ''}
                      onChange={e => setEditing(prev => ({ ...prev!, cover_focal_desktop: e.target.value || null }))}
                      hint={t('adminStories.focalDesktopHint')}
                    />
                    <AdminInput
                      label={t('adminStories.focalMobileLabel')}
                      placeholder={t('adminStories.focalMobilePlaceholder')}
                      value={editing.cover_focal_mobile ?? ''}
                      onChange={e => setEditing(prev => ({ ...prev!, cover_focal_mobile: e.target.value || null }))}
                      hint={t('adminStories.focalMobileHint')}
                    />
                  </div>
                </div>

                {/* Story sections */}
                <div className="space-y-3">
                  <AdminDivider label={t('adminStories.storySections')} />

                  {sections.map((section, i) => (
                    <div key={section._localId} className="rounded-xl border border-white/7 bg-white/[0.02] p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <GripVertical className="w-4 h-4 text-white/20" />
                          <select
                            value={section.section_type}
                            onChange={e => updateSection(section._localId, { section_type: e.target.value as StorySection['section_type'] })}
                            className="bg-white/6 border border-white/10 rounded-lg px-2 py-1 text-white/70 text-xs font-body outline-none"
                          >
                            {sectionTypeOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                          </select>
                        </div>
                        <div className="flex items-center gap-1">
                          <button onClick={() => moveSection(section._localId, -1)} disabled={i === 0} className="w-6 h-6 flex items-center justify-center text-white/25 hover:text-white/60 disabled:opacity-20">
                            <ChevronUp className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => moveSection(section._localId, 1)} disabled={i === sections.length - 1} className="w-6 h-6 flex items-center justify-center text-white/25 hover:text-white/60 disabled:opacity-20">
                            <ChevronDown className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => setSections(prev => prev.filter(s => s._localId !== section._localId))} className="w-6 h-6 flex items-center justify-center text-white/20 hover:text-rose-400">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {section.section_type === 'before_after' ? (
                        <div className="grid grid-cols-2 gap-3">
                          <textarea
                            rows={3}
                            value={section.metadata?.before_text ?? ''}
                            onChange={e => updateSection(section._localId, { metadata: { ...section.metadata, before_text: e.target.value } })}
                            placeholder={t('adminStories.beforePlaceholder')}
                            className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2 text-white text-xs font-body placeholder:text-white/20 outline-none focus:border-ember-500/40 resize-none"
                          />
                          <textarea
                            rows={3}
                            value={section.metadata?.after_text ?? ''}
                            onChange={e => updateSection(section._localId, { metadata: { ...section.metadata, after_text: e.target.value } })}
                            placeholder={t('adminStories.afterPlaceholder')}
                            className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2 text-white text-xs font-body placeholder:text-white/20 outline-none focus:border-ember-500/40 resize-none"
                          />
                        </div>
                      ) : section.section_type === 'image' ? (
                        <div className="space-y-2">
                          <ImageUpload
                            label=""
                            value={section.metadata?.image_url ?? ''}
                            onChange={url => updateSection(section._localId, { metadata: { ...section.metadata, image_url: url } })}
                            folder="sections"
                            aspectRatio="video"
                          />
                          <input
                            value={section.metadata?.attribution ?? ''}
                            onChange={e => updateSection(section._localId, { metadata: { ...section.metadata, attribution: e.target.value } })}
                            placeholder={t('adminStories.captionPlaceholder')}
                            className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2 text-white text-xs font-body placeholder:text-white/20 outline-none focus:border-ember-500/40"
                          />
                        </div>
                      ) : (
                        <textarea
                          rows={section.section_type === 'quote' ? 2 : 4}
                          value={section.content}
                          onChange={e => updateSection(section._localId, { content: e.target.value })}
                          placeholder={
                            section.section_type === 'quote' ? t('adminStories.quotePlaceholder')
                            : section.section_type === 'reflection' ? t('adminStories.reflectionPlaceholder')
                            : t('adminStories.paragraphPlaceholder')
                          }
                          className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2 text-white text-xs font-body placeholder:text-white/20 outline-none focus:border-ember-500/40 resize-none"
                        />
                      )}
                    </div>
                  ))}

                  <button
                    onClick={() => setSections(prev => [...prev, emptySection(prev.length)])}
                    className="flex items-center gap-2 text-xs text-white/35 hover:text-white/70 font-body transition-colors py-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {t('adminStories.addSection')}
                  </button>
                </div>
              </div>

              {/* Panel footer — two distinct actions */}
              <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-white/7 flex-shrink-0">
                <button
                  onClick={closePanel}
                  className="px-4 py-2.5 rounded-xl text-sm text-white/40 hover:text-white/70 font-body transition-colors"
                >
                  {t('adminStories.cancel')}
                </button>

                <div className="flex items-center gap-2">
                  {/* Save as draft (respects toggle state) */}
                  <button
                    onClick={handleSaveDraft}
                    disabled={saving || publishing || !editing.title}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/12 text-white/55 hover:text-white/80 hover:border-white/20 text-sm font-medium transition-all disabled:opacity-40"
                  >
                    {saving ? (
                      <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : null}
                    {editing.id ? t('adminStories.save') : t('adminStories.saveDraft')}
                  </button>

                  {/* Publish button — always sets published=true */}
                  <button
                    onClick={handlePublish}
                    disabled={saving || publishing || !editing.title}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-700 to-emerald-600 hover:from-emerald-600 hover:to-emerald-500 text-white text-sm font-semibold transition-all disabled:opacity-50 shadow-lg shadow-emerald-900/30"
                  >
                    {publishing ? (
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                    {publishing ? t('adminStories.publishing') : t('adminStories.publishStory')}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Delete confirm modal */}
      <AnimatePresence>
        {deleteId && (
          <>
            <motion.div
              className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => !deleting && setDeleteId(null)}
            />
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center px-4 pointer-events-none"
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="pointer-events-auto bg-[#0a0c12] border border-white/10 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-4">
                  <Trash2 className="w-4 h-4 text-rose-400" />
                </div>
                <h3 className="font-heading font-bold text-white text-lg mb-2">{t('adminStories.deleteConfirmTitle')}</h3>
                <p className="text-white/40 font-body text-sm mb-6 leading-relaxed">
                  {t('adminStories.deleteConfirmBody')}
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setDeleteId(null)}
                    disabled={deleting}
                    className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/50 text-sm font-body hover:text-white/80 hover:border-white/20 transition-colors disabled:opacity-40"
                  >
                    {t('adminStories.cancel')}
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={deleting}
                    className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold transition-colors disabled:opacity-60 disabled:cursor-wait"
                  >
                    {deleting ? t('adminStories.deleting') : t('adminStories.deletePermanently')}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
            className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] text-white text-sm font-body font-medium px-5 py-3 rounded-xl shadow-xl whitespace-nowrap ${toastType === 'error' ? 'bg-rose-600' : 'bg-emerald-600'}`}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </AdminShell>
  );
}
