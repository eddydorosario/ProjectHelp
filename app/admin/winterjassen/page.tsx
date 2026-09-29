'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { AdminInput, AdminTextarea, AdminSelect } from '@/components/admin/AdminField';
import { supabase } from '@/lib/supabase';
import { Minus, Plus, MapPin, Check, Loader2, Trash2, Filter } from 'lucide-react';

interface Donation {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  quantity_pledged: number;
  sizes: string[];
  location_id: string;
  status: 'pledged' | 'received' | 'cancelled';
  quantity_received: number;
  received_at: string | null;
  internal_note: string | null;
  created_at: string;
  location_name?: string;
  location_city?: string;
}

interface Location {
  id: string;
  name: string;
  city: string;
  received_count?: number;
}

export default function WinterjassenAdmin() {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pledged' | 'received' | 'cancelled'>('all');
  const [locationFilter, setLocationFilter] = useState('');
  const [goal, setGoal] = useState(50);
  const [acceptAfterGoal, setAcceptAfterGoal] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    const { data: locs } = await (supabase.from('winter_coat_locations') as any)
      .select('id, name, city')
      .order('sort_order', { ascending: true });
    if (locs) setLocations(locs as Location[]);

    const { data: settings } = await (supabase.from('winter_coat_settings') as any)
      .select('goal, accept_new_pledges_after_goal')
      .eq('id', 1)
      .maybeSingle();
    if (settings) {
      setGoal(settings.goal);
      setAcceptAfterGoal(settings.accept_new_pledges_after_goal);
    }

    const { data: dons } = await (supabase.from('winter_coat_donations') as any)
      .select('id, name, email, phone, quantity_pledged, sizes, location_id, status, quantity_received, received_at, internal_note, created_at')
      .order('created_at', { ascending: false });

    if (dons) {
      const locMap = new Map<string, any>((locs ?? []).map((l: any) => [l.id as string, l]));
      const enriched = (dons as any[]).map(d => ({
        ...d,
        location_name: locMap.get(d.location_id)?.name ?? 'Onbekend',
        location_city: locMap.get(d.location_id)?.city ?? '',
      }));
      setDonations(enriched as Donation[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const totalPledged = donations.filter(d => d.status !== 'cancelled').reduce((s, d) => s + d.quantity_pledged, 0);
  const totalReceived = donations.filter(d => d.status !== 'cancelled').reduce((s, d) => s + d.quantity_received, 0);
  const stillNeeded = Math.max(0, goal - totalReceived);

  const filtered = donations.filter(d => {
    if (filter !== 'all' && d.status !== filter) return false;
    if (locationFilter && d.location_id !== locationFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      if (!d.name.toLowerCase().includes(q) && !d.email.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const locationStats = locations.map(loc => {
    const received = donations.filter(d => d.location_id === loc.id && d.status !== 'cancelled').reduce((s, d) => s + d.quantity_received, 0);
    return { ...loc, received_count: received };
  });

  const updateReceivedQty = async (id: string, delta: number, current: number) => {
    const newVal = Math.max(0, current + delta);
    await (supabase.from('winter_coat_donations') as any)
      .update({ quantity_received: newVal, updated_at: new Date().toISOString() })
      .eq('id', id);
    setDonations(prev => prev.map(d => d.id === id ? { ...d, quantity_received: newVal } : d));
  };

  const markReceived = async (d: Donation) => {
    const qty = d.quantity_received > 0 ? d.quantity_received : d.quantity_pledged;
    await (supabase.from('winter_coat_donations') as any)
      .update({ status: 'received', quantity_received: qty, received_at: new Date().toISOString(), updated_at: new Date().toISOString() })
      .eq('id', d.id);
    setDonations(prev => prev.map(dn => dn.id === d.id ? { ...dn, status: 'received', quantity_received: qty, received_at: new Date().toISOString() } : dn));
  };

  const cancelDonation = async (id: string) => {
    if (!confirm('Deze donatie annuleren?')) return;
    await (supabase.from('winter_coat_donations') as any)
      .update({ status: 'cancelled', updated_at: new Date().toISOString() })
      .eq('id', id);
    setDonations(prev => prev.map(d => d.id === id ? { ...d, status: 'cancelled' } : d));
  };

  const saveSettings = async () => {
    setSavingSettings(true);
    await (supabase.from('winter_coat_settings') as any)
      .update({ goal, accept_new_pledges_after_goal: acceptAfterGoal, updated_at: new Date().toISOString() })
      .eq('id', 1);
    setSavingSettings(false);
  };

  const statusBadge: Record<string, { label: string; class: string }> = {
    pledged: { label: '🟠 Toegezegd', class: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
    received: { label: '🟢 Ontvangen', class: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
    cancelled: { label: '⚪ Geannuleerd', class: 'bg-white/[0.04] text-white/40 border-white/8' },
  };

  return (
    <AdminShell>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-5xl">
        <AdminPageHeader
          title="Winterjassenactie"
          description="Beheer donaties, inleverlocaties en voortgang"
          action={
            <Link
              href="/admin/winterjassen/locaties"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white/80 border border-white/10 hover:text-white hover:border-white/20 transition-colors"
            >
              <MapPin className="w-4 h-4" />
              Locaties beheren
            </Link>
          }
        />

        {/* Dashboard cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Doel', value: goal, icon: '🎯' },
            { label: 'Toegezegd', value: totalPledged, icon: '🤝' },
            { label: 'Ontvangen', value: totalReceived, icon: '✅' },
            { label: 'Nog nodig', value: stillNeeded, icon: '🧥' },
          ].map(card => (
            <AdminCard key={card.label} className="!p-4">
              <div className="text-2xl mb-1">{card.icon}</div>
              <div className="font-heading font-bold text-white text-2xl">{card.value}</div>
              <div className="text-xs text-white/40 font-body">{card.label}</div>
            </AdminCard>
          ))}
        </div>

        {/* Settings */}
        <AdminCard className="mb-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <AdminInput
              label="Doel aantal jassen"
              type="number"
              value={String(goal)}
              onChange={(e) => setGoal(parseInt(e.target.value) || 0)}
              className="max-w-32"
            />
            <label className="flex items-center gap-3 cursor-pointer pb-3">
              <input
                type="checkbox"
                checked={acceptAfterGoal}
                onChange={(e) => setAcceptAfterGoal(e.target.checked)}
                className="w-4 h-4 rounded accent-ember-500"
              />
              <span className="text-sm text-white/55 font-body">Nieuwe aanmeldingen accepteren na behalen doel</span>
            </label>
            <button
              onClick={saveSettings}
              disabled={savingSettings}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-white bg-white/[0.06] hover:bg-white/[0.1] border border-white/8 transition-colors disabled:opacity-50"
            >
              {savingSettings ? 'Opslaan…' : 'Instellingen opslaan'}
            </button>
          </div>
        </AdminCard>

        {/* Location stats */}
        {locationStats.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {locationStats.map(loc => (
              <span key={loc.id} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-body border border-white/8 bg-white/[0.02] text-white/50">
                <MapPin className="w-3 h-3 text-white/30" />
                {loc.name} — {loc.received_count} ontvangen
              </span>
            ))}
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="flex gap-2">
            {(['all', 'pledged', 'received', 'cancelled'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  filter === f ? 'bg-white/[0.08] text-white' : 'text-white/40 hover:text-white/70'
                }`}
              >
                {f === 'all' ? 'Alle' : statusBadge[f].label}
              </button>
            ))}
          </div>
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="bg-[#0c0e14] border border-white/10 rounded-lg px-3 py-2 text-xs text-white/60 font-body outline-none cursor-pointer"
          >
            <option value="">Alle locaties</option>
            {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Zoeken op naam of e-mail…"
            className="flex-1 bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2 text-xs text-white font-body placeholder:text-white/20 outline-none focus:border-ember-500/40"
          />
        </div>

        {/* Donations list */}
        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => <div key={i} className="h-20 rounded-2xl bg-white/[0.03] animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <AdminCard><p className="text-white/30 font-body text-sm text-center py-8">Nog geen donaties.</p></AdminCard>
        ) : (
          <div className="space-y-3">
            {filtered.map((d, i) => (
              <motion.div key={d.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                <AdminCard className="!p-4">
                  <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                    {/* Left: info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-heading font-semibold text-white text-sm">{d.name}</span>
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded border ${statusBadge[d.status].class}`}>
                          {statusBadge[d.status].label}
                        </span>
                      </div>
                      <div className="text-xs text-white/35 font-body space-y-0.5">
                        <p>{d.email}{d.phone ? ` · ${d.phone}` : ''}</p>
                        <p>Toegezegd: {d.quantity_pledged} · Maten: {d.sizes.join(', ')}</p>
                        <p>{d.location_name} · {new Date(d.created_at).toLocaleString('nl-NL')}</p>
                        {d.received_at && <p>Ontvangen op: {new Date(d.received_at).toLocaleString('nl-NL')}</p>}
                      </div>
                    </div>

                    {/* Right: received controls */}
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-white/40 font-body">Ontvangen:</span>
                        <button
                          onClick={() => updateReceivedQty(d.id, -1, d.quantity_received)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg border border-white/8 text-white/40 hover:text-white hover:border-white/20 transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-heading font-bold text-white text-sm w-8 text-center">{d.quantity_received}</span>
                        <button
                          onClick={() => updateReceivedQty(d.id, 1, d.quantity_received)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg border border-white/8 text-white/40 hover:text-white hover:border-white/20 transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {d.status !== 'received' && d.status !== 'cancelled' && (
                        <button
                          onClick={() => markReceived(d)}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-emerald-400 border border-emerald-500/15 hover:border-emerald-500/30 transition-colors"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Bevestig ontvangst
                        </button>
                      )}
                      {d.status !== 'cancelled' && (
                        <button
                          onClick={() => cancelDonation(d.id)}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-400/60 border border-rose-500/15 hover:text-rose-400 hover:border-rose-500/30 transition-colors"
                        >
                          Annuleren
                        </button>
                      )}
                    </div>
                  </div>
                </AdminCard>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
