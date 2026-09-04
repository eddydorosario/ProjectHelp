'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { AdminTextarea } from '@/components/admin/AdminField';
import { supabase } from '@/lib/supabase';
import {
  Inbox, Mail, Check, X, Package, MapPin, Clock, Phone, MessageSquare,
  Truck, Archive, TrendingUp, ChevronDown,
} from 'lucide-react';

interface Offer {
  id: string;
  type: string;
  name: string;
  email: string;
  phone: string | null;
  organization: string | null;
  material_id: string | null;
  quantity: number | null;
  description: string | null;
  city: string | null;
  delivery_possible: boolean;
  pickup_needed: boolean;
  image_url: string | null;
  message: string | null;
  status: string;
  internal_notes: string | null;
  created_at: string;
  received_at: string | null;
}

interface Material {
  id: string;
  name: string;
  quantity_received: number;
  quantity_needed: number;
}

const STATUS_FILTERS = [
  { value: 'all',       label: 'Alle' },
  { value: 'new',       label: 'Nieuw' },
  { value: 'contacted', label: 'Contact opnemen' },
  { value: 'accepted',  label: 'Geaccepteerd' },
  { value: 'received',  label: 'Ontvangen' },
  { value: 'declined',  label: 'Afgewezen' },
];

const STATUS_COLORS: Record<string, string> = {
  new:       'bg-sky-500/12 text-sky-400',
  contacted: 'bg-amber-500/12 text-amber-400',
  accepted:  'bg-teal-500/12 text-teal-400',
  received:  'bg-emerald-500/12 text-emerald-400',
  declined:  'bg-rose-500/12 text-rose-400',
};

function formatDate(d: string) {
  try { return new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(d)); }
  catch { return d; }
}

