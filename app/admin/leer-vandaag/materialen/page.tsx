'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { AdminInput, AdminTextarea, AdminSelect, AdminDivider } from '@/components/admin/AdminField';
import { supabase } from '@/lib/supabase';
import {
  Plus, Pencil, Trash2, X, Check, Package, Eye, EyeOff,
  ChevronUp, ChevronDown, TrendingUp, History,
} from 'lucide-react';

interface Material {
  id: string;
  name: string;
  category: string;
  description: string | null;
  quantity_needed: number;
  quantity_received: number;
  image_url: string | null;
  priority: number;
  sort_order: number;
  active: boolean;
  created_at: string;
  updated_at: string;
}

interface Transaction {
  id: string;
  material_id: string;
  transaction_type: string;
  quantity: number;
  offer_id: string | null;
  source_name: string | null;
  notes: string | null;
  created_at: string;
}

const CATEGORIES = [
  { value: 'techniek', label: 'Techniek' },
  { value: 'meubilair', label: 'Meubilair' },
  { value: 'lesmateriaal', label: 'Lesmateriaal' },
];

const CATEGORY_LABELS: Record<string, string> = {
  techniek: 'Techniek',
  meubilair: 'Meubilair',
  lesmateriaal: 'Lesmateriaal',
};

function statusOf(m: Material): 'needed' | 'almost_complete' | 'complete' {
  if (m.quantity_received >= m.quantity_needed) return 'complete';
  if (m.quantity_needed > 0 && m.quantity_received / m.quantity_needed >= 0.75) return 'almost_complete';
  return 'needed';
}

function emptyMaterial(): Partial<Material> {
  return {
    name: '', category: 'techniek', description: '', quantity_needed: 0,
    quantity_received: 0, image_url: '', priority: 0, sort_order: 0, active: true,
  };
}

