'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { AdminInput, AdminTextarea, AdminSelect, AdminDivider } from '@/components/admin/AdminField';
import { supabase } from '@/lib/supabase';
import { useOrgFilter } from '@/hooks/useOrgFilter';
import { useLanguage } from '@/hooks/useLanguage';
import { CATEGORY_LABELS } from '@/lib/stories-data';
import type { Story, StoryCategory, RevealPreset } from '@/lib/types';
import {
  Plus, Eye, EyeOff, Pencil, Trash2, X, Check,
  Video, Play, Upload, Library, Film, CloudUpload,
} from 'lucide-react';

interface MediaItem {
  id: string;
  type: 'image' | 'video';
  title: string;
  file_url: string;
  thumbnail_url: string;
  size_bytes: number;
  created_at: string;
}

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').replace(/-+/g, '-');
}

async function uniqueVideoSlug(base: string, excludeId?: string): Promise<string> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const table = supabase.from('stories') as any;
  let candidate = base;
  let attempt = 1;
  while (true) {
    let q = table.select('id').eq('slug', candidate).eq('format', 'video');
    if (excludeId) q = q.neq('id', excludeId);
    const { data } = await q;
    if (!data || data.length === 0) return candidate;
    attempt++;
    candidate = `${base}-${attempt}`;
  }
}

