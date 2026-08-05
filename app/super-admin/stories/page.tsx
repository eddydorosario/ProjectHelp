'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useSuperAdminOrg } from '@/components/super-admin/SuperAdminOrgContext';
import type { Story } from '@/lib/types';
import { Plus, Eye, EyeOff, Pencil, X, Check, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';

export default function SuperAdminStories() {
  const { selectedOrg, organizations } = useSuperAdminOrg();
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Story> | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  const orgData = organizations.find(o => o.id === selectedOrg);

  const load = useCallback(async () => {
    if (!selectedOrg) return;
    setLoading(true);
    const { data } = await supabase
      .from('stories')
      .select('*')
      .eq('organization_id', selectedOrg)
      .order('created_at', { ascending: false });
    setStories((data as Story[]) ?? []);
    setLoading(false);
  }, [selectedOrg]);

  useEffect(() => { load(); }, [load]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const openEdit = (story: Story) => {
    setEditing(story);
    setPanelOpen(true);
  };

  const closePanel = () => {
    setPanelOpen(false);
    setEditing(null);
  };

  const handleSave = async () => {
    if (!editing?.id || !selectedOrg) return;
    if (!editing.title?.trim()) {
      showToast('Title is required');
      return;
    }
    setSaving(true);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: updated, error } = await (supabase.from('stories') as any)
      .update({
        title: editing.title.trim(),
        excerpt: editing.excerpt?.trim() ?? null,
        published: editing.published ?? false,
        updated_at: new Date().toISOString(),
      })
      .eq('id', editing.id)
      .eq('organization_id', selectedOrg)
      .select()
      .single();

    setSaving(false);

    if (error || !updated) {
      showToast('Save failed: ' + (error?.message ?? 'unknown error'));
      return;
    }

    showToast('Story updated successfully');
    setStories(prev => prev.map(s => s.id === editing.id ? ({ ...s, ...updated } as Story) : s));
    closePanel();
  };

  const handleTogglePublish = async (story: Story) => {
    if (!selectedOrg) return;
    const newVal = !story.published;
    setStories(prev => prev.map(s => s.id === story.id ? { ...s, published: newVal } : s));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('stories') as any)
      .update({ published: newVal, updated_at: new Date().toISOString() })
      .eq('id', story.id)
      .eq('organization_id', selectedOrg);
  };

  if (!selectedOrg) {
    return (
      <div className="px-5 sm:px-8 py-8">
        <p className="text-white/30 font-body text-sm">Select an organization from the overview first.</p>
      </div>
    );
  }

  return (
    <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-4xl">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="font-heading font-bold text-white text-2xl sm:text-3xl tracking-tight mb-1">
          Stories
        </h1>
        <p className="text-white/38 font-body text-sm">
          {orgData?.name} · {selectedOrg}
        </p>
      </motion.div>

      {loading ? (
        <p className="text-white/30 font-body text-sm">Loading…</p>
      ) : stories.length === 0 ? (
        <p className="text-white/30 font-body text-sm">No stories found for this organization.</p>
      ) : (
        <div className="space-y-2">
          {stories.map(story => (
            <div
              key={story.id}
              className="flex items-center justify-between rounded-xl border border-white/6 bg-white/[0.02] px-4 py-3 hover:bg-white/[0.03] transition-colors"
            >
              <div className="min-w-0 flex-1">
                <p className="text-white/80 font-body text-sm font-medium truncate">{story.title}</p>
                <p className="text-white/30 font-body text-xs mt-0.5">
                  {story.format} · {new Date(story.created_at).toLocaleDateString('en-GB')}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => handleTogglePublish(story)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-body transition-colors ${
                    story.published
                      ? 'text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/15'
                      : 'text-white/40 bg-white/[0.03] hover:bg-white/[0.06]'
                  }`}
                >
                  {story.published ? <><Eye className="w-3 h-3 inline mr-1" />Published</> : <><EyeOff className="w-3 h-3 inline mr-1" />Draft</>}
                </button>
                <button
                  onClick={() => openEdit(story)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-body text-white/60 bg-white/[0.03] hover:bg-white/[0.06] hover:text-white transition-colors"
                >
                  <Pencil className="w-3 h-3 inline mr-1" />Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit panel */}
      <AnimatePresence>
        {panelOpen && editing && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={closePanel}
            />
            <motion.div
              className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-[#080a10] border-l border-white/8 overflow-y-auto"
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-white/6 sticky top-0 bg-[#080a10] z-10">
                <h2 className="font-heading font-semibold text-white text-base">Edit Story</h2>
                <button onClick={closePanel} className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/10 text-white/50 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <label className="block text-xs font-body text-white/40 mb-1.5 tracking-wide uppercase">Title</label>
                  <input
                    type="text"
                    value={editing.title ?? ''}
                    onChange={e => setEditing({ ...editing, title: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-white text-sm font-body focus:border-ember-500/30 focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-body text-white/40 mb-1.5 tracking-wide uppercase">Excerpt</label>
                  <textarea
                    value={editing.excerpt ?? ''}
                    onChange={e => setEditing({ ...editing, excerpt: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-white text-sm font-body focus:border-ember-500/30 focus:outline-none transition-colors resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-body text-white/40 mb-1.5 tracking-wide uppercase">Published</label>
                  <button
                    onClick={() => setEditing({ ...editing, published: !editing.published })}
                    className={`px-4 py-2 rounded-xl text-sm font-body transition-colors ${
                      editing.published
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-white/[0.03] text-white/50 border border-white/10'
                    }`}
                  >
                    {editing.published ? 'Published' : 'Draft (unpublished)'}
                  </button>
                </div>

                <div className="pt-4 border-t border-white/6">
                  <p className="text-xs text-white/30 font-body">
                    Organization: <span className="text-white/50">{selectedOrg}</span>
                  </p>
                  <p className="text-xs text-white/30 font-body mt-1">
                    Created: {editing.created_at ? new Date(editing.created_at).toLocaleString('en-GB') : '—'}
                  </p>
                </div>

                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-ember-600 to-ember-500 hover:from-ember-500 hover:to-ember-400 text-white text-sm font-semibold transition-all duration-200 disabled:opacity-50"
                >
                  {saving ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#11141c] border border-white/10 text-white/80 text-sm font-body shadow-xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