function PanelSection({
  id, label, icon: Icon, children, sections, toggleSection,
}: {
  id: string;
  label: string;
  icon: React.ElementType;
  children: React.ReactNode;
  sections: Record<string, boolean>;
  toggleSection: (k: string) => void;
}) {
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
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
            <div className="space-y-4 pb-2">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function LeerVandaagMaterialen() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  const [editing, setEditing] = useState<Partial<Material> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [receipt, setReceipt] = useState({ material_id: '', quantity: '', source_name: '', notes: '' });
  const [receiptSaving, setReceiptSaving] = useState(false);
  const [historyFor, setHistoryFor] = useState<Material | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [sections, setSections] = useState<Record<string, boolean>>({ basis: true, voorraad: true });
  const toggleSection = (k: string) => setSections(s => ({ ...s, [k]: !s[k] }));

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast(msg); setToastType(type); setTimeout(() => setToast(''), 4000);
  };

  const load = useCallback(async () => {
    setLoading(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase.from('leer_vandaag_materials') as any)
      .select('*').order('category', { ascending: true }).order('sort_order', { ascending: true }).order('name', { ascending: true });
    setMaterials((data as Material[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const openNew = () => { setEditing(emptyMaterial()); setPanelOpen(true); };
  const openEdit = (m: Material) => { setEditing({ ...m }); setPanelOpen(true); };
  const closePanel = () => { setPanelOpen(false); setEditing(null); };
  const set = (patch: Partial<Material>) => setEditing(e => e ? { ...e, ...patch } : e);

  const handleSave = async () => {
    if (!editing?.name?.trim()) { showToast('Naam is verplicht', 'error'); return; }
    if (!editing.category) { showToast('Categorie is verplicht', 'error'); return; }
    setSaving(true);
    const payload = {
      name: editing.name.trim(),
      category: editing.category,
      description: editing.description?.trim() || null,
      quantity_needed: editing.quantity_needed ?? 0,
      quantity_received: editing.quantity_received ?? 0,
      image_url: editing.image_url?.trim() || null,
      priority: editing.priority ?? 0,
      sort_order: editing.sort_order ?? 0,
      active: editing.active ?? true,
    };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const table = supabase.from('leer_vandaag_materials') as any;
    if (!editing.id) {
      const { error } = await table.insert(payload);
      if (error) { setSaving(false); showToast('Opslaan mislukt', 'error'); return; }
    } else {
      const { error } = await table.update(payload).eq('id', editing.id);
      if (error) { setSaving(false); showToast('Opslaan mislukt', 'error'); return; }
    }
    setSaving(false);
    showToast(editing.id ? 'Materiaal bijgewerkt' : 'Materiaal toegevoegd');
    closePanel(); load();
  };

  const handleToggleActive = async (m: Material) => {
    setMaterials(prev => prev.map(x => x.id === m.id ? { ...x, active: !x.active } : x));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('leer_vandaag_materials') as any).update({ active: !m.active }).eq('id', m.id);
    if (error) {
      setMaterials(prev => prev.map(x => x.id === m.id ? { ...x, active: m.active } : x));
      showToast('Update mislukt', 'error');
    } else {
      showToast(m.active ? 'Inactief gemaakt' : 'Actief gemaakt');
    }
  };

  const handleDelete = async () => {
    if (!deleteId || deleting) return;
    setDeleting(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('leer_vandaag_materials') as any).delete().eq('id', deleteId);
    setDeleting(false);
    if (error) { showToast('Verwijderen mislukt', 'error'); return; }
    setDeleteId(null);
    showToast('Materiaal verwijderd');
    load();
  };

  const openReceipt = () => {
    setReceipt({ material_id: '', quantity: '', source_name: '', notes: '' });
    setReceiptOpen(true);
  };

  const handleReceipt = async () => {
    if (!receipt.material_id || !receipt.quantity) { showToast('Kies een materiaal en aantal', 'error'); return; }
    const qty = parseInt(receipt.quantity, 10);
    if (isNaN(qty) || qty <= 0) { showToast('Aantal moet groter dan 0 zijn', 'error'); return; }
    setReceiptSaving(true);
    const mat = materials.find(m => m.id === receipt.material_id);
    if (!mat) { setReceiptSaving(false); showToast('Materiaal niet gevonden', 'error'); return; }
    const newReceived = mat.quantity_received + qty;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: updateError } = await (supabase.from('leer_vandaag_materials') as any)
      .update({ quantity_received: newReceived }).eq('id', receipt.material_id);
    if (updateError) { setReceiptSaving(false); showToast('Opslaan mislukt', 'error'); return; }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('leer_vandaag_material_transactions') as any).insert({
      material_id: receipt.material_id,
      transaction_type: 'received',
      quantity: qty,
      source_name: receipt.source_name.trim() || null,
      notes: receipt.notes.trim() || null,
    });
    setReceiptSaving(false);
    setReceiptOpen(false);
    showToast(`${qty} ontvangen geregistreerd voor ${mat.name}`);
    load();
  };

  const openHistory = async (m: Material) => {
    setHistoryFor(m);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase.from('leer_vandaag_material_transactions') as any)
      .select('*').eq('material_id', m.id).order('created_at', { ascending: false }).limit(20);
    setTransactions((data as Transaction[]) ?? []);
  };

  // Group by category
  const byCategory = materials.reduce<Record<string, Material[]>>((acc, m) => {
    (acc[m.category] ??= []).push(m);
    return acc;
  }, {});

  return (
    <AdminShell>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-5xl">
        <AdminPageHeader
          title="Materialen"
          description="Beheer de materiaalwensen voor Leer Vandaag"
          action={
            <div className="flex items-center gap-2">
              <button onClick={openReceipt} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600/80 hover:bg-emerald-600 text-white text-sm font-semibold transition-all">
                <TrendingUp className="w-4 h-4" />Ontvangst registreren
              </button>
              <button onClick={openNew} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-700 to-teal-600 hover:from-teal-600 hover:to-teal-500 text-white text-sm font-semibold transition-all">
                <Plus className="w-4 h-4" />Nieuw
              </button>
            </div>
          }
        />

        {loading ? (
          <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-16 rounded-2xl bg-white/[0.03] animate-pulse border border-white/6" />)}</div>
        ) : materials.length === 0 ? (
          <AdminCard>
            <div className="flex flex-col items-center py-12 text-center">
              <Package className="w-10 h-10 text-white/12 mb-4" />
              <p className="text-white/30 font-body text-sm">Nog geen materialen toegevoegd.</p>
            </div>
          </AdminCard>
        ) : (
          <div className="space-y-6">
            {CATEGORIES.map(cat => {
              const items = byCategory[cat.value];
              if (!items?.length) return null;
              return (
                <div key={cat.value}>
                  <div className="flex items-center gap-3 mb-3">
                    <h3 className="font-heading font-semibold text-white/60 text-xs tracking-wide uppercase">{cat.label}</h3>
                    <div className="h-px flex-1 bg-white/5" />
                  </div>
                  <div className="space-y-2">
                    {items.map((m, i) => {
                      const remaining = Math.max(0, m.quantity_needed - m.quantity_received);
                      const pct = m.quantity_needed > 0 ? Math.min(100, Math.round((m.quantity_received / m.quantity_needed) * 100)) : 0;
                      const st = statusOf(m);
                      const isComplete = st === 'complete';
                      return (
                        <motion.div key={m.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                          className={`flex items-center gap-3 p-4 rounded-2xl border bg-white/[0.025] hover:bg-white/[0.04] transition-colors group ${isComplete ? 'border-teal-500/15 opacity-60' : 'border-white/7'}`}>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1.5">
                              <p className="font-heading font-semibold text-white text-sm truncate">{m.name}</p>
                              {isComplete && <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-teal-500/15 text-teal-400 font-body">Compleet</span>}
                              {!m.active && <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-white/6 text-white/30 font-body">Inactief</span>}
                              {m.priority > 0 && <span className="text-[10px] text-ember-400/50 font-body">P{m.priority}</span>}
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="flex-1 h-1.5 rounded-full bg-white/[0.06] overflow-hidden max-w-xs">
                                <div className={`h-full rounded-full ${isComplete ? 'bg-gradient-to-r from-teal-600 to-teal-400' : 'bg-gradient-to-r from-ember-600 to-ember-400'}`} style={{ width: `${pct}%` }} />
                              </div>
                              <span className="text-xs text-white/35 font-body whitespace-nowrap">{m.quantity_received}/{m.quantity_needed}</span>
                              {!isComplete && <span className="text-xs text-ember-400/60 font-body whitespace-nowrap">Nog {remaining}</span>}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                            <button onClick={() => openHistory(m)} title="Geschiedenis" className="w-8 h-8 rounded-lg flex items-center justify-center text-white/30 hover:text-teal-400 hover:bg-teal-500/8 transition-colors">
                              <History className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => handleToggleActive(m)} title={m.active ? 'Deactiveren' : 'Activeren'} className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white/80 hover:bg-white/6 transition-colors">
                              {m.active ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            </button>
                            <button onClick={() => openEdit(m)} className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-teal-400 hover:bg-teal-500/8 transition-colors">
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => setDeleteId(m.id)} className="w-8 h-8 rounded-lg flex items-center justify-center text-white/30 hover:text-rose-400 hover:bg-rose-500/8 transition-colors">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit panel */}
      <AnimatePresence>
        {panelOpen && editing && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closePanel} />
            <motion.div className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-xl bg-[#07090f] border-l border-white/8 flex flex-col"
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}>
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/7 flex-shrink-0">
                <h2 className="font-heading font-bold text-white text-lg">{editing.id ? 'Materiaal bewerken' : 'Nieuw materiaal'}</h2>
                <button onClick={closePanel} className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white border border-white/8">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">
                <PanelSection id="basis" label="Basisgegevens" icon={Package} sections={sections} toggleSection={toggleSection}>
                  <AdminInput label="Naam" required value={editing.name ?? ''} onChange={e => set({ name: e.target.value })} placeholder="Bijv. Laptops" />
                  <AdminSelect label="Categorie" required value={editing.category ?? 'techniek'} onChange={e => set({ category: e.target.value })} options={CATEGORIES} />
                  <AdminTextarea label="Omschrijving" rows={2} value={editing.description ?? ''} onChange={e => set({ description: e.target.value })} placeholder="Korte beschrijving (optioneel)" />
                  <AdminInput label="Afbeelding URL" value={editing.image_url ?? ''} onChange={e => set({ image_url: e.target.value })} placeholder="https://…" />
                </PanelSection>
                <PanelSection id="voorraad" label="Voorraad" icon={TrendingUp} sections={sections} toggleSection={toggleSection}>
                  <div className="grid grid-cols-2 gap-4">
                    <AdminInput label="Benodigd" type="number" min="0" value={editing.quantity_needed ?? 0} onChange={e => set({ quantity_needed: parseInt(e.target.value) || 0 })} />
                    <AdminInput label="Ontvangen" type="number" min="0" value={editing.quantity_received ?? 0} onChange={e => set({ quantity_received: parseInt(e.target.value) || 0 })} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <AdminInput label="Prioriteit" type="number" min="0" max="5" value={editing.priority ?? 0} onChange={e => set({ priority: parseInt(e.target.value) || 0 })} hint="0 = normaal, 5 = urgent" />
                    <AdminInput label="Sorteervolgorde" type="number" min="0" value={editing.sort_order ?? 0} onChange={e => set({ sort_order: parseInt(e.target.value) || 0 })} />
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <button onClick={() => set({ active: !editing.active })} className={`relative w-9 h-5 rounded-full transition-colors duration-200 ${editing.active ? 'bg-emerald-500' : 'bg-white/12'}`}>
                      <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${editing.active ? 'translate-x-4' : 'translate-x-0.5'}`} />
                    </button>
                    <span className="text-xs text-white/40 font-body">{editing.active ? 'Actief' : 'Inactief'}</span>
                  </label>
                </PanelSection>
              </div>
              <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-white/7 flex-shrink-0">
                <button onClick={closePanel} className="px-4 py-2.5 rounded-xl text-sm text-white/40 hover:text-white/70 font-body transition-colors">Annuleren</button>
                <button onClick={handleSave} disabled={saving || !editing.name} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-700 to-teal-600 hover:from-teal-600 hover:to-teal-500 text-white text-sm font-semibold transition-all disabled:opacity-50">
                  {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Check className="w-4 h-4" />}
                  {saving ? 'Opslaan…' : (editing.id ? 'Opslaan' : 'Aanmaken')}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Receipt modal */}
      <AnimatePresence>
        {receiptOpen && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => !receiptSaving && setReceiptOpen(false)} />
            <motion.div className="fixed inset-0 z-50 flex items-center justify-center px-4 pointer-events-none"
              initial={{ opacity: 0, scale: 0.95, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 8 }} transition={{ duration: 0.2 }}>
              <div className="pointer-events-auto bg-[#0a0c12] border border-white/10 rounded-2xl p-6 max-w-md w-full shadow-2xl">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                  </div>
                  <h3 className="font-heading font-bold text-white text-lg">Ontvangst registreren</h3>
                </div>
                <div className="space-y-4">
                  <AdminSelect label="Materiaal" required value={receipt.material_id} onChange={e => setReceipt(r => ({ ...r, material_id: e.target.value }))}
                    options={[{ value: '', label: 'Kies een materiaal…' }, ...materials.filter(m => m.active).map(m => ({ value: m.id, label: `${m.name} (${m.quantity_received}/${m.quantity_needed})` }))]} />
                  <AdminInput label="Aantal ontvangen" type="number" min="1" required value={receipt.quantity} onChange={e => setReceipt(r => ({ ...r, quantity: e.target.value }))} placeholder="1" />
                  <AdminInput label="Donor / organisatie (optioneel)" value={receipt.source_name} onChange={e => setReceipt(r => ({ ...r, source_name: e.target.value }))} placeholder="Naam of organisatie" />
                  <AdminTextarea label="Notitie (optioneel)" rows={2} value={receipt.notes} onChange={e => setReceipt(r => ({ ...r, notes: e.target.value }))} placeholder="Bijzonderheden…" />
                </div>
                <div className="flex gap-3 mt-6">
                  <button onClick={() => setReceiptOpen(false)} disabled={receiptSaving} className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/50 text-sm font-body hover:text-white/80 hover:border-white/20 transition-colors disabled:opacity-40">Annuleren</button>
                  <button onClick={handleReceipt} disabled={receiptSaving} className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
                    {receiptSaving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Check className="w-4 h-4" />}
                    Registreren
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* History modal */}
      <AnimatePresence>
        {historyFor && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setHistoryFor(null)} />
            <motion.div className="fixed inset-0 z-50 flex items-center justify-center px-4 pointer-events-none"
              initial={{ opacity: 0, scale: 0.95, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 8 }} transition={{ duration: 0.2 }}>
              <div className="pointer-events-auto bg-[#0a0c12] border border-white/10 rounded-2xl p-6 max-w-md w-full shadow-2xl max-h-[80vh] flex flex-col">
                <div className="flex items-center gap-3 mb-5 flex-shrink-0">
                  <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center">
                    <History className="w-4 h-4 text-teal-400" />
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-white text-lg">{historyFor.name}</h3>
                    <p className="text-xs text-white/30 font-body">Ontvangstgeschiedenis</p>
                  </div>
                  <button onClick={() => setHistoryFor(null)} className="ml-auto w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white border border-white/8">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="overflow-y-auto flex-1 space-y-2">
                  {transactions.length === 0 ? (
                    <p className="text-white/30 font-body text-sm py-4 text-center">Nog geen ontvangsten geregistreerd.</p>
                  ) : transactions.map(tx => (
                    <div key={tx.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/6">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${tx.transaction_type === 'received' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                        <TrendingUp className="w-3 h-3" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white/70 font-body">+{tx.quantity} {tx.transaction_type === 'received' ? 'ontvangen' : tx.transaction_type}</p>
                        <p className="text-[10px] text-white/25 font-body">
                          {new Date(tx.created_at).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' })}
                          {tx.source_name ? ` — ${tx.source_name}` : ''}
                          {tx.notes ? ` — ${tx.notes}` : ''}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Delete modal */}
      <AnimatePresence>
        {deleteId && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => !deleting && setDeleteId(null)} />
            <motion.div className="fixed inset-0 z-50 flex items-center justify-center px-4 pointer-events-none"
              initial={{ opacity: 0, scale: 0.95, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 8 }} transition={{ duration: 0.2 }}>
              <div className="pointer-events-auto bg-[#0a0c12] border border-white/10 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-4"><Trash2 className="w-4 h-4 text-rose-400" /></div>
                <h3 className="font-heading font-bold text-white text-lg mb-2">Materiaal verwijderen?</h3>
                <p className="text-white/40 font-body text-sm mb-6">Dit kan niet ongedaan worden gemaakt. De ontvangstgeschiedenis wordt ook verwijderd.</p>
                <div className="flex gap-3">
                  <button onClick={() => setDeleteId(null)} disabled={deleting} className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/50 text-sm font-body hover:text-white/80 hover:border-white/20 transition-colors disabled:opacity-40">Annuleren</button>
                  <button onClick={handleDelete} disabled={deleting} className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold transition-colors disabled:opacity-60">{deleting ? 'Verwijderen…' : 'Verwijderen'}</button>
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
