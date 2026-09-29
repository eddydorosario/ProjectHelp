'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { AdminInput, AdminTextarea } from '@/components/admin/AdminField';
import { supabase } from '@/lib/supabase';
import { Plus, Trash2, ArrowLeft, Save } from 'lucide-react';

interface CoatLocation {
  id: string;
  name: string;
  street: string;
  postal_code: string;
  city: string;
  is_active: boolean;
  internal_note: string | null;
  sort_order: number;
}

export default function WinterjassenLocations() {
  const router = useRouter();
  const [locations, setLocations] = useState<CoatLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newLoc, setNewLoc] = useState({ name: '', street: '', postal_code: '', city: '', internal_note: '' });

  const load = useCallback(async () => {
    const { data } = await (supabase.from('winter_coat_locations') as any)
      .select('id, name, street, postal_code, city, is_active, internal_note, sort_order')
      .order('sort_order', { ascending: true });
    if (data) setLocations(data as CoatLocation[]);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggleActive = async (id: string, current: boolean) => {
    await (supabase.from('winter_coat_locations') as any)
      .update({ is_active: !current, updated_at: new Date().toISOString() })
      .eq('id', id);
    setLocations(prev => prev.map(l => l.id === id ? { ...l, is_active: !current } : l));
  };

  const remove = async (id: string) => {
    if (!confirm('Deze locatie verwijderen?')) return;
    const { error } = await (supabase.from('winter_coat_locations') as any).delete().eq('id', id);
    if (error) {
      alert('Kan niet verwijderen — mogelijk zijn er nog donaties aan deze locatie gekoppeld.');
      return;
    }
    setLocations(prev => prev.filter(l => l.id !== id));
  };

  const add = async () => {
    if (!newLoc.name.trim() || !newLoc.street.trim() || !newLoc.city.trim()) return;
    const { data, error } = await (supabase.from('winter_coat_locations') as any)
      .insert({
        name: newLoc.name.trim(),
        street: newLoc.street.trim(),
        postal_code: newLoc.postal_code.trim(),
        city: newLoc.city.trim(),
        internal_note: newLoc.internal_note.trim() || null,
        is_active: true,
        sort_order: locations.length,
      })
      .select('id, name, street, postal_code, city, is_active, internal_note, sort_order')
      .single();

    if (data) {
      setLocations(prev => [...prev, data as CoatLocation]);
      setNewLoc({ name: '', street: '', postal_code: '', city: '', internal_note: '' });
      setShowAdd(false);
    }
  };

  return (
    <AdminShell>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-3xl">
        <AdminPageHeader
          title="Inleverlocaties"
          description="Beheer locaties waar donateurs jassen kunnen inleveren"
          action={
            <button
              onClick={() => router.push('/admin/winterjassen')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-white/50 hover:text-white border border-white/8 hover:border-white/15 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Terug
            </button>
          }
        />

        <div className="mb-6">
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-ember-600 to-ember-500 hover:from-ember-500 hover:to-ember-400 transition-all shadow-lg shadow-ember-900/30"
          >
            <Plus className="w-4 h-4" />
            Locatie toevoegen
          </button>
        </div>

        {showAdd && (
          <AdminCard className="mb-6">
            <div className="space-y-4">
              <AdminInput label="Naam" value={newLoc.name} onChange={(e) => setNewLoc({ ...newLoc, name: e.target.value })} placeholder="Bijv. Amsterdam-West" />
              <AdminInput label="Straat + huisnummer" value={newLoc.street} onChange={(e) => setNewLoc({ ...newLoc, street: e.target.value })} placeholder="Postjeskade 23H" />
              <div className="grid grid-cols-2 gap-4">
                <AdminInput label="Postcode" value={newLoc.postal_code} onChange={(e) => setNewLoc({ ...newLoc, postal_code: e.target.value })} placeholder="1057 ZN" />
                <AdminInput label="Plaats" value={newLoc.city} onChange={(e) => setNewLoc({ ...newLoc, city: e.target.value })} placeholder="Amsterdam" />
              </div>
              <AdminTextarea label="Interne notitie (optioneel)" value={newLoc.internal_note} onChange={(e) => setNewLoc({ ...newLoc, internal_note: e.target.value })} rows={2} />
              <button
                onClick={add}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-white bg-white/[0.06] hover:bg-white/[0.1] border border-white/8 transition-colors"
              >
                <Save className="w-4 h-4" />
                Opslaan
              </button>
            </div>
          </AdminCard>
        )}

        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => <div key={i} className="h-20 rounded-2xl bg-white/[0.03] animate-pulse" />)}
          </div>
        ) : locations.length === 0 ? (
          <AdminCard><p className="text-white/30 font-body text-sm text-center py-8">Nog geen locaties. Voeg er een toe.</p></AdminCard>
        ) : (
          <div className="space-y-3">
            {locations.map((loc, i) => (
              <motion.div key={loc.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                <AdminCard className="!p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-heading font-semibold text-white text-sm">{loc.name}</span>
                        {!loc.is_active && <span className="text-[10px] text-white/30 font-body">(inactief)</span>}
                      </div>
                      <p className="text-xs text-white/35 font-body">{loc.street}, {loc.postal_code} {loc.city}</p>
                      {loc.internal_note && <p className="text-xs text-white/25 font-body mt-1">Notitie: {loc.internal_note}</p>}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => toggleActive(loc.id, loc.is_active)}
                        className={`relative w-11 h-6 rounded-full transition-colors ${loc.is_active ? 'bg-emerald-500/60' : 'bg-white/10'}`}
                        title={loc.is_active ? 'Actief — klik om te deactiveren' : 'Inactief — klik om te activeren'}
                      >
                        <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${loc.is_active ? 'translate-x-5' : 'translate-x-0.5'}`} />
                      </button>
                      <button
                        onClick={() => remove(loc.id)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg border border-rose-500/15 text-rose-400/50 hover:text-rose-400 hover:border-rose-500/30 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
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
