'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check, X, Trash2, Pencil, Star, StarOff, Plus,
  Heart, Eye, EyeOff, RefreshCw, Loader as Loader2,
  Image as ImageIcon, Upload, ChevronDown, ChevronUp,
  Sparkles,
} from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { AdminInput, AdminField } from '@/components/admin/AdminField';
import { createClient } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';

const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

type Status = 'pending' | 'approved' | 'rejected';

interface Post {
  id: string;
  author_name: string;
  organization: string | null;
  message: string;
  image_url: string | null;
  status: Status;
  likes_count: number;
  is_featured: boolean;
  source_type: string;
  category: string;
  created_at: string;
}

interface PostDraft {
  author_name: string;
  organization: string;
  message: string;
  image_url: string;
  status: Status;
  is_featured: boolean;
  source_type: string;
  category: string;
}

const EMPTY_DRAFT: PostDraft = {
  author_name: '',
  organization: '',
  message: '',
  image_url: '',
  status: 'approved',
  is_featured: false,
  source_type: 'internal',
  category: 'hoop',
};

type TabKey = 'pending' | 'approved' | 'rejected';

function formatDate(iso: string) {
  try { return new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(iso)); }
  catch { return iso; }
}

export default function HelpWallAdminPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>('pending');
  const [modalPost, setModalPost] = useState<Post | null>(null);
  const [newModal, setNewModal] = useState(false);
  const [draft, setDraft] = useState<PostDraft>(EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    const { data } = await db
      .from('help_wall_posts')
      .select('*')
      .order('created_at', { ascending: false });
    setPosts((data as Post[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const byStatus = (s: Status) => posts.filter(p => p.status === s);

  async function setStatus(id: string, status: Status) {
    await db.from('help_wall_posts').update({ status }).eq('id', id);
    setPosts(prev => prev.map(p => p.id === id ? { ...p, status } : p));
  }

  async function toggleFeatured(post: Post) {
    // Unfeature all others first, then feature this one (or toggle off)
    if (!post.is_featured) {
      await db.from('help_wall_posts').update({ is_featured: false }).neq('id', post.id);
      await db.from('help_wall_posts').update({ is_featured: true }).eq('id', post.id);
      setPosts(prev => prev.map(p => ({ ...p, is_featured: p.id === post.id })));
    } else {
      await db.from('help_wall_posts').update({ is_featured: false }).eq('id', post.id);
      setPosts(prev => prev.map(p => p.id === post.id ? { ...p, is_featured: false } : p));
    }
  }

  async function doDelete() {
    if (!deleteId) return;
    await db.from('help_wall_posts').delete().eq('id', deleteId);
    setPosts(prev => prev.filter(p => p.id !== deleteId));
    setDeleteId(null);
  }

  function openEdit(post: Post) {
    setDraft({
      author_name: post.author_name,
      organization: post.organization ?? '',
      message: post.message,
      image_url: post.image_url ?? '',
      status: post.status,
      is_featured: post.is_featured,
      source_type: post.source_type,
      category: post.category ?? 'hoop',
    });
    setModalPost(post);
    setUploadError('');
  }

  async function uploadImage(file: File) {
    if (file.size > 8 * 1024 * 1024) { setUploadError('Max 8 MB'); return; }
    setUploadError('');
    setUploading(true);
    const ext = file.name.split('.').pop() ?? 'jpg';
    const fn = `uploads/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from('helpwall').upload(fn, file, { upsert: false, contentType: file.type });
    if (error) { setUploadError('Upload mislukt.'); setUploading(false); return; }
    const { data } = supabase.storage.from('helpwall').getPublicUrl(fn);
    setDraft(d => ({ ...d, image_url: data.publicUrl }));
    setUploading(false);
  }

  async function saveEdit() {
    if (!modalPost || !draft.author_name.trim() || !draft.message.trim()) return;
    setSaving(true);
    const payload = {
      author_name: draft.author_name.trim(),
      organization: draft.organization.trim() || null,
      message: draft.message.trim(),
      image_url: draft.image_url || null,
      status: draft.status,
      is_featured: draft.is_featured,
      category: draft.category,
    };
    if (draft.is_featured) {
      await db.from('help_wall_posts').update({ is_featured: false }).neq('id', modalPost.id);
    }
    await db.from('help_wall_posts').update(payload).eq('id', modalPost.id);
    setSaving(false);
    setModalPost(null);
    fetchPosts();
  }

  async function saveNew() {
    if (!draft.author_name.trim() || !draft.message.trim()) return;
    setSaving(true);
    if (draft.is_featured) {
      await db.from('help_wall_posts').update({ is_featured: false });
    }
    await db.from('help_wall_posts').insert({
      author_name: draft.author_name.trim(),
      organization: draft.organization.trim() || null,
      message: draft.message.trim(),
      image_url: draft.image_url || null,
      status: draft.status,
      is_featured: draft.is_featured,
      source_type: 'internal',
      category: draft.category,
    });
    setSaving(false);
    setNewModal(false);
    fetchPosts();
  }

  const TABS: { key: TabKey; label: string; color: string }[] = [
    { key: 'pending', label: 'In behandeling', color: 'text-amber-400' },
    { key: 'approved', label: 'Goedgekeurd', color: 'text-green-400' },
    { key: 'rejected', label: 'Afgewezen', color: 'text-red-400' },
  ];

  const visiblePosts = byStatus(activeTab);

  return (
    <AdminShell>
      <div className="p-6 sm:p-8 max-w-5xl mx-auto space-y-6">
        <AdminPageHeader
          title="Help Wall"
          description="Beheer ingezonden boodschappen voor de Help Wall."
          action={
            <div className="flex items-center gap-2">
              <Link
                href="/admin/helpwall/creator"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/[0.09] text-white/55 hover:text-white/85 hover:border-white/20 text-sm font-medium font-body transition-all"
              >
                <Sparkles className="w-4 h-4" />
                Open Creator
              </Link>
              <button
                onClick={() => { setDraft(EMPTY_DRAFT); setNewModal(true); setUploadError(''); }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-help-600 hover:bg-help-500 text-white text-sm font-medium font-body transition-colors"
              >
                <Plus className="w-4 h-4" />
                Nieuwe boodschap
              </button>
            </div>
          }
        />

        {/* Tabs */}
        <div className="flex gap-1 p-1 rounded-xl bg-white/[0.03] border border-white/[0.06] w-fit">
          {TABS.map(tab => {
            const count = byStatus(tab.key).length;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium font-body transition-all ${
                  active ? 'bg-white/[0.07] text-white border border-white/[0.08]' : 'text-white/40 hover:text-white/70'
                }`}
              >
                {tab.label}
                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${active ? tab.color + ' bg-white/[0.06]' : 'text-white/20'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Posts list */}
        <AdminCard>
          {loading ? (
            <div className="py-12 text-center text-white/30 font-body text-sm flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" /> Laden…
            </div>
          ) : visiblePosts.length === 0 ? (
            <div className="py-12 text-center text-white/25 font-body text-sm">
              {activeTab === 'pending' ? 'Geen nieuwe inzendingen.' : activeTab === 'approved' ? 'Geen goedgekeurde boodschappen.' : 'Geen afgewezen boodschappen.'}
            </div>
          ) : (
            <div className="divide-y divide-white/[0.05]">
              {visiblePosts.map((post, i) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: i * 0.03 }}
                  className="flex items-start gap-4 px-4 py-4 group hover:bg-white/[0.02] transition-colors"
                >
                  {/* Image thumb */}
                  {post.image_url ? (
                    <div className="w-14 h-14 flex-shrink-0 rounded-lg overflow-hidden border border-white/[0.07] bg-white/[0.03]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={post.image_url} alt="" className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className="w-14 h-14 flex-shrink-0 rounded-lg border border-white/[0.06] bg-white/[0.02] flex items-center justify-center">
                      <ImageIcon className="w-5 h-5 text-white/15" />
                    </div>
                  )}

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-medium text-white/80 font-body">{post.author_name}</span>
                      {post.organization && <span className="text-xs text-white/30 font-body">· {post.organization}</span>}
                      {post.is_featured && <Star className="w-3 h-3 text-help-400 fill-help-400 flex-shrink-0" />}
                    </div>
                    <p className="text-xs text-white/45 font-body line-clamp-2">{post.message}</p>
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="text-[10px] text-white/20 font-body">{formatDate(post.created_at)}</span>
                      <span className="flex items-center gap-0.5 text-[10px] text-white/25 font-body">
                        <Heart className="w-2.5 h-2.5" /> {post.likes_count}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    {post.status === 'pending' && (
                      <>
                        <button
                          onClick={() => setStatus(post.id, 'approved')}
                          title="Goedkeuren"
                          className="w-7 h-7 flex items-center justify-center rounded-lg border border-green-500/20 text-green-400/50 hover:text-green-400 hover:border-green-500/40 hover:bg-green-500/[0.07] transition-all"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setStatus(post.id, 'rejected')}
                          title="Afwijzen"
                          className="w-7 h-7 flex items-center justify-center rounded-lg border border-red-500/20 text-red-400/50 hover:text-red-400 hover:border-red-500/40 hover:bg-red-500/[0.07] transition-all"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                    {post.status === 'approved' && (
                      <>
                        <button
                          onClick={() => toggleFeatured(post)}
                          title={post.is_featured ? 'Uitlichten ongedaan' : 'Uitlichten'}
                          className={`w-7 h-7 flex items-center justify-center rounded-lg border transition-all ${
                            post.is_featured
                              ? 'border-help-500/40 text-help-400 bg-help-500/[0.08]'
                              : 'border-white/[0.07] text-white/25 hover:text-help-400 hover:border-help-500/30'
                          }`}
                        >
                          {post.is_featured ? <StarOff className="w-3.5 h-3.5" /> : <Star className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => setStatus(post.id, 'rejected')}
                          title="Verbergen"
                          className="w-7 h-7 flex items-center justify-center rounded-lg border border-white/[0.07] text-white/25 hover:text-amber-400 hover:border-amber-500/30 transition-all"
                        >
                          <EyeOff className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                    {post.status === 'rejected' && (
                      <button
                        onClick={() => setStatus(post.id, 'approved')}
                        title="Toch goedkeuren"
                        className="w-7 h-7 flex items-center justify-center rounded-lg border border-green-500/20 text-green-400/50 hover:text-green-400 hover:border-green-500/40 transition-all"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() => openEdit(post)}
                      title="Bewerken"
                      className="w-7 h-7 flex items-center justify-center rounded-lg border border-white/[0.07] text-white/25 hover:text-white/70 hover:border-white/20 transition-all"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteId(post.id)}
                      title="Verwijderen"
                      className="w-7 h-7 flex items-center justify-center rounded-lg border border-white/[0.07] text-white/25 hover:text-red-400 hover:border-red-500/30 hover:bg-red-500/[0.06] transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </AdminCard>
      </div>

      {/* Edit / New Modal */}
      <AnimatePresence>
        {(modalPost || newModal) && (
          <PostModal
            title={newModal ? 'Nieuwe boodschap' : 'Boodschap bewerken'}
            draft={draft}
            setDraft={setDraft}
            saving={saving}
            uploading={uploading}
            uploadError={uploadError}
            onUpload={uploadImage}
            onSave={newModal ? saveNew : saveEdit}
            onClose={() => { setModalPost(null); setNewModal(false); }}
            isNew={newModal}
          />
        )}
      </AnimatePresence>

      {/* Delete confirm */}
      <AnimatePresence>
        {deleteId && (
          <SimpleModal title="Boodschap verwijderen?" onClose={() => setDeleteId(null)}>
            <p className="text-sm text-white/45 font-body mb-6">Dit kan niet ongedaan worden gemaakt.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 rounded-xl text-sm font-body text-white/50 border border-white/[0.08] hover:text-white/80 transition-all">Annuleer</button>
              <button onClick={doDelete} className="flex-1 py-2.5 rounded-xl text-sm font-body bg-red-600 hover:bg-red-500 text-white transition-all">Verwijderen</button>
            </div>
          </SimpleModal>
        )}
      </AnimatePresence>
    </AdminShell>
  );
}

// ─── Post form modal ──────────────────────────────────────────

function PostModal({
  title, draft, setDraft, saving, uploading, uploadError,
  onUpload, onSave, onClose, isNew,
}: {
  title: string;
  draft: PostDraft;
  setDraft: React.Dispatch<React.SetStateAction<PostDraft>>;
  saving: boolean;
  uploading: boolean;
  uploadError: string;
  onUpload: (file: File) => void;
  onSave: () => void;
  onClose: () => void;
  isNew: boolean;
}) {
  const fileRef = React.useRef<HTMLInputElement>(null);

  return (
    <SimpleModal title={title} onClose={onClose}>
      <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
        <AdminField label="Naam">
          <AdminInput value={draft.author_name} onChange={e => setDraft(d => ({ ...d, author_name: e.target.value }))} placeholder="Naam" />
        </AdminField>
        <AdminField label="Organisatie" hint="Optioneel">
          <AdminInput value={draft.organization} onChange={e => setDraft(d => ({ ...d, organization: e.target.value }))} placeholder="Organisatie" />
        </AdminField>
        <AdminField label="Boodschap">
          <textarea
            value={draft.message}
            onChange={e => setDraft(d => ({ ...d, message: e.target.value }))}
            rows={4}
            placeholder="Boodschap..."
            className="w-full px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 placeholder-white/20 font-body text-sm outline-none focus:border-help-500/40 transition-all resize-none"
          />
        </AdminField>

        {/* Image */}
        <div>
          <label className="block text-xs font-medium text-white/45 font-body tracking-wide uppercase mb-1.5">Afbeelding</label>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && onUpload(e.target.files[0])} />
          {draft.image_url ? (
            <div className="relative rounded-xl overflow-hidden aspect-video border border-white/10 group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={draft.image_url} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                <button type="button" onClick={() => fileRef.current?.click()} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 text-white text-xs font-body"><Upload className="w-3 h-3" /> Vervangen</button>
                <button type="button" onClick={() => setDraft(d => ({ ...d, image_url: '' }))} className="w-8 h-8 rounded-lg bg-rose-500/20 flex items-center justify-center text-rose-400"><X className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading}
              className="w-full h-20 rounded-xl border-2 border-dashed border-white/[0.1] flex items-center justify-center gap-2 text-white/30 hover:text-white/60 hover:border-white/20 transition-all text-xs font-body">
              {uploading ? <><Loader2 className="w-4 h-4 animate-spin" /> Uploaden…</> : <><Upload className="w-4 h-4" /> Afbeelding uploaden</>}
            </button>
          )}
          {uploadError && <p className="text-red-400/80 text-xs font-body mt-1">{uploadError}</p>}
        </div>

        {/* Category */}
        <AdminField label="Categorie">
          <select
            value={draft.category}
            onChange={e => setDraft(d => ({ ...d, category: e.target.value }))}
            className="w-full px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 font-body text-sm outline-none focus:border-help-500/40 transition-all"
          >
            <option value="hoop" className="bg-[#0c0f18]">Hoop</option>
            <option value="motivatie" className="bg-[#0c0f18]">Motivatie</option>
            <option value="rust" className="bg-[#0c0f18]">Rust</option>
            <option value="doorzetten" className="bg-[#0c0f18]">Doorzetten</option>
            <option value="partners" className="bg-[#0c0f18]">Partners</option>
          </select>
        </AdminField>

        {/* Status */}
        <AdminField label="Status">
          <select
            value={draft.status}
            onChange={e => setDraft(d => ({ ...d, status: e.target.value as Status }))}
            className="w-full px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 font-body text-sm outline-none focus:border-help-500/40 transition-all"
          >
            <option value="pending" className="bg-[#0c0f18]">In behandeling</option>
            <option value="approved" className="bg-[#0c0f18]">Goedgekeurd</option>
            <option value="rejected" className="bg-[#0c0f18]">Afgewezen</option>
          </select>
        </AdminField>

        {/* Featured */}
        <div className="flex items-center justify-between py-1">
          <span className="text-sm text-white/50 font-body">Uitgelicht (featured)</span>
          <button
            type="button"
            onClick={() => setDraft(d => ({ ...d, is_featured: !d.is_featured }))}
            className={`relative w-9 h-5 rounded-full border transition-all duration-200 ${draft.is_featured ? 'bg-help-600 border-help-500' : 'bg-white/[0.06] border-white/[0.1]'}`}
          >
            <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-all duration-200 ${draft.is_featured ? 'left-[18px]' : 'left-0.5'}`} />
          </button>
        </div>
      </div>

      <div className="flex gap-3 pt-3 mt-3 border-t border-white/[0.06]">
        <button onClick={onClose} className="flex-1 py-2.5 rounded-xl text-sm font-body text-white/45 border border-white/[0.08] hover:text-white/80 transition-all">Annuleer</button>
        <button
          onClick={onSave}
          disabled={!draft.author_name.trim() || !draft.message.trim() || saving || uploading}
          className="flex-1 py-2.5 rounded-xl text-sm font-body bg-help-600 hover:bg-help-500 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-all"
        >
          {saving ? 'Opslaan…' : isNew ? 'Toevoegen' : 'Opslaan'}
        </button>
      </div>
    </SimpleModal>
  );
}

// Need React import for useRef in the modal component
import React from 'react';

function SimpleModal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <>
      <motion.div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <motion.div
          className="w-full max-w-md bg-[#0c0f18] border border-white/[0.08] rounded-2xl shadow-2xl p-6 space-y-4"
          initial={{ scale: 0.95, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 12 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          onClick={e => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-base font-semibold text-white font-heading">{title}</h2>
            <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-lg border border-white/[0.08] text-white/40 hover:text-white/80 transition-colors">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {children}
        </motion.div>
      </motion.div>
    </>
  );
}
