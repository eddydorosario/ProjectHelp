'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { AdminInput, AdminTextarea, AdminSelect, AdminDivider } from '@/components/admin/AdminField';
import ImageUpload from '@/components/admin/ImageUpload';
import { supabase } from '@/lib/supabase';
import { useOrgFilter } from '@/hooks/useOrgFilter';
import {
  Plus, Eye, EyeOff, Pencil, Trash2, X, Check,
  Image as ImageIcon, Star, Video, Upload, CloudUpload,
  ChevronUp, ChevronDown, Play, Film, GripVertical,
  Images,
} from 'lucide-react';

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

interface GalleryAlbum {
  id: string;
  title: string;
  slug: string;
  description: string;
  cover_image: string;
  category: string;
  linked_workshop_id: string | null;
  is_featured: boolean;
  published: boolean;
  created_at: string;
  media_count?: number;
}

interface GalleryMedia {
  id: string;
  album_id: string;
  type: 'image' | 'video';
  title: string;
  description: string;
  file_url: string;
  thumbnail_url: string;
  alt_text: string;
  sort_order: number;
  published: boolean;
  created_at: string;
}

interface Workshop { id: string; title: string; }

// ─────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────

const CATEGORY_OPTIONS = [
  { value: '', label: 'Kies categorie…' },
  { value: 'Workshop', label: 'Workshop' },
  { value: 'Event', label: 'Event' },
  { value: 'Impact', label: 'Impact' },
  { value: 'Community', label: 'Community' },
  { value: 'Sport', label: 'Sportactiviteit' },
  { value: 'School', label: 'Schoolactiviteit' },
  { value: 'Behind the Scenes', label: 'Behind the Scenes' },
  { value: 'Anders', label: 'Anders' },
];

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').replace(/-+/g, '-');
}

function emptyAlbum(): Partial<GalleryAlbum> {
  return { title: '', slug: '', description: '', cover_image: '', category: '', linked_workshop_id: null, is_featured: false, published: false };
}

function getVideoDuration(file: File): Promise<number> {
  return new Promise(resolve => {
    const url = URL.createObjectURL(file);
    const vid = document.createElement('video');
    vid.preload = 'metadata';
    vid.onloadedmetadata = () => { URL.revokeObjectURL(url); resolve(vid.duration || 0); };
    vid.onerror = () => { URL.revokeObjectURL(url); resolve(0); };
    vid.src = url;
  });
}

function captureVideoThumbnail(file: File): Promise<string> {
  return new Promise(resolve => {
    const url = URL.createObjectURL(file);
    const vid = document.createElement('video');
    vid.preload = 'metadata';
    vid.muted = true;
    vid.playsInline = true;
    vid.onloadeddata = () => { vid.currentTime = 1; };
    vid.onseeked = () => {
      const canvas = document.createElement('canvas');
      canvas.width = vid.videoWidth || 640;
      canvas.height = vid.videoHeight || 360;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(vid, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.7));
    };
    vid.onerror = () => { URL.revokeObjectURL(url); resolve(''); };
    vid.src = url;
  });
}

// ─────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────

type View = 'albums' | 'media';

