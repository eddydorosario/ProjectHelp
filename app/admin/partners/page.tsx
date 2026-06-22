'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, X, Globe, ArrowUp, ArrowDown, ExternalLink } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { AdminInput, AdminField } from '@/components/admin/AdminField';
import { createClient } from '@supabase/supabase-js';

// Untyped client for partners table (not yet in generated types)
const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

interface Partner {
  id: string;
  name: string;
  logo_url: string;
  website_url: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

type PartnerDraft = Omit<Partner, 'id' | 'created_at'>;

const EMPTY_DRAFT: PartnerDraft = {
  name: '',
  logo_url: '',
  website_url: '',
  is_active: true,
  sort_order: 0,
};

export default function PartnersAdminPage() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Partner | null>(null);
  const [draft, setDraft] = useState<PartnerDraft>(EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState(false);

  const fetchPartners = useCallback(async () => {
    setLoading(true);
    const { data } = await db
      .from('partners')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });
    setPartners((data as Partner[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchPartners(); }, [fetchPartners]);

  function openNew() {
    const nextOrder = partners.length > 0 ? Math.max(...partners.map(p => p.sort_order)) + 10 : 0;
    setDraft({ ...EMPTY_DRAFT, sort_order: nextOrder });
    setEditTarget(null);
    setPreviewError(false);
    setModalOpen(true);
  }

  function openEdit(p: Partner) {
    setDraft({ name: p.name, logo_url: p.logo_url, website_url: p.website_url ?? '', is_active: p.is_active, sort_order: p.sort_order });
    setEditTarget(p);
    setPreviewError(false);
    setModalOpen(true);
  }

  function closeModal() { setModalOpen(false); setEditTarget(null); }

  async function submit() {
    if (!draft.name.trim() || !draft.logo_url.trim()) return;
    setSaving(true);
    const payload = {
      name: draft.name.trim(),
      logo_url: draft.logo_url.trim(),
      website_url: draft.website_url?.trim() || null,
      is_active: draft.is_active,
      sort_order: draft.sort_order,
    };
    if (editTarget) {
      await db.from('partners').update(payload).eq('id', editTarget.id);
    } else {
      await db.from('partners').insert(payload);
    }
    setSaving(false);
    closeModal();
    fetchPartners();
  }

  async function toggleActive(p: Partner) {
    await db.from('partners').update({ is_active: !p.is_active }).eq('id', p.id);
    setPartners(prev => prev.map(x => x.id === p.id ? { ...x, is_active: !x.is_active } : x));
  }

  async function moveOrder(p: Partner, dir: 'up' | 'down') {
    const sorted = [...partners].sort((a, b) => a.sort_order - b.sort_order);
    const idx = sorted.findIndex(x => x.id === p.id);
    const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= sorted.length) return;
    const other = sorted[swapIdx];
    await Promise.all([
      db.from('partners').update({ sort_order: other.sort_order }).eq('id', p.id),
      db.from('partners').update({ sort_order: p.sort_order }).eq('id', other.id),
    ]);
    fetchPartners();
  }

  async function doDelete() {
    if (!deleteId) return;
    await db.from('partners').delete().eq('id', deleteId);
    setDeleteId(null);
    fetchPartners();
  }

  const sorted = [...partners].sort((a, b) => a.sort_order - b.sort_order);

  return (
    <AdminShell>
      <div className="p-6 sm:p-8 max-w-5xl mx-auto space-y-6">
        <AdminPageHeader
          title="Partners & Supporters"
          description="Beheer de partners die op de homepage worden getoond."
          action={
            <button
              onClick={openNew}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-help-600 hover:bg-help-500 text-white text-sm font-medium font-body transition-colors"
            >
              <Plus className="w-4 h-4" />
              Nieuw partner
            </button>
          }
        />

        <AdminCard>
          {loading ? (
            <div className="py-12 text-center text-white/35 font-body text-sm">Laden…</div>
          ) : sorted.length === 0 ? (
            <div className="py-12 text-center text-white/35 font-body text-sm">
              Nog geen partners. Voeg er een toe via &quot;Nieuw partner&quot;.
            </div>
          ) : (
            <div className="divide-y divide-white/[0.05]">
              {sorted.map((p, i) => (
                <motion.div
                  key={p.id}
                  className="flex items-center gap-4 px-4 py-4 group hover:bg-white/[0.02] transition-colors"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: i * 0.04 }}
                >
                  {/* Logo preview */}
                  <div className="w-16 h-10 flex-shrink-0 rounded-lg border border-white/[0.07] bg-white/[0.03] flex items-center justify-center overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.logo_url}
                      alt={p.name}
                      className="max-h-8 max-w-[56px] w-auto h-auto object-contain opacity-70"
                      onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-white/85 font-body truncate">{p.name}</span>
                      {!p.is_active && (
                        <span className="text-[10px] font-semibold tracking-wide uppercase px-1.5 py-0.5 rounded-md bg-white/[0.05] text-white/30 font-body">
                          inactief
                        </span>
                      )}
                    </div>
                    {p.website_url && (
                      <a
                        href={p.website_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs text-white/35 hover:text-help-400 font-body transition-colors mt-0.5 truncate"
                      >
                        <Globe className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate">{p.website_url}</span>
                        <ExternalLink className="w-2.5 h-2.5 flex-shrink-0" />
                      </a>
                    )}
                  </div>

                  {/* Sort order controls */}
                  <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => moveOrder(p, 'up')}
                      disabled={i === 0}
                      className="w-6 h-6 flex items-center justify-center rounded text-white/30 hover:text-white/70 hover:bg-white/[0.06] disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => moveOrder(p, 'down')}
                      disabled={i === sorted.length - 1}
                      className="w-6 h-6 flex items-center justify-center rounded text-white/30 hover:text-white/70 hover:bg-white/[0.06] disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    {/* Active toggle */}
                    <button
                      onClick={() => toggleActive(p)}
                      className={`relative w-9 h-5 rounded-full border transition-all duration-200 flex-shrink-0 ${
                        p.is_active
                          ? 'bg-help-600 border-help-500'
                          : 'bg-white/[0.06] border-white/[0.1]'
                      }`}
                      title={p.is_active ? 'Zet inactief' : 'Zet actief'}
                    >
                      <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-all duration-200 ${p.is_active ? 'left-[18px]' : 'left-0.5'}`} />
                    </button>

                    <button
                      onClick={() => openEdit(p)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/[0.08] text-white/40 hover:text-white/80 hover:border-white/20 hover:bg-white/[0.04] transition-all"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteId(p.id)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/[0.08] text-white/30 hover:text-red-400 hover:border-red-500/30 hover:bg-red-500/[0.06] transition-all"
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

      {/* Create / Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <Modal title={editTarget ? 'Partner bewerken' : 'Nieuw partner'} onClose={closeModal}>
            <AdminField label="Naam">
              <AdminInput
                value={draft.name}
                onChange={e => setDraft(d => ({ ...d, name: e.target.value }))}
                placeholder="Bijv. Gemeente Amsterdam"
              />
            </AdminField>

            <AdminField label="Logo URL">
              <AdminInput
                value={draft.logo_url}
                onChange={e => { setPreviewError(false); setDraft(d => ({ ...d, logo_url: e.target.value })); }}
                placeholder="https://example.com/logo.png"
              />
              {draft.logo_url.trim() && (
                <div className="mt-2 flex items-center gap-3 p-3 rounded-xl border border-white/[0.07] bg-white/[0.03]">
                  {!previewError ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={draft.logo_url}
                      alt="preview"
                      className="max-h-10 max-w-[100px] object-contain opacity-80"
                      onError={() => setPreviewError(true)}
                    />
                  ) : (
                    <span className="text-xs text-red-400/70 font-body">Logo kon niet geladen worden.</span>
                  )}
                </div>
              )}
            </AdminField>

            <AdminField label="Website URL" hint="Optioneel — partner opent in nieuwe tab">
              <AdminInput
                value={draft.website_url ?? ''}
                onChange={e => setDraft(d => ({ ...d, website_url: e.target.value }))}
                placeholder="https://example.com"
              />
            </AdminField>

            <AdminField label="Volgorde (sort_order)" hint="Lagere waarde = eerder weergegeven">
              <AdminInput
                type="number"
                value={draft.sort_order}
                onChange={e => setDraft(d => ({ ...d, sort_order: parseInt(e.target.value) || 0 }))}
              />
            </AdminField>

            <div className="flex items-center justify-between py-1">
              <span className="text-sm text-white/55 font-body">Actief</span>
              <button
                onClick={() => setDraft(d => ({ ...d, is_active: !d.is_active }))}
                className={`relative w-9 h-5 rounded-full border transition-all duration-200 ${
                  draft.is_active ? 'bg-help-600 border-help-500' : 'bg-white/[0.06] border-white/[0.1]'
                }`}
              >
                <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-all duration-200 ${draft.is_active ? 'left-[18px]' : 'left-0.5'}`} />
              </button>
            </div>

            <div className="flex gap-3 pt-2 mt-2 border-t border-white/[0.07]">
              <button
                onClick={closeModal}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium font-body text-white/50 border border-white/[0.08] hover:text-white/80 hover:border-white/20 transition-all"
              >
                Annuleer
              </button>
              <button
                onClick={submit}
                disabled={!draft.name.trim() || !draft.logo_url.trim() || saving}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium font-body bg-help-600 hover:bg-help-500 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-all"
              >
                {saving ? 'Opslaan…' : editTarget ? 'Opslaan' : 'Toevoegen'}
              </button>
            </div>
          </Modal>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteId && (
          <Modal title="Partner verwijderen?" onClose={() => setDeleteId(null)}>
            <p className="text-sm text-white/50 font-body mb-6">Dit kan niet ongedaan worden gemaakt.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium font-body text-white/50 border border-white/[0.08] hover:text-white/80 transition-all"
              >
                Annuleer
              </button>
              <button
                onClick={doDelete}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium font-body bg-red-600 hover:bg-red-500 text-white transition-all"
              >
                Verwijderen
              </button>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </AdminShell>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <>
      <motion.div
        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      >
        <motion.div
          className="w-full max-w-md bg-[#0c0f18] border border-white/[0.08] rounded-2xl shadow-2xl p-6 space-y-4"
          initial={{ scale: 0.95, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 12 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          onClick={e => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-base font-semibold text-white font-heading">{title}</h2>
            <button
              onClick={onClose}
              className="w-7 h-7 flex items-center justify-center rounded-lg border border-white/[0.08] text-white/40 hover:text-white/80 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {children}
        </motion.div>
      </motion.div>
    </>
  );
}