function formatBytes(b: number): string {
  if (!b) return '';
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(0)} KB`;
  return `${(b / (1024 * 1024)).toFixed(1)} MB`;
}

function emptyVideo(): Partial<Story & { video_url: string }> {
  return {
    title: '', slug: '', excerpt: '', cover_image: '',
    category: null, emotional_tag: '', published: false,
    format: 'video', video_url: '', video_duration_seconds: null,
    video_intro: '', video_reflection: '',
  };
}

// ── Media Picker ─────────────────────────────────────────────────────────────

function MediaPicker({ onSelect, onClose }: { onSelect: (item: MediaItem) => void; onClose: () => void }) {
  const { t } = useLanguage();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'video' | 'image'>('all');

  useEffect(() => {
    (async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data } = await (supabase.from('media_library') as any)
        .select('id,type,title,file_url,thumbnail_url,size_bytes,created_at')
        .order('created_at', { ascending: false });
      setItems((data as MediaItem[]) ?? []);
      setLoading(false);
    })();
  }, []);

  const filtered = items.filter(item => {
    if (filter !== 'all' && item.type !== filter) return false;
    if (search) return item.title.toLowerCase().includes(search.toLowerCase());
    return true;
  });

  return (
    <>
      <motion.div className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div
        className="fixed inset-4 sm:inset-8 z-[60] bg-[#08090f] border border-white/10 rounded-2xl flex flex-col overflow-hidden shadow-2xl"
        initial={{ opacity: 0, scale: 0.96, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/7 flex-shrink-0">
          <h3 className="font-heading font-bold text-white text-base">{t('adminVideos.mediaLibrary')}</h3>
          <div className="flex items-center gap-2">
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('adminVideos.search')} className="px-3 py-1.5 bg-white/[0.05] border border-white/10 rounded-lg text-white text-xs font-body placeholder:text-white/25 outline-none focus:border-ember-500/40 w-36" />
            {(['all', 'video', 'image'] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)} className={`px-2.5 py-1.5 rounded-lg text-xs font-body transition-all ${filter === f ? 'bg-ember-500/15 text-ember-300 border border-ember-500/25' : 'bg-white/[0.04] text-white/35 border border-white/8 hover:text-white/55'}`}>
                {f === 'all' ? t('adminVideos.filterAll') : f === 'video' ? t('adminVideos.filterVideo') : t('adminVideos.filterImage')}
              </button>
            ))}
            <button onClick={onClose} className="w-7 h-7 rounded-lg border border-white/10 flex items-center justify-center text-white/40 hover:text-white transition-colors ml-1"><X className="w-3.5 h-3.5" /></button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-2.5">
              {[...Array(10)].map((_, i) => <div key={i} className="aspect-square rounded-xl bg-white/[0.03] animate-pulse border border-white/6" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center">
              <Film className="w-8 h-8 text-white/15 mb-3" />
              <p className="text-white/25 font-body text-sm">{search ? t('adminVideos.noResults') : t('adminVideos.noMedia')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-2.5">
              {filtered.map(item => (
                <button
                  key={item.id}
                  onClick={() => onSelect(item)}
                  className="group relative aspect-square rounded-xl overflow-hidden border border-white/7 hover:border-ember-500/40 transition-all duration-200 bg-white/[0.025]"
                >
                  {item.thumbnail_url ? (
                    <img src={item.thumbnail_url} alt={item.title} className="w-full h-full object-cover opacity-60 group-hover:opacity-85 transition-opacity" loading="lazy" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center"><Film className="w-6 h-6 text-white/20" /></div>
                  )}
                  {item.type === 'video' && (
                    <div className="absolute bottom-1.5 right-1.5">
                      <span className="flex items-center gap-0.5 text-[8px] font-semibold px-1 py-0.5 rounded bg-ember-600/80 text-white font-body">
                        <Play className="w-1.5 h-1.5 fill-white" strokeWidth={0} />MP4
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                    <p className="text-white/80 text-[9px] font-body line-clamp-2 leading-tight text-left">{item.title}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function VideosAdmin() {
  const { t } = useLanguage();
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  const [editing, setEditing] = useState<Partial<Story & { video_url: string }> | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<'video' | 'thumbnail'>('video');
  const [uploading, setUploading] = useState(false);
  const videoFileRef = useRef<HTMLInputElement>(null);
  const thumbFileRef = useRef<HTMLInputElement>(null);

  const { orgId, isGlobal, ownOrgId, loading: orgLoading } = useOrgFilter();

  const load = useCallback(async () => {
    if (orgLoading) return;
    setLoading(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let q = (supabase.from('stories') as any)
      .select('*')
      .eq('format', 'video')
      .order('created_at', { ascending: false });
    if (!isGlobal && orgId) q = q.eq('organization_id', orgId);
    const { data, error } = await q;
    console.log('[VideosAdmin] fetch:', { count: data?.length, error, orgId });
    setStories((data as Story[]) ?? []);
    setLoading(false);
  }, [orgLoading, isGlobal, orgId]);

  useEffect(() => { load(); }, [load]);

  const set = (patch: Partial<Story & { video_url: string }>) => setEditing(e => e ? { ...e, ...patch } : e);

  const openNew = () => { setEditing(emptyVideo()); setPanelOpen(true); };
  const openEdit = (story: Story & { video_url?: string }) => { setEditing({ ...story }); setPanelOpen(true); };
  const closePanel = () => { setPanelOpen(false); setEditing(null); };

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast(msg); setToastType(type); setTimeout(() => setToast(''), 4000);
  };

  const openPicker = (target: 'video' | 'thumbnail') => { setPickerTarget(target); setShowPicker(true); };

  const handlePickerSelect = (item: MediaItem) => {
    setShowPicker(false);
    if (pickerTarget === 'video') {
      set({ video_url: item.file_url });
    } else {
      set({ cover_image: item.file_url });
    }
  };

  const handleDirectVideoUpload = async (file: File) => {
    if (!file.type.startsWith('video/')) { showToast(t('adminVideos.selectVideoFile'), 'error'); return; }
    setUploading(true);
    const ext = file.name.split('.').pop()?.toLowerCase() ?? 'mp4';
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { data: uploadData, error } = await supabase.storage.from('videos').upload(filename, file, { cacheControl: '3600', upsert: false });
    if (error || !uploadData) { setUploading(false); console.error('[VideosAdmin] upload failed:', error); showToast(t('adminVideos.uploadFailed'), 'error'); return; }

    const { data: urlData } = supabase.storage.from('videos').getPublicUrl(uploadData.path);
    const fileUrl = urlData.publicUrl;
    set({ video_url: fileUrl });

    // Also save to media_library
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('media_library') as any).insert({
      type: 'video', title: file.name.replace(/\.[^.]+$/, ''),
      file_url: fileUrl, thumbnail_url: '', size_bytes: file.size,
      url: fileUrl, filename: file.name,
    });

    setUploading(false);
    showToast(t('adminVideos.videoUploaded'));
  };

  const handleDirectThumbUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) { showToast(t('adminVideos.selectImage'), 'error'); return; }
    setUploading(true);
    const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
    const filename = `thumb-${Date.now()}.${ext}`;
    const { data: uploadData, error } = await supabase.storage.from('images').upload(filename, file, { cacheControl: '3600', upsert: false });
    if (error || !uploadData) { setUploading(false); console.error('[VideosAdmin] upload failed:', error); showToast(t('adminVideos.uploadFailed'), 'error'); return; }
    const { data: urlData } = supabase.storage.from('images').getPublicUrl(uploadData.path);
    set({ cover_image: urlData.publicUrl });
    setUploading(false);
    showToast(t('adminVideos.thumbUploaded'));
  };

  const handleSave = async () => {
    if (!editing?.title?.trim()) { showToast(t('adminVideos.titleRequired'), 'error'); return; }
    if (!editing.video_url?.trim()) { showToast(t('adminVideos.videoRequired'), 'error'); return; }
    if (editing.format === 'written') { showToast(t('adminVideos.writtenStoryError'), 'error'); return; }

    setSaving(true);
    const baseSlug = editing.slug?.trim() || slugify(editing.title.trim());
    const slug = await uniqueVideoSlug(baseSlug, editing.id);

    const payload = {
      title: editing.title.trim(),
      slug,
      excerpt: editing.excerpt?.trim() ?? '',
      cover_image: editing.cover_image ?? '',
      category: (editing.category as StoryCategory) || null,
      emotional_tag: editing.emotional_tag?.trim() ?? '',
      read_time_minutes: null,
      reveal_preset: 'anonymous' as RevealPreset,
      published: editing.published ?? false,
      format: 'video' as const,
      yolocast_id: null,
      video_url: editing.video_url?.trim() ?? '',
      video_duration_seconds: editing.video_duration_seconds ?? null,
      video_intro: editing.video_intro?.trim() ?? '',
      video_reflection: editing.video_reflection?.trim() ?? '',
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const table = supabase.from('stories') as any;
    if (!editing.id) {
      // Auto-assign organization_id for non-global users
      if (!isGlobal) {
        (payload as Record<string, unknown>).organization_id = ownOrgId;
      }
      console.log('[VideosAdmin] insert:', payload.title, { org: isGlobal ? 'global' : ownOrgId });
      const { data, error } = await table.insert(payload).select().single();
      console.log('[VideosAdmin] insert result:', { id: data?.id, error: error?.message });
      if (error || !data) { setSaving(false); showToast(error?.message?.includes('duplicate') ? t('adminVideos.slugExists') : t('adminVideos.saveFailed'), 'error'); return; }
    } else {
      // Ownership guard: non-global users cannot update rows from other orgs
      if (!isGlobal) {
        const target = stories.find(s => s.id === editing.id);
        if (target && (target as Story & { organization_id?: string }).organization_id && (target as Story & { organization_id?: string }).organization_id !== ownOrgId) {
          setSaving(false);
          showToast(t('adminVideos.noAccessOtherOrg'), 'error');
          return;
        }
      }
      console.log('[VideosAdmin] update:', editing.id);
      const { data, error } = await table.update(payload).eq('id', editing.id).eq('format', 'video').select().single();
      console.log('[VideosAdmin] update result:', { id: data?.id, error: error?.message });
      if (error || !data) { setSaving(false); showToast(error?.message?.includes('duplicate') ? t('adminVideos.slugExists') : t('adminVideos.saveFailed'), 'error'); return; }
    }

    setSaving(false);
    showToast(!editing.id ? t('adminVideos.createSuccess') : t('adminVideos.savedToast'));
    closePanel(); load();
  };

  const handleTogglePublish = async (story: Story) => {
    // Ownership guard: non-global users cannot toggle rows from other orgs
    if (!isGlobal) {
      const target = story as Story & { organization_id?: string };
      if (target.organization_id && target.organization_id !== ownOrgId) {
        showToast(t('adminVideos.noAccessOtherOrg'), 'error');
        return;
      }
    }
    const newVal = !story.published;
    setStories(prev => prev.map(s => s.id === story.id ? { ...s, published: newVal } : s));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.from('stories') as any)
      .update({ published: newVal }).eq('id', story.id).eq('format', 'video').select().single();
    if (error || !data) {
      setStories(prev => prev.map(s => s.id === story.id ? { ...s, published: story.published } : s));
      showToast(t('adminVideos.updateFailed'), 'error');
    } else {
      setStories(prev => prev.map(s => s.id === story.id ? { ...s, published: data.published } : s));
      showToast(data.published ? t('adminVideos.publishedToast') : t('adminVideos.unpublishedToast'));
    }
  };

  const handleDelete = async () => {
    if (!deleteId || deleting) return;
    const target = stories.find(s => s.id === deleteId);
    if (!target || target.format === 'written') { setDeleteId(null); return; }
    // Ownership guard: non-global users cannot delete rows from other orgs
    if (!isGlobal) {
      const targetOrg = (target as Story & { organization_id?: string }).organization_id;
      if (targetOrg && targetOrg !== ownOrgId) {
        showToast(t('adminVideos.noAccessOtherOrg'), 'error');
        setDeleteId(null);
        return;
      }
    }
    setDeleting(true);
    await supabase.from('story_sections').delete().eq('story_id', deleteId);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('stories') as any).delete().eq('id', deleteId).eq('format', 'video');
    setDeleting(false);
    if (error) { console.error('[VideosAdmin] delete failed:', error); showToast(t('adminVideos.deleteFailed'), 'error'); return; }
    setStories(prev => prev.filter(s => s.id !== deleteId));
    setDeleteId(null);
    showToast(t('adminVideos.deleteSuccess'));
    load();
  };

  const categoryOptions = [
    { value: '', label: t('adminVideos.chooseCategory') },
    ...Object.entries(CATEGORY_LABELS).map(([v, l]) => ({ value: v, label: l })),
  ];

  return (
    <AdminShell>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-5xl">
        <AdminPageHeader
          title={t('adminVideos.title')}
          description={t('adminVideos.description')}
          action={
            <button onClick={openNew} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-ember-700 to-ember-600 hover:from-ember-600 hover:to-ember-500 text-white text-sm font-semibold transition-all">
              <Plus className="w-4 h-4" />{t('adminVideos.createNew')}
            </button>
          }
        />

        {loading ? (
          <div className="space-y-3">{[...Array(2)].map((_, i) => <div key={i} className="h-20 rounded-2xl bg-white/[0.03] animate-pulse border border-white/6" />)}</div>
        ) : stories.length === 0 ? (
          <AdminCard>
            <div className="flex flex-col items-center py-12 text-center">
              <Video className="w-10 h-10 text-white/12 mb-4" />
              <p className="text-white/30 font-body text-sm">{t('adminVideos.noVideos')}</p>
            </div>
          </AdminCard>
        ) : (
          <div className="space-y-2">
            {stories.map((story, i) => {
              const videoUrl = (story as Story & { video_url?: string }).video_url;
              return (
                <motion.div key={story.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-3 p-4 rounded-2xl border border-ember-500/12 bg-white/[0.025] hover:bg-white/[0.04] transition-colors group"
                >
                  {story.cover_image ? (
                    <div className="relative w-14 h-10 rounded-xl flex-shrink-0 overflow-hidden">
                      <img src={story.cover_image} alt="" className="w-full h-full object-cover opacity-50" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Play className="w-3 h-3 text-ember-400 fill-ember-400" strokeWidth={0} />
                      </div>
                    </div>
                  ) : (
                    <div className="w-14 h-10 rounded-xl flex-shrink-0 bg-ember-500/8 border border-ember-500/15 flex items-center justify-center">
                      <Play className="w-3.5 h-3.5 text-ember-400/60 fill-ember-400/60" strokeWidth={0} />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-heading font-semibold text-white text-sm truncate">{story.title}</p>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded font-body ${story.published ? 'bg-emerald-500/12 text-emerald-400' : 'bg-white/6 text-white/30'}`}>
                        {story.published ? t('adminVideos.liveBadge') : t('adminVideos.draftBadge')}
                      </span>
                      {videoUrl ? (
                        <span className="flex items-center gap-1 text-[10px] text-emerald-400/60 font-body"><Film className="w-2.5 h-2.5" />{t('adminVideos.videoLinked')}</span>
                      ) : (
                        <span className="text-[10px] text-amber-400/60 font-body">{t('adminVideos.noVideo')}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleTogglePublish(story)} className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white/80 hover:bg-white/6 transition-colors">
                      {story.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                    <button onClick={() => openEdit(story as Story & { video_url?: string })} className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-ember-400 hover:bg-ember-500/8 transition-colors">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => setDeleteId(story.id)} className="w-8 h-8 rounded-lg flex items-center justify-center text-white/30 hover:text-rose-400 hover:bg-rose-500/8 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Editor panel */}
      <AnimatePresence>
        {panelOpen && editing && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closePanel} />
            <motion.div
              className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-xl bg-[#07090f] border-l border-white/8 flex flex-col"
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/7 flex-shrink-0">
                <h2 className="font-heading font-bold text-white text-lg">{editing.id ? t('adminVideos.editTitle') : t('adminVideos.newTitle')}</h2>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <span className="text-xs text-white/40 font-body">{t('adminVideos.publishedLabel')}</span>
                    <button onClick={() => set({ published: !editing.published })} className={`relative w-9 h-5 rounded-full transition-colors duration-200 ${editing.published ? 'bg-emerald-500' : 'bg-white/12'}`}>
                      <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${editing.published ? 'translate-x-4' : 'translate-x-0.5'}`} />
                    </button>
                  </label>
                  <button onClick={closePanel} className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white border border-white/8"><X className="w-4 h-4" /></button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
                {/* Video file */}
                <div className="space-y-3">
                  <AdminDivider label={t('adminVideos.videoFileSection')} />

                  {editing.video_url ? (
                    <div className="rounded-xl overflow-hidden border border-emerald-500/20 bg-emerald-500/5">
                      <video src={editing.video_url} preload="metadata" className="w-full aspect-video object-contain bg-black" controls={false} />
                      <div className="flex items-center justify-between px-3 py-2.5">
                        <div className="flex items-center gap-2">
                          <Film className="w-3.5 h-3.5 text-emerald-400" />
                          <p className="text-emerald-400/80 font-body text-xs truncate max-w-[180px]">{editing.video_url.split('/').pop()}</p>
                        </div>
                        <button onClick={() => set({ video_url: '' })} className="text-white/30 hover:text-rose-400 transition-colors"><X className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-white/12 p-4 space-y-2.5">
                      <p className="text-white/30 font-body text-xs text-center mb-1">{t('adminVideos.noVideoSelected')}</p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => openPicker('video')}
                          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white/50 text-xs font-body hover:text-white hover:bg-white/[0.07] transition-all"
                        >
                          <Library className="w-3.5 h-3.5" />{t('adminVideos.fromLibrary')}
                        </button>
                        <button
                          onClick={() => videoFileRef.current?.click()}
                          disabled={uploading}
                          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-ember-600/15 border border-ember-500/25 text-ember-400 text-xs font-body hover:bg-ember-600/25 transition-all disabled:opacity-50"
                        >
                          {uploading ? <span className="w-3.5 h-3.5 border-2 border-ember-400/30 border-t-ember-400 rounded-full animate-spin" /> : <CloudUpload className="w-3.5 h-3.5" />}
                          {t('adminVideos.directUpload')}
                        </button>
                      </div>
                    </div>
                  )}

                  {editing.video_url && (
                    <div className="flex gap-2">
                      <button onClick={() => openPicker('video')} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/8 text-white/40 text-xs font-body hover:text-white hover:bg-white/[0.07] transition-all">
                        <Library className="w-3 h-3" />{t('adminVideos.chooseOtherVideo')}
                      </button>
                    </div>
                  )}

                  <AdminInput label={t('adminVideos.durationLabel')} hint={t('adminVideos.durationHint')} type="number"
                    value={editing.video_duration_seconds ?? ''} onChange={e => set({ video_duration_seconds: parseInt(e.target.value) || null })} placeholder={t('adminVideos.durationPlaceholder')} />
                </div>

                {/* Thumbnail */}
                <div className="space-y-3">
                  <AdminDivider label={t('adminVideos.thumbnailSection')} />
                  {editing.cover_image ? (
                    <div className="relative rounded-xl overflow-hidden border border-white/10 aspect-video">
                      <img src={editing.cover_image} alt="" className="w-full h-full object-cover opacity-70" />
                      <button onClick={() => set({ cover_image: '' })} className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 border border-white/15 text-white/60 hover:text-white flex items-center justify-center">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : null}
                  <div className="flex gap-2">
                    <button onClick={() => openPicker('thumbnail')} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white/45 text-xs font-body hover:text-white hover:bg-white/[0.07] transition-all">
                      <Library className="w-3.5 h-3.5" />{t('adminVideos.fromLibrary')}
                    </button>
                    <button onClick={() => thumbFileRef.current?.click()} disabled={uploading} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white/45 text-xs font-body hover:text-white hover:bg-white/[0.07] transition-all disabled:opacity-50">
                      <Upload className="w-3.5 h-3.5" />{t('adminVideos.upload')}
                    </button>
                  </div>
                </div>

                {/* Basis info */}
                <div className="space-y-4">
                  <AdminDivider label={t('adminVideos.basicInfo')} />
                  <AdminInput label={t('adminVideos.titleLabel')} required value={editing.title ?? ''} onChange={e => set({ title: e.target.value, slug: editing.slug || slugify(e.target.value) })} placeholder={t('adminVideos.titlePlaceholder')} />
                  <AdminInput label={t('adminVideos.slugLabel')} value={editing.slug ?? ''} onChange={e => set({ slug: e.target.value })} placeholder={t('adminVideos.slugPlaceholder')} />
                  <AdminTextarea label={t('adminVideos.excerptLabel')} rows={2} value={editing.excerpt ?? ''} onChange={e => set({ excerpt: e.target.value })} placeholder={t('adminVideos.excerptPlaceholder')} />
                  <AdminSelect label={t('adminVideos.categoryLabel')} value={editing.category ?? ''} onChange={e => set({ category: e.target.value as StoryCategory || null })} options={categoryOptions} />
                </div>

                {/* Cinematic teksten */}
                <div className="space-y-4">
                  <AdminDivider label={t('adminVideos.cinematicTexts')} />
                  <AdminTextarea label={t('adminVideos.introLabel')} hint={t('adminVideos.introHint')} rows={3} value={editing.video_intro ?? ''} onChange={e => set({ video_intro: e.target.value })} placeholder={t('adminVideos.introPlaceholder')} />
                  <AdminTextarea label={t('adminVideos.reflectionLabel')} hint={t('adminVideos.reflectionHint')} rows={3} value={editing.video_reflection ?? ''} onChange={e => set({ video_reflection: e.target.value })} placeholder={t('adminVideos.reflectionPlaceholder')} />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-white/7 flex-shrink-0">
                <button onClick={closePanel} className="px-4 py-2.5 rounded-xl text-sm text-white/40 hover:text-white/70 font-body transition-colors">{t('adminVideos.cancel')}</button>
                <button onClick={handleSave} disabled={saving || !editing.title || !editing.video_url} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-ember-700 to-ember-600 hover:from-ember-600 hover:to-ember-500 text-white text-sm font-semibold transition-all disabled:opacity-50">
                  {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Check className="w-4 h-4" />}
                  {saving ? t('adminVideos.saving') : (editing.id ? t('adminVideos.save') : t('adminVideos.create'))}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Media picker */}
      <AnimatePresence>
        {showPicker && <MediaPicker onSelect={handlePickerSelect} onClose={() => setShowPicker(false)} />}
      </AnimatePresence>

      {/* Hidden file inputs */}
      <input ref={videoFileRef} type="file" accept="video/*" className="hidden" onChange={e => e.target.files?.[0] && handleDirectVideoUpload(e.target.files[0])} />
      <input ref={thumbFileRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && handleDirectThumbUpload(e.target.files[0])} />

      {/* Delete confirm */}
      <AnimatePresence>
        {deleteId && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => !deleting && setDeleteId(null)} />
            <motion.div className="fixed inset-0 z-50 flex items-center justify-center px-4 pointer-events-none" initial={{ opacity: 0, scale: 0.95, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}>
              <div className="pointer-events-auto bg-[#0a0c12] border border-white/10 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-4"><Trash2 className="w-4 h-4 text-rose-400" /></div>
                <h3 className="font-heading font-bold text-white text-lg mb-2">{t('adminVideos.deleteConfirmTitle')}</h3>
                <p className="text-white/40 font-body text-sm mb-6 leading-relaxed">{t('adminVideos.deleteConfirmBody')}</p>
                <div className="flex gap-3">
                  <button onClick={() => setDeleteId(null)} disabled={deleting} className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/50 text-sm font-body hover:text-white/80 hover:border-white/20 transition-colors disabled:opacity-40">{t('adminVideos.cancel')}</button>
                  <button onClick={handleDelete} disabled={deleting} className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold transition-colors disabled:opacity-60 disabled:cursor-wait">
                    {deleting ? t('adminVideos.deleting') : t('adminVideos.deletePermanently')}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] text-white text-sm font-body font-medium px-5 py-3 rounded-xl shadow-xl whitespace-nowrap ${toastType === 'error' ? 'bg-rose-600' : 'bg-emerald-600'}`}>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </AdminShell>
  );
}