export default function GalerijenAdmin() {
  const [albums, setAlbums]         = useState<GalleryAlbum[]>([]);
  const [loading, setLoading]       = useState(true);
  const [view, setView]             = useState<View>('albums');
  const [activeAlbum, setActiveAlbum] = useState<GalleryAlbum | null>(null);
  const [media, setMedia]           = useState<GalleryMedia[]>([]);
  const [mediaLoading, setMediaLoading] = useState(false);

  // Album panel
  const [panelOpen, setPanelOpen]   = useState(false);
  const [editing, setEditing]       = useState<Partial<GalleryAlbum> | null>(null);
  const [saving, setSaving]         = useState(false);

  // Media upload
  const [uploading, setUploading]   = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragOver, setDragOver]     = useState(false);
  const fileInputRef                = useRef<HTMLInputElement>(null);

  // Delete
  const [deleteAlbumId, setDeleteAlbumId] = useState<string | null>(null);
  const [deleteMediaId, setDeleteMediaId] = useState<string | null>(null);
  const [deleting, setDeleting]     = useState(false);

  // Workshops (for linking)
  const [workshops, setWorkshops]   = useState<Workshop[]>([]);

  // Toast
  const [toast, setToast]           = useState('');
  const [toastType, setToastType]   = useState<'success' | 'error'>('success');

  const { orgId, isGlobal, ownOrgId, loading: orgLoading } = useOrgFilter();

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast(msg); setToastType(type); setTimeout(() => setToast(''), 4000);
  };

  // ── Load albums ──
  const loadAlbums = useCallback(async () => {
    if (orgLoading) return;
    setLoading(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let q = (supabase.from('gallery_albums') as any)
      .select('*, gallery_media(count)')
      .order('is_featured', { ascending: false })
      .order('created_at', { ascending: false });
    if (!isGlobal && orgId) q = q.eq('organization_id', orgId);
    const { data } = await q;
    setAlbums((data ?? []).map((a: GalleryAlbum & { gallery_media: Array<{ count: number }> }) => ({
      ...a,
      media_count: Array.isArray(a.gallery_media) ? a.gallery_media[0]?.count ?? 0 : 0,
    })));
    setLoading(false);
  }, [orgLoading, isGlobal, orgId]);

  // ── Load media for active album ──
  const loadMedia = useCallback(async (albumId: string) => {
    setMediaLoading(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase.from('gallery_media') as any)
      .select('*')
      .eq('album_id', albumId)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });
    setMedia((data as GalleryMedia[]) ?? []);
    setMediaLoading(false);
  }, []);

  useEffect(() => {
    loadAlbums();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase.from('workshops') as any).select('id,title').eq('published', true).order('title').then(({ data }: { data: Workshop[] | null }) => {
      setWorkshops(data ?? []);
    });
  }, [loadAlbums]);

  // ── Open album media view ──
  const openAlbum = (album: GalleryAlbum) => {
    setActiveAlbum(album);
    setView('media');
    loadMedia(album.id);
  };

  const backToAlbums = () => {
    setView('albums');
    setActiveAlbum(null);
    setMedia([]);
    loadAlbums();
  };

  // ── Album save ──
  const openNew  = () => { setEditing(emptyAlbum()); setPanelOpen(true); };
  const openEdit = (a: GalleryAlbum) => { setEditing({ ...a }); setPanelOpen(true); };
  const closePanel = () => { setPanelOpen(false); setEditing(null); };
  const set = (patch: Partial<GalleryAlbum>) => setEditing(e => e ? { ...e, ...patch } : e);

  const handleSave = async () => {
    if (!editing?.title?.trim()) { showToast('Vul een titel in.', 'error'); return; }
    setSaving(true);
    const slug = editing.slug?.trim() || slugify(editing.title.trim());
    const payload = {
      title:              editing.title.trim(),
      slug,
      description:        editing.description?.trim() || '',
      cover_image:        editing.cover_image?.trim() || '',
      category:           editing.category?.trim() || '',
      linked_workshop_id: editing.linked_workshop_id || null,
      is_featured:        editing.is_featured ?? false,
      published:          editing.published ?? false,
    };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const table = supabase.from('gallery_albums') as any;
    if (!editing.id) {
      const insertPayload = isGlobal ? payload : { ...payload, organization_id: ownOrgId };
      const { data, error } = await table.insert(insertPayload).select().single();
      if (error || !data) { setSaving(false); console.error('[GalerijenAdmin] save failed:', error); showToast('Opslaan mislukt. Probeer het opnieuw.', 'error'); return; }
    } else {
      // Ownership guard
      const target = albums.find(a => a.id === editing.id);
      if (!isGlobal && target && (target as GalleryAlbum & { organization_id?: string }).organization_id && (target as GalleryAlbum & { organization_id?: string }).organization_id !== ownOrgId) {
        setSaving(false); showToast('Geen toegang: dit album behoort tot een andere organisatie.', 'error'); return;
      }
      const { error } = await table.update(payload).eq('id', editing.id);
      if (error) { setSaving(false); console.error('[GalerijenAdmin] save failed:', error); showToast('Opslaan mislukt. Probeer het opnieuw.', 'error'); return; }
    }
    setSaving(false);
    showToast(editing.id ? 'Album opgeslagen.' : 'Album aangemaakt.');
    closePanel(); loadAlbums();
  };

  const togglePublish = async (a: GalleryAlbum) => {
    const newVal = !a.published;
    setAlbums(prev => prev.map(x => x.id === a.id ? { ...x, published: newVal } : x));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('gallery_albums') as any).update({ published: newVal }).eq('id', a.id);
    showToast(newVal ? 'Gepubliceerd.' : 'Offline gehaald.');
  };

  const toggleFeatured = async (a: GalleryAlbum) => {
    const newVal = !a.is_featured;
    setAlbums(prev => prev.map(x => x.id === a.id ? { ...x, is_featured: newVal } : x));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('gallery_albums') as any).update({ is_featured: newVal }).eq('id', a.id);
    showToast(newVal ? 'Uitgelicht.' : 'Uitgelicht verwijderd.');
  };

  // ── Delete album ──
  const handleDeleteAlbum = async () => {
    if (!deleteAlbumId || deleting) return;
    // Ownership guard
    const target = albums.find(a => a.id === deleteAlbumId);
    if (!isGlobal && target && (target as GalleryAlbum & { organization_id?: string }).organization_id && (target as GalleryAlbum & { organization_id?: string }).organization_id !== ownOrgId) {
      showToast('Geen toegang: dit album behoort tot een andere organisatie.', 'error');
      setDeleteAlbumId(null);
      return;
    }
    setDeleting(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('gallery_albums') as any).delete().eq('id', deleteAlbumId);
    setDeleting(false);
    setDeleteAlbumId(null);
    showToast('Album verwijderd.');
    loadAlbums();
  };

  // ── Upload media to active album ──
  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0 || !activeAlbum) return;
    setUploading(true);
    setUploadProgress(0);

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const isVideo = file.type.startsWith('video/');
      const isImage = file.type.startsWith('image/');
      if (!isVideo && !isImage) { showToast(`Overgeslagen: ${file.name}`, 'error'); continue; }

      const bucket = isVideo ? 'videos' : 'images';
      const ext = file.name.split('.').pop()?.toLowerCase() ?? (isVideo ? 'mp4' : 'jpg');
      const filename = `gallery/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

      setUploadProgress(Math.round(((i + 0.3) / files.length) * 100));

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filename, file, { cacheControl: '3600', upsert: false });

      if (uploadError) { console.error('[GalerijenAdmin] upload failed:', uploadError); showToast('Uploaden mislukt. Controleer het bestand en probeer opnieuw.', 'error'); continue; }

      const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(uploadData.path);
      const fileUrl = urlData.publicUrl;

      let thumbnailUrl = fileUrl;

      if (isVideo) {
        setUploadProgress(Math.round(((i + 0.6) / files.length) * 100));
        const thumb = await captureVideoThumbnail(file);
        if (thumb.startsWith('data:')) {
          const blob = await fetch(thumb).then(r => r.blob());
          const { data: td } = await supabase.storage.from('images').upload(`thumb-${filename}.jpg`, blob, { contentType: 'image/jpeg', upsert: false });
          if (td) {
            const { data: tu } = supabase.storage.from('images').getPublicUrl(td.path);
            thumbnailUrl = tu.publicUrl;
          }
        }
      }

      const maxOrder = media.length > 0 ? Math.max(...media.map(m => m.sort_order)) + 1 : 0;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase.from('gallery_media') as any).insert({
        album_id:      activeAlbum.id,
        type:          isVideo ? 'video' : 'image',
        title:         file.name.replace(/\.[^.]+$/, ''),
        description:   '',
        file_url:      fileUrl,
        thumbnail_url: thumbnailUrl,
        alt_text:      file.name.replace(/\.[^.]+$/, ''),
        sort_order:    maxOrder + i,
        published:     true,
      });

      setUploadProgress(Math.round(((i + 1) / files.length) * 100));
    }

    setUploading(false);
    setUploadProgress(0);
    showToast(`${files.length} bestand${files.length > 1 ? 'en' : ''} geüpload.`);
    loadMedia(activeAlbum.id);
  };

  // ── Media ordering ──
  const moveMedia = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= media.length) return;
    const updated = [...media];
    [updated[idx], updated[target]] = [updated[target], updated[idx]];
    const reordered = updated.map((m, i) => ({ ...m, sort_order: i }));
    setMedia(reordered);
    for (const m of reordered) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase.from('gallery_media') as any).update({ sort_order: m.sort_order }).eq('id', m.id);
    }
  };

  // ── Set cover from media ──
  const setCoverFromMedia = async (m: GalleryMedia) => {
    if (!activeAlbum) return;
    const coverUrl = m.thumbnail_url || m.file_url;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('gallery_albums') as any).update({ cover_image: coverUrl }).eq('id', activeAlbum.id);
    setActiveAlbum(prev => prev ? { ...prev, cover_image: coverUrl } : prev);
    setAlbums(prev => prev.map(a => a.id === activeAlbum.id ? { ...a, cover_image: coverUrl } : a));
    showToast('Albumcover ingesteld.');
  };

  // ── Delete media ──
  const handleDeleteMedia = async () => {
    if (!deleteMediaId || deleting) return;
    setDeleting(true);
    const item = media.find(m => m.id === deleteMediaId);
    if (item) {
      const bucket = item.type === 'video' ? 'videos' : 'images';
      const path = item.file_url.split(`/${bucket}/`)[1];
      if (path) await supabase.storage.from(bucket).remove([path]);
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('gallery_media') as any).delete().eq('id', deleteMediaId);
    setDeleting(false);
    setDeleteMediaId(null);
    setMedia(prev => prev.filter(m => m.id !== deleteMediaId));
    showToast('Media verwijderd.');
  };

  const toggleMediaPublish = async (m: GalleryMedia) => {
    const newVal = !m.published;
    setMedia(prev => prev.map(x => x.id === m.id ? { ...x, published: newVal } : x));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('gallery_media') as any).update({ published: newVal }).eq('id', m.id);
  };

  const workshopOptions = [
    { value: '', label: 'Geen koppeling' },
    ...workshops.map(w => ({ value: w.id, label: w.title })),
  ];

  // ─────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────

  return (
    <AdminShell>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-5xl">

        {/* ── Albums view ── */}
        {view === 'albums' && (
          <>
            <AdminPageHeader
              title="Galerijen"
              description="Maak albums aan en beheer foto's en video's per album."
              action={
                <button onClick={openNew} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-yellow-700 to-yellow-600 hover:from-yellow-600 hover:to-yellow-500 text-white text-sm font-semibold transition-all">
                  <Plus className="w-4 h-4" />Nieuw album
                </button>
              }
            />

            {loading ? (
              <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-20 rounded-2xl bg-white/[0.03] animate-pulse border border-white/6" />)}</div>
            ) : albums.length === 0 ? (
              <AdminCard>
                <div className="flex flex-col items-center py-12 text-center">
                  <Images className="w-10 h-10 text-white/12 mb-4" />
                  <p className="text-white/30 font-body text-sm">Nog geen albums. Maak het eerste aan.</p>
                </div>
              </AdminCard>
            ) : (
              <div className="space-y-2">
                {albums.map((album, i) => (
                  <motion.div key={album.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                    className="flex items-center gap-3 p-4 rounded-2xl border border-white/7 bg-white/[0.025] hover:bg-white/[0.04] transition-colors group"
                  >
                    {album.cover_image ? (
                      <div className="w-14 h-10 rounded-xl flex-shrink-0 bg-cover bg-center opacity-65 border border-white/8" style={{ backgroundImage: `url(${album.cover_image})` }} />
                    ) : (
                      <div className="w-14 h-10 rounded-xl flex-shrink-0 bg-yellow-500/8 border border-yellow-500/15 flex items-center justify-center">
                        <Images className="w-4 h-4 text-yellow-400/50" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openAlbum(album)} className="font-heading font-semibold text-white text-sm hover:text-yellow-300 transition-colors truncate text-left">
                          {album.title}
                        </button>
                        {album.is_featured && <Star className="w-3 h-3 text-yellow-400 fill-yellow-400 flex-shrink-0" strokeWidth={0} />}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded font-body ${album.published ? 'bg-emerald-500/12 text-emerald-400' : 'bg-white/6 text-white/30'}`}>
                          {album.published ? 'Gepubliceerd' : 'Concept'}
                        </span>
                        {album.category && <span className="text-[10px] text-yellow-400/55 font-body">{album.category}</span>}
                        <span className="flex items-center gap-1 text-[10px] text-white/20 font-body">
                          <ImageIcon className="w-2.5 h-2.5" />{album.media_count ?? 0} items
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openAlbum(album)} title="Beheer media" className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-body text-yellow-400/70 hover:text-yellow-300 hover:bg-yellow-500/8 border border-yellow-500/15 transition-colors">
                        <ImageIcon className="w-3 h-3" />Media
                      </button>
                      <button onClick={() => toggleFeatured(album)} className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${album.is_featured ? 'text-yellow-400 bg-yellow-500/10' : 'text-white/30 hover:text-yellow-400 hover:bg-yellow-500/8'}`}>
                        <Star className={`w-3.5 h-3.5 ${album.is_featured ? 'fill-yellow-400' : ''}`} strokeWidth={album.is_featured ? 0 : 1.5} />
                      </button>
                      <button onClick={() => togglePublish(album)} className="w-8 h-8 rounded-lg flex items-center justify-center text-white/35 hover:text-white/80 hover:bg-white/6 transition-colors">
                        {album.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                      <button onClick={() => openEdit(album)} className="w-8 h-8 rounded-lg flex items-center justify-center text-white/35 hover:text-yellow-400 hover:bg-yellow-500/8 transition-colors">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setDeleteAlbumId(album.id)} className="w-8 h-8 rounded-lg flex items-center justify-center text-white/25 hover:text-rose-400 hover:bg-rose-500/8 transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ── Media view ── */}
        {view === 'media' && activeAlbum && (
          <>
            <AdminPageHeader
              title={activeAlbum.title}
              description={`Album media — ${activeAlbum.category || 'Galerij'}`}
              action={
                <div className="flex items-center gap-2">
                  <button onClick={backToAlbums} className="px-3 py-2 rounded-xl border border-white/10 text-white/45 hover:text-white/80 text-xs font-body transition-colors">
                    ← Albums
                  </button>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-yellow-700 to-yellow-600 hover:from-yellow-600 hover:to-yellow-500 text-white text-sm font-semibold transition-all disabled:opacity-50"
                  >
                    <CloudUpload className="w-4 h-4" />
                    {uploading ? 'Uploaden…' : 'Upload media'}
                  </button>
                </div>
              }
            />

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*,video/*"
              className="hidden"
              onChange={e => handleUpload(e.target.files)}
            />

            {/* Upload progress */}
            <AnimatePresence>
              {uploading && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mb-5 rounded-2xl border border-yellow-500/20 bg-yellow-500/5 p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-4 h-4 border-2 border-yellow-400/30 border-t-yellow-400 rounded-full animate-spin flex-shrink-0" />
                    <p className="text-yellow-300/80 font-body text-sm">Uploaden… {uploadProgress}%</p>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/6 overflow-hidden">
                    <motion.div className="h-full rounded-full bg-gradient-to-r from-yellow-500 to-yellow-400" style={{ width: `${uploadProgress}%` }} transition={{ duration: 0.3 }} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Drag zone */}
            <div
              className={`mb-6 rounded-2xl border-2 border-dashed transition-all duration-300 p-5 text-center cursor-pointer ${dragOver ? 'border-yellow-500/60 bg-yellow-500/8' : 'border-white/8 hover:border-white/16 bg-white/[0.015] hover:bg-white/[0.025]'}`}
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={e => { e.preventDefault(); setDragOver(false); handleUpload(e.dataTransfer.files); }}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className={`w-6 h-6 mx-auto mb-2 transition-colors ${dragOver ? 'text-yellow-400' : 'text-white/18'}`} />
              <p className="text-sm font-body text-white/30">Sleep bestanden of <span className="text-yellow-400/70">kies bestanden</span></p>
              <p className="text-xs text-white/16 font-body mt-0.5">Afbeeldingen & videos — meerdere tegelijk</p>
            </div>

            {/* Cover indicator */}
            {activeAlbum.cover_image && (
              <div className="mb-4 flex items-center gap-3 px-4 py-3 rounded-xl bg-yellow-500/5 border border-yellow-500/12">
                <div className="w-10 h-7 rounded-lg overflow-hidden border border-white/10">
                  <img src={activeAlbum.cover_image} alt="" className="w-full h-full object-cover" />
                </div>
                <p className="text-xs text-white/40 font-body">Albumcover ingesteld. Klik op foto om te wijzigen.</p>
              </div>
            )}

            {mediaLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {[...Array(8)].map((_, i) => <div key={i} className="aspect-square rounded-xl bg-white/[0.03] animate-pulse border border-white/6" />)}
              </div>
            ) : media.length === 0 ? (
              <AdminCard>
                <div className="flex flex-col items-center py-12 text-center">
                  <CloudUpload className="w-10 h-10 text-white/12 mb-4" />
                  <p className="text-white/30 font-body text-sm">Nog geen media in dit album. Upload het eerste bestand.</p>
                </div>
              </AdminCard>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {media.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: Math.min(idx * 0.03, 0.25) }}
                    className="group relative aspect-square rounded-xl overflow-hidden border border-white/7 bg-white/[0.025]"
                  >
                    {/* Thumbnail / preview */}
                    {item.thumbnail_url || item.type === 'image' ? (
                      <img
                        src={item.thumbnail_url || item.file_url}
                        alt={item.alt_text || item.title}
                        className={`w-full h-full object-cover transition-opacity duration-300 ${item.published ? 'opacity-55 group-hover:opacity-80' : 'opacity-25 group-hover:opacity-40'}`}
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-white/[0.02]">
                        <Film className="w-8 h-8 text-white/18" />
                      </div>
                    )}

                    {/* Type badge */}
                    <div className="absolute top-2 left-2 z-10">
                      {item.type === 'video' ? (
                        <span className="flex items-center gap-0.5 text-[9px] font-semibold px-1.5 py-0.5 rounded bg-ember-600/80 text-white font-body backdrop-blur-sm">
                          <Play className="w-2 h-2 fill-white" strokeWidth={0} />VID
                        </span>
                      ) : (
                        <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-black/55 text-white/55 font-body backdrop-blur-sm">IMG</span>
                      )}
                    </div>

                    {/* Cover badge */}
                    {activeAlbum.cover_image === (item.thumbnail_url || item.file_url) && (
                      <div className="absolute top-2 right-2 z-10 w-5 h-5 rounded-full bg-yellow-500 flex items-center justify-center">
                        <Star className="w-2.5 h-2.5 text-white fill-white" strokeWidth={0} />
                      </div>
                    )}

                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-black/75 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center gap-2 p-2">
                      <p className="text-white/80 text-[10px] font-body text-center line-clamp-2 leading-tight">{item.title}</p>
                      <div className="flex gap-1 flex-wrap justify-center" onClick={e => e.stopPropagation()}>
                        <button onClick={() => setCoverFromMedia(item)} title="Als albumcover instellen" className="w-7 h-7 rounded-lg bg-yellow-500/20 hover:bg-yellow-500/40 flex items-center justify-center text-yellow-400 transition-colors">
                          <Star className="w-3 h-3" />
                        </button>
                        <button onClick={() => moveMedia(idx, -1)} disabled={idx === 0} className="w-7 h-7 rounded-lg bg-white/8 hover:bg-white/16 flex items-center justify-center text-white/50 disabled:opacity-20 transition-colors">
                          <ChevronUp className="w-3 h-3" />
                        </button>
                        <button onClick={() => moveMedia(idx, 1)} disabled={idx === media.length - 1} className="w-7 h-7 rounded-lg bg-white/8 hover:bg-white/16 flex items-center justify-center text-white/50 disabled:opacity-20 transition-colors">
                          <ChevronDown className="w-3 h-3" />
                        </button>
                        <button onClick={() => toggleMediaPublish(item)} className="w-7 h-7 rounded-lg bg-white/8 hover:bg-white/16 flex items-center justify-center text-white/50 transition-colors">
                          {item.published ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        </button>
                        <button onClick={() => setDeleteMediaId(item.id)} className="w-7 h-7 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 flex items-center justify-center text-rose-400 transition-colors">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Unpublished overlay */}
                    {!item.published && (
                      <div className="absolute bottom-2 left-2 z-10">
                        <span className="text-[9px] font-body px-1.5 py-0.5 rounded bg-white/10 text-white/35">verborgen</span>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Album edit panel ── */}
      <AnimatePresence>
        {panelOpen && editing && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closePanel} />
            <motion.div
              className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-lg bg-[#07090f] border-l border-white/8 flex flex-col"
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/7 flex-shrink-0">
                <h2 className="font-heading font-bold text-white text-lg">{editing.id ? 'Album bewerken' : 'Nieuw album'}</h2>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Star className={`w-3.5 h-3.5 ${editing.is_featured ? 'text-yellow-400 fill-yellow-400' : 'text-white/25'}`} strokeWidth={editing.is_featured ? 0 : 1.5} />
                    <button onClick={() => set({ is_featured: !editing.is_featured })} className={`relative w-9 h-5 rounded-full transition-colors duration-200 ${editing.is_featured ? 'bg-yellow-500' : 'bg-white/12'}`}>
                      <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${editing.is_featured ? 'translate-x-4' : 'translate-x-0.5'}`} />
                    </button>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <span className="text-xs text-white/35 font-body">Gepubliceerd</span>
                    <button onClick={() => set({ published: !editing.published })} className={`relative w-9 h-5 rounded-full transition-colors duration-200 ${editing.published ? 'bg-emerald-500' : 'bg-white/12'}`}>
                      <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${editing.published ? 'translate-x-4' : 'translate-x-0.5'}`} />
                    </button>
                  </label>
                  <button onClick={closePanel} className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white border border-white/8">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
                <AdminDivider label="Album informatie" />
                <AdminInput label="Titel *" required value={editing.title ?? ''} onChange={e => set({ title: e.target.value })} placeholder="Album naam…" />
                <AdminInput label="Slug (URL)" value={editing.slug ?? ''} onChange={e => set({ slug: e.target.value })} placeholder="automatisch op basis van titel" />
                <AdminSelect label="Categorie" value={editing.category ?? ''} onChange={e => set({ category: e.target.value })} options={CATEGORY_OPTIONS} />
                <AdminTextarea label="Omschrijving" rows={3} value={editing.description ?? ''} onChange={e => set({ description: e.target.value })} placeholder="Korte beschrijving van dit album…" />
                <AdminSelect
                  label="Koppel aan workshop"
                  value={editing.linked_workshop_id ?? ''}
                  onChange={e => set({ linked_workshop_id: e.target.value || null })}
                  options={workshopOptions}
                />

                <AdminDivider label="Cover afbeelding" />
                <ImageUpload
                  value={editing.cover_image ?? ''}
                  onChange={url => set({ cover_image: url })}
                  label="Cover afbeelding"
                />
              </div>

              <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-white/7 flex-shrink-0">
                <button onClick={closePanel} className="px-4 py-2.5 rounded-xl text-sm text-white/40 hover:text-white/70 font-body transition-colors">Annuleren</button>
                <button onClick={handleSave} disabled={saving || !editing.title} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-yellow-700 to-yellow-600 hover:from-yellow-600 hover:to-yellow-500 text-white text-sm font-semibold transition-all disabled:opacity-50">
                  {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Check className="w-4 h-4" />}
                  {saving ? 'Opslaan…' : (editing.id ? 'Opslaan' : 'Aanmaken')}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Delete album confirm ── */}
      <AnimatePresence>
        {deleteAlbumId && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => !deleting && setDeleteAlbumId(null)} />
            <motion.div className="fixed inset-0 z-50 flex items-center justify-center px-4 pointer-events-none" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}>
              <div className="pointer-events-auto bg-[#0a0c12] border border-white/10 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-4"><Trash2 className="w-4 h-4 text-rose-400" /></div>
                <h3 className="font-heading font-bold text-white text-lg mb-2">Album verwijderen?</h3>
                <p className="text-white/38 font-body text-sm mb-6 leading-relaxed">Het album en alle media-items worden permanent verwijderd.</p>
                <div className="flex gap-3">
                  <button onClick={() => setDeleteAlbumId(null)} disabled={deleting} className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/50 text-sm font-body hover:text-white/80 transition-colors disabled:opacity-40">Annuleren</button>
                  <button onClick={handleDeleteAlbum} disabled={deleting} className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold transition-colors disabled:opacity-60">
                    {deleting ? 'Verwijderen…' : 'Verwijderen'}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Delete media confirm ── */}
      <AnimatePresence>
        {deleteMediaId && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => !deleting && setDeleteMediaId(null)} />
            <motion.div className="fixed inset-0 z-50 flex items-center justify-center px-4 pointer-events-none" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}>
              <div className="pointer-events-auto bg-[#0a0c12] border border-white/10 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-4"><Trash2 className="w-4 h-4 text-rose-400" /></div>
                <h3 className="font-heading font-bold text-white text-lg mb-2">Media verwijderen?</h3>
                <p className="text-white/38 font-body text-sm mb-6 leading-relaxed">Het bestand wordt permanent verwijderd uit het album en Supabase Storage.</p>
                <div className="flex gap-3">
                  <button onClick={() => setDeleteMediaId(null)} disabled={deleting} className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/50 text-sm font-body hover:text-white/80 transition-colors disabled:opacity-40">Annuleren</button>
                  <button onClick={handleDeleteMedia} disabled={deleting} className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold transition-colors disabled:opacity-60">
                    {deleting ? 'Verwijderen…' : 'Verwijderen'}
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
