'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { supabase } from '@/lib/supabase';
import { useLanguage } from '@/hooks/useLanguage';
import {
  Upload, Image as ImageIcon, Video, Copy, Trash2, Search,
  X, Check, Film, FileImage, CloudUpload, Play,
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

type FilterType = 'all' | 'image' | 'video';

function formatBytes(bytes: number): string {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDuration(s: number): string {
  if (!s) return '';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, '0')}`;
}

// Detect video duration from File using HTML5 video element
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

// Capture first frame thumbnail from video file
function captureVideoThumbnail(file: File): Promise<string> {
  return new Promise(resolve => {
    const url = URL.createObjectURL(file);
    const vid = document.createElement('video');
    vid.preload = 'metadata';
    vid.muted = true;
    vid.playsInline = true;
    vid.onloadeddata = () => {
      vid.currentTime = 1;
    };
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

export default function MediaAdmin() {
  const { t } = useLanguage();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>('all');
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [previewItem, setPreviewItem] = useState<MediaItem | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase.from('media_library') as any)
      .select('id,type,title,file_url,thumbnail_url,size_bytes,created_at')
      .order('created_at', { ascending: false });
    setItems((data as MediaItem[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast(msg); setToastType(type); setTimeout(() => setToast(''), 4000);
  };

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url).then(() => showToast(t('adminMedia.copied'))).catch(() => showToast(t('adminMedia.copyFailed'), 'error'));
  };

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadProgress(0);

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const isVideo = file.type.startsWith('video/');
      const isImage = file.type.startsWith('image/');
      if (!isVideo && !isImage) { showToast(`${t('adminMedia.skipped')}: ${file.name} (${t('adminMedia.invalidType')})`, 'error'); continue; }

      const bucket = isVideo ? 'videos' : 'images';
      const ext = file.name.split('.').pop()?.toLowerCase() ?? (isVideo ? 'mp4' : 'jpg');
      const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

      setUploadProgress(Math.round(((i + 0.3) / files.length) * 100));

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filename, file, { cacheControl: '3600', upsert: false });

      if (uploadError) {
        console.error('[MediaAdmin] upload error:', uploadError);
        showToast(t('adminMedia.uploadFailed'), 'error');
        continue;
      }

      const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(uploadData.path);
      const fileUrl = urlData.publicUrl;

      let thumbnailUrl = '';
      let durationSeconds = 0;

      if (isVideo) {
        setUploadProgress(Math.round(((i + 0.6) / files.length) * 100));
        const [thumb, dur] = await Promise.all([captureVideoThumbnail(file), getVideoDuration(file)]);
        thumbnailUrl = thumb;
        durationSeconds = Math.round(dur);
      } else {
        thumbnailUrl = fileUrl;
      }

      // If we captured a base64 thumbnail for video, upload it to images bucket
      if (isVideo && thumbnailUrl.startsWith('data:')) {
        const blob = await fetch(thumbnailUrl).then(r => r.blob());
        const thumbFilename = `thumb-${filename}.jpg`;
        const { data: thumbData } = await supabase.storage.from('images').upload(thumbFilename, blob, { contentType: 'image/jpeg', upsert: false });
        if (thumbData) {
          const { data: thumbUrl } = supabase.storage.from('images').getPublicUrl(thumbData.path);
          thumbnailUrl = thumbUrl.publicUrl;
        }
      }

      const payload: Record<string, unknown> = {
        type: isVideo ? 'video' : 'image',
        title: file.name.replace(/\.[^.]+$/, ''),
        file_url: fileUrl,
        thumbnail_url: thumbnailUrl,
        size_bytes: file.size,
        // legacy columns for compatibility
        url: fileUrl,
        filename: file.name,
      };
      if (isVideo && durationSeconds) payload.duration_seconds = durationSeconds;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: dbError } = await (supabase.from('media_library') as any).insert(payload);
      if (dbError) {
        console.error('[MediaAdmin] db insert error:', dbError);
        showToast(`${t('adminMedia.databaseError')}: ${dbError.message}`, 'error');
      }

      setUploadProgress(Math.round(((i + 1) / files.length) * 100));
    }

    setUploading(false);
    setUploadProgress(0);
    showToast(`${files.length} ${files.length > 1 ? t('adminMedia.uploadedPlural') : t('adminMedia.uploaded')}`);
    load();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleUpload(e.dataTransfer.files);
  };

  const handleDelete = async () => {
    if (!deleteId || deleting) return;
    const item = items.find(i => i.id === deleteId);
    if (!item) return;
    setDeleting(true);

    // Delete from storage
    const bucket = item.type === 'video' ? 'videos' : 'images';
    const path = item.file_url.split(`/${bucket}/`)[1];
    if (path) {
      await supabase.storage.from(bucket).remove([path]);
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('media_library') as any).delete().eq('id', deleteId);
    setDeleting(false);
    if (error) { console.error('[MediaAdmin] delete failed:', error); showToast(t('adminMedia.uploadFailed'), 'error'); return; }
    setItems(prev => prev.filter(i => i.id !== deleteId));
    setDeleteId(null);
    showToast(t('adminMedia.deleted'));
  };

  const filtered = items.filter(item => {
    if (filter !== 'all' && item.type !== filter) return false;
    if (search) {
      const q = search.toLowerCase();
      return item.title.toLowerCase().includes(q) || item.file_url.toLowerCase().includes(q);
    }
    return true;
  });

  const imageCount = items.filter(i => i.type === 'image').length;
  const videoCount = items.filter(i => i.type === 'video').length;

  return (
    <AdminShell>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-6xl">
        <AdminPageHeader
          title={t('adminMedia.title')}
          description={t('adminMedia.description')}
          action={
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-700 to-amber-600 hover:from-amber-600 hover:to-amber-500 text-white text-sm font-semibold transition-all disabled:opacity-50"
            >
              <CloudUpload className="w-4 h-4" />
              {uploading ? t('adminMedia.uploading') : t('adminMedia.upload')}
            </button>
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
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mb-5 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4">
              <div className="flex items-center gap-3 mb-2.5">
                <div className="w-4 h-4 border-2 border-amber-400/30 border-t-amber-400 rounded-full animate-spin flex-shrink-0" />
                <p className="text-amber-300/80 font-body text-sm">{t('adminMedia.uploadProgress')} {uploadProgress}%</p>
              </div>
              <div className="h-1.5 rounded-full bg-white/6 overflow-hidden">
                <motion.div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-400" style={{ width: `${uploadProgress}%` }} transition={{ duration: 0.3 }} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Drag & drop zone */}
        <div
          className={`mb-6 rounded-2xl border-2 border-dashed transition-all duration-300 p-6 text-center cursor-pointer ${dragOver ? 'border-amber-500/60 bg-amber-500/8' : 'border-white/8 hover:border-white/16 bg-white/[0.015] hover:bg-white/[0.025]'}`}
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className={`w-7 h-7 mx-auto mb-2.5 transition-colors ${dragOver ? 'text-amber-400' : 'text-white/20'}`} />
          <p className="text-sm font-body text-white/35">{t('adminMedia.dragDrop')} <span className="text-amber-400/80 underline underline-offset-2">{t('adminMedia.chooseFiles')}</span></p>
          <p className="text-xs text-white/18 font-body mt-1">{t('adminMedia.dragDropHint')}</p>
        </div>

        {/* Stats + Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          {/* Stats */}
          <div className="flex items-center gap-4 text-xs text-white/30 font-body">
            <span className="flex items-center gap-1.5"><FileImage className="w-3.5 h-3.5" />{imageCount} {t('adminMedia.images')}</span>
            <span className="flex items-center gap-1.5"><Film className="w-3.5 h-3.5" />{videoCount} {t('adminMedia.videos')}</span>
          </div>

          {/* Search + filter */}
          <div className="flex gap-2 ml-auto flex-wrap">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/25 pointer-events-none" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder={t('adminMedia.searchPlaceholder')}
                className="pl-8 pr-3 py-2 bg-white/[0.04] border border-white/10 rounded-xl text-white font-body text-sm placeholder:text-white/20 outline-none focus:border-amber-500/40 transition-all w-44"
              />
            </div>
            {(['all', 'image', 'video'] as FilterType[]).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-2 rounded-xl text-xs font-medium font-body transition-all ${filter === f ? 'bg-amber-500/15 text-amber-300 border border-amber-500/25' : 'bg-white/[0.04] text-white/35 border border-white/8 hover:text-white/60'}`}
              >
                {f === 'all' ? t('adminMedia.all') : f === 'image' ? t('adminMedia.images') : t('adminMedia.videos')}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {[...Array(10)].map((_, i) => <div key={i} className="aspect-square rounded-xl bg-white/[0.03] animate-pulse border border-white/6" />)}
          </div>
        ) : filtered.length === 0 ? (
          <AdminCard>
            <div className="flex flex-col items-center py-16 text-center">
              <ImageIcon className="w-10 h-10 text-white/12 mb-4" />
              <p className="text-white/30 font-body text-sm">
                {search || filter !== 'all' ? t('adminMedia.noResults') : t('adminMedia.noMedia')}
              </p>
            </div>
          </AdminCard>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {filtered.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: Math.min(i * 0.02, 0.3) }}
                className="group relative aspect-square rounded-xl overflow-hidden border border-white/7 bg-white/[0.03] cursor-pointer"
                onClick={() => setPreviewItem(item)}
              >
                {/* Thumbnail */}
                {item.thumbnail_url ? (
                  <img
                    src={item.thumbnail_url}
                    alt={item.title}
                    className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity duration-300"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-white/[0.025]">
                    {item.type === 'video' ? <Film className="w-8 h-8 text-white/20" /> : <ImageIcon className="w-8 h-8 text-white/20" />}
                  </div>
                )}

                {/* Type badge */}
                <div className="absolute top-2 left-2 z-10">
                  {item.type === 'video' ? (
                    <span className="flex items-center gap-1 text-[9px] font-semibold px-1.5 py-0.5 rounded bg-ember-600/80 text-white font-body backdrop-blur-sm">
                      <Play className="w-2 h-2 fill-white" strokeWidth={0} />{t('adminMedia.videoBadge')}
                    </span>
                  ) : (
                    <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-black/60 text-white/60 font-body backdrop-blur-sm">IMG</span>
                  )}
                </div>

                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center gap-2 p-3">
                  <p className="text-white/85 text-[10px] font-body text-center line-clamp-2 leading-tight">{item.title}</p>
                  <p className="text-white/30 text-[9px] font-body">{formatBytes(item.size_bytes)}</p>
                  <div className="flex gap-1.5 mt-1" onClick={e => e.stopPropagation()}>
                    <button
                      onClick={() => copyUrl(item.file_url)}
                      className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/70 hover:text-white transition-colors"
                      title={t('adminMedia.copyUrl')}
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => setDeleteId(item.id)}
                      className="w-7 h-7 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 flex items-center justify-center text-rose-400 transition-colors"
                      title={t('adminMedia.delete')}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Preview modal */}
      <AnimatePresence>
        {previewItem && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPreviewItem(null)} />
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center p-5 pointer-events-none"
              initial={{ opacity: 0, scale: 0.95, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
            >
              <div className="pointer-events-auto bg-[#09090f] border border-white/10 rounded-2xl overflow-hidden max-w-2xl w-full shadow-2xl">
                <div className="flex items-center justify-between px-5 py-4 border-b border-white/7">
                  <div className="flex items-center gap-2.5">
                    {previewItem.type === 'video' ? <Film className="w-4 h-4 text-ember-400" /> : <FileImage className="w-4 h-4 text-amber-400" />}
                    <p className="text-white font-heading font-semibold text-sm truncate max-w-xs">{previewItem.title}</p>
                  </div>
                  <button onClick={() => setPreviewItem(null)} className="w-7 h-7 rounded-lg border border-white/10 flex items-center justify-center text-white/40 hover:text-white transition-colors">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="p-5">
                  {previewItem.type === 'video' ? (
                    <video
                      src={previewItem.file_url}
                      poster={previewItem.thumbnail_url || undefined}
                      controls
                      playsInline
                      preload="metadata"
                      className="w-full rounded-xl bg-black aspect-video object-contain"
                    />
                  ) : (
                    <img src={previewItem.file_url} alt={previewItem.title} className="w-full rounded-xl object-contain max-h-96" />
                  )}

                  <div className="mt-4 flex items-center justify-between">
                    <p className="text-white/30 font-body text-xs">{formatBytes(previewItem.size_bytes)}</p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => copyUrl(previewItem.file_url)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/6 border border-white/10 text-white/50 text-xs font-body hover:text-white hover:bg-white/10 transition-colors"
                      >
                        <Copy className="w-3 h-3" />{t('adminMedia.copyUrl')}
                      </button>
                      <button
                        onClick={() => { setDeleteId(previewItem.id); setPreviewItem(null); }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-body hover:bg-rose-500/20 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />{t('adminMedia.delete')}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Delete confirm */}
      <AnimatePresence>
        {deleteId && (
          <>
            <motion.div className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => !deleting && setDeleteId(null)} />
            <motion.div
              className="fixed inset-0 z-[60] flex items-center justify-center px-4 pointer-events-none"
              initial={{ opacity: 0, scale: 0.95, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
            >
              <div className="pointer-events-auto bg-[#0a0c12] border border-white/10 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-4">
                  <Trash2 className="w-4 h-4 text-rose-400" />
                </div>
                <h3 className="font-heading font-bold text-white text-lg mb-2">{t('adminMedia.deleteTitle')}</h3>
                <p className="text-white/40 font-body text-sm mb-6 leading-relaxed">{t('adminMedia.deleteBody')}</p>
                <div className="flex gap-3">
                  <button onClick={() => setDeleteId(null)} disabled={deleting} className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/50 text-sm font-body hover:text-white/80 hover:border-white/20 transition-colors disabled:opacity-40">{t('adminMedia.cancel')}</button>
                  <button onClick={handleDelete} disabled={deleting} className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold transition-colors disabled:opacity-60 disabled:cursor-wait">
                    {deleting ? t('adminMedia.deleting') : t('adminMedia.deletePermanently')}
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
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
            className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] text-white text-sm font-body font-medium px-5 py-3 rounded-xl shadow-xl whitespace-nowrap ${toastType === 'error' ? 'bg-rose-600' : 'bg-emerald-600'}`}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </AdminShell>
  );
}