export default function LeerVandaagAanbiedingen() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState<Offer | null>(null);
  const [notes, setNotes] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast(msg); setToastType(type); setTimeout(() => setToast(''), 4000);
  };

  const load = useCallback(async () => {
    setLoading(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [offRes, matRes] = await Promise.all([
      (supabase.from('leer_vandaag_offers') as any).select('*').order('created_at', { ascending: false }),
      (supabase.from('leer_vandaag_materials') as any).select('id,name,quantity_received,quantity_needed'),
    ]);
    setOffers((offRes.data as Offer[]) ?? []);
    setMaterials((matRes.data as Material[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const materialName = (id: string | null) => materials.find(m => m.id === id)?.name ?? 'Onbekend';

  const filtered = filter === 'all' ? offers : offers.filter(o => o.status === filter);

  const openDetail = (o: Offer) => {
    setSelected(o);
    setNotes(o.internal_notes ?? '');
  };

  const closeDetail = () => { setSelected(null); setNotes(''); };

  const updateStatus = async (offer: Offer, newStatus: string) => {
    setActionLoading(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('leer_vandaag_offers') as any)
      .update({ status: newStatus, internal_notes: notes.trim() || null }).eq('id', offer.id);
    if (error) { setActionLoading(false); showToast('Update mislukt', 'error'); return; }
    setActionLoading(false);
    showToast(`Status gewijzigd naar: ${newStatus}`);
    load();
    closeDetail();
  };

  const markReceived = async (offer: Offer) => {
    if (offer.status === 'received') { showToast('Deze aanbieding is al gemarkeerd als ontvangen', 'error'); return; }
    if (!offer.material_id || !offer.quantity) { showToast('Geen materiaal of aantal gekoppeld', 'error'); return; }
    setActionLoading(true);

    // 1. Fetch current material
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const matRes = await (supabase.from('leer_vandaag_materials') as any)
      .select('quantity_received').eq('id', offer.material_id).single();
    if (matRes.error || !matRes.data) { setActionLoading(false); showToast('Materiaal niet gevonden', 'error'); return; }
    const currentReceived = matRes.data.quantity_received as number;
    const newReceived = currentReceived + offer.quantity;

    // 2. Update material quantity_received
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: matErr } = await (supabase.from('leer_vandaag_materials') as any)
      .update({ quantity_received: newReceived }).eq('id', offer.material_id);
    if (matErr) { setActionLoading(false); showToast('Voorraad update mislukt', 'error'); return; }

    // 3. Update offer status + received_at
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: offErr } = await (supabase.from('leer_vandaag_offers') as any)
      .update({ status: 'received', received_at: new Date().toISOString(), internal_notes: notes.trim() || null }).eq('id', offer.id);
    if (offErr) { setActionLoading(false); showToast('Status update mislukt', 'error'); return; }

    // 4. Log transaction
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('leer_vandaag_material_transactions') as any).insert({
      material_id: offer.material_id,
      transaction_type: 'received',
      quantity: offer.quantity,
      offer_id: offer.id,
      source_name: offer.name,
      notes: `Via aanbieding van ${offer.name}`,
    });

    setActionLoading(false);
    showToast(`${offer.quantity} ${materialName(offer.material_id)} ontvangen geregistreerd`);
    load();
    closeDetail();
  };

  const saveNotes = async (offer: Offer) => {
    setActionLoading(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('leer_vandaag_offers') as any)
      .update({ internal_notes: notes.trim() || null }).eq('id', offer.id);
    setActionLoading(false);
    if (error) { showToast('Notitie opslaan mislukt', 'error'); return; }
    showToast('Notitie opgeslagen');
    load();
  };

  return (
    <AdminShell>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-5xl">
        <AdminPageHeader title="Aanbiedingen" description="Bekijk en verwerk binnenkomende materiaalaanbiedingen" />

        {/* Filters */}
        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
          {STATUS_FILTERS.map(f => {
            const count = f.value === 'all' ? offers.length : offers.filter(o => o.status === f.value).length;
            const active = filter === f.value;
            return (
              <button key={f.value} onClick={() => setFilter(f.value)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-body font-medium whitespace-nowrap transition-all ${
                  active ? 'bg-white/[0.08] text-white border border-white/12' : 'text-white/40 hover:text-white/70 border border-transparent'
                }`}>
                {f.label}
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${active ? 'bg-white/10' : 'bg-white/5'}`}>{count}</span>
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="h-16 rounded-2xl bg-white/[0.03] animate-pulse border border-white/6" />)}</div>
        ) : filtered.length === 0 ? (
          <AdminCard>
            <div className="flex flex-col items-center py-12 text-center">
              <Inbox className="w-10 h-10 text-white/12 mb-4" />
              <p className="text-white/30 font-body text-sm">Geen aanbiedingen in deze categorie.</p>
            </div>
          </AdminCard>
        ) : (
          <div className="space-y-2">
            {filtered.map((o, i) => (
              <motion.div key={o.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                onClick={() => openDetail(o)}
                className="flex items-center gap-3 p-4 rounded-2xl border border-white/7 bg-white/[0.025] hover:bg-white/[0.04] transition-colors cursor-pointer group">
                <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/8 flex items-center justify-center flex-shrink-0">
                  <Package className="w-4 h-4 text-white/40" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-heading font-semibold text-white text-sm truncate">{o.name}</p>
                    {o.quantity && <span className="text-[10px] text-teal-400/50 font-body">{o.quantity}x {materialName(o.material_id)}</span>}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    <span className="text-[10px] text-white/25 font-body">{formatDate(o.created_at)}</span>
                    {o.city && <span className="flex items-center gap-0.5 text-[10px] text-white/22 font-body"><MapPin className="w-2.5 h-2.5" />{o.city}</span>}
                    {o.delivery_possible && <span className="flex items-center gap-0.5 text-[10px] text-emerald-400/40 font-body"><Truck className="w-2.5 h-2.5" />Brengt</span>}
                    {o.pickup_needed && <span className="flex items-center gap-0.5 text-[10px] text-amber-400/40 font-body"><Archive className="w-2.5 h-2.5" />Ophalen</span>}
                  </div>
                </div>
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded font-body whitespace-nowrap ${STATUS_COLORS[o.status] ?? 'bg-white/6 text-white/30'}`}>{o.status}</span>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Detail panel */}
      <AnimatePresence>
        {selected && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeDetail} />
            <motion.div className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-xl bg-[#07090f] border-l border-white/8 flex flex-col"
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}>
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/7 flex-shrink-0">
                <div>
                  <h2 className="font-heading font-bold text-white text-lg">{selected.name}</h2>
                  <p className="text-xs text-white/30 font-body">{formatDate(selected.created_at)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-medium px-2 py-1 rounded font-body ${STATUS_COLORS[selected.status] ?? 'bg-white/6 text-white/30'}`}>{selected.status}</span>
                  <button onClick={closeDetail} className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white border border-white/8">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
                {/* Material info */}
                {selected.material_id && (
                  <div>
                    <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-white/25 font-body mb-2">Materiaal</p>
                    <div className="rounded-xl bg-white/[0.03] border border-white/6 p-4">
                      <p className="font-heading font-semibold text-white text-sm">{materialName(selected.material_id)}</p>
                      <p className="text-xs text-teal-400/50 font-body mt-1">{selected.quantity} stuks aangeboden</p>
                    </div>
                  </div>
                )}

                {/* Contact info */}
                <div>
                  <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-white/25 font-body mb-2">Contact</p>
                  <div className="space-y-1.5">
                    <a href={`mailto:${selected.email}`} className="flex items-center gap-2 text-sm text-white/60 font-body hover:text-white transition-colors">
                      <Mail className="w-3.5 h-3.5 text-white/30" />{selected.email}
                    </a>
                    {selected.phone && (
                      <a href={`tel:${selected.phone}`} className="flex items-center gap-2 text-sm text-white/60 font-body hover:text-white transition-colors">
                        <Phone className="w-3.5 h-3.5 text-white/30" />{selected.phone}
                      </a>
                    )}
                    {selected.organization && (
                      <p className="flex items-center gap-2 text-sm text-white/60 font-body">
                        <Package className="w-3.5 h-3.5 text-white/30" />{selected.organization}
                      </p>
                    )}
                    {selected.city && (
                      <p className="flex items-center gap-2 text-sm text-white/60 font-body">
                        <MapPin className="w-3.5 h-3.5 text-white/30" />{selected.city}
                      </p>
                    )}
                  </div>
                </div>

                {/* Delivery info */}
                {(selected.delivery_possible || selected.pickup_needed) && (
                  <div>
                    <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-white/25 font-body mb-2">Levering</p>
                    <div className="flex gap-2">
                      {selected.delivery_possible && <span className="flex items-center gap-1.5 text-xs text-emerald-400/60 font-body px-3 py-1.5 rounded-lg bg-emerald-500/8 border border-emerald-500/15"><Truck className="w-3 h-3" />Kan brengen</span>}
                      {selected.pickup_needed && <span className="flex items-center gap-1.5 text-xs text-amber-400/60 font-body px-3 py-1.5 rounded-lg bg-amber-500/8 border border-amber-500/15"><Archive className="w-3 h-3" />Ophalen nodig</span>}
                    </div>
                  </div>
                )}

                {/* Description */}
                {selected.description && (
                  <div>
                    <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-white/25 font-body mb-2">Omschrijving</p>
                    <p className="text-sm text-white/55 font-body leading-relaxed">{selected.description}</p>
                  </div>
                )}

                {/* Message */}
                {selected.message && (
                  <div>
                    <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-white/25 font-body mb-2">Bericht</p>
                    <div className="rounded-xl bg-white/[0.03] border border-white/6 p-4">
                      <p className="text-sm text-white/55 font-body leading-relaxed">{selected.message}</p>
                    </div>
                  </div>
                )}

                {/* Internal notes */}
                <div>
                  <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-white/25 font-body mb-2">Interne notities</p>
                  <AdminTextarea rows={3} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Notities voor intern gebruik…" />
                  <button onClick={() => saveNotes(selected)} disabled={actionLoading} className="mt-2 text-xs text-teal-400/60 hover:text-teal-400 font-body transition-colors disabled:opacity-50">Notitie opslaan</button>
                </div>
              </div>

              {/* Action bar */}
              <div className="flex-shrink-0 px-6 py-4 border-t border-white/7">
                {selected.status === 'received' ? (
                  <div className="flex items-center justify-center gap-2 py-2 text-emerald-400 text-sm font-body">
                    <Check className="w-4 h-4" />
                    Deze aanbieding is verwerkt als ontvangen
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {selected.status !== 'contacted' && (
                      <button onClick={() => updateStatus(selected, 'contacted')} disabled={actionLoading}
                        className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-amber-600/20 hover:bg-amber-600/30 text-amber-400 text-xs font-semibold transition-all disabled:opacity-50">
                        <Mail className="w-3.5 h-3.5" />Contact opgenomen
                      </button>
                    )}
                    {selected.status !== 'accepted' && (
                      <button onClick={() => updateStatus(selected, 'accepted')} disabled={actionLoading}
                        className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-teal-600/20 hover:bg-teal-600/30 text-teal-400 text-xs font-semibold transition-all disabled:opacity-50">
                        <Check className="w-3.5 h-3.5" />Accepteren
                      </button>
                    )}
                    {selected.status !== 'declined' && (
                      <button onClick={() => updateStatus(selected, 'declined')} disabled={actionLoading}
                        className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 text-xs font-semibold transition-all disabled:opacity-50">
                        <X className="w-3.5 h-3.5" />Afwijzen
                      </button>
                    )}
                    {selected.type === 'material' && (
                      <button onClick={() => markReceived(selected)} disabled={actionLoading}
                        className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-all disabled:opacity-50">
                        {actionLoading ? <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <TrendingUp className="w-3.5 h-3.5" />}
                        Markeer als ontvangen
                      </button>
                    )}
                  </div>
                )}
                {selected.type === 'material' && selected.status !== 'received' && (
                  <p className="text-[10px] text-white/25 font-body mt-3 text-center">
                    Bij &quot;ontvangen&quot; wordt de voorraad automatisch verhoogd met {selected.quantity ?? 0}.
                  </p>
                )}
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
