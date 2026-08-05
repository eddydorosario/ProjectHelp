'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useSuperAdminOrg } from '@/components/super-admin/SuperAdminOrgContext';
import { Eye, EyeOff, CalendarDays } from 'lucide-react';

export default function SuperAdminWorkshops() {
  const { selectedOrg, organizations } = useSuperAdminOrg();
  const [workshops, setWorkshops] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const orgData = organizations.find(o => o.id === selectedOrg);

  const load = useCallback(async () => {
    if (!selectedOrg) return;
    setLoading(true);
    const { data } = await supabase
      .from('workshops')
      .select('id, title, slug, short_description, published, workshop_date, location, created_at')
      .eq('organization_id', selectedOrg)
      .order('created_at', { ascending: false });
    setWorkshops(data ?? []);
    setLoading(false);
  }, [selectedOrg]);

  useEffect(() => { load(); }, [load]);

  const handleTogglePublish = async (ws: any) => {
    if (!selectedOrg) return;
    const newVal = !ws.published;
    setWorkshops(prev => prev.map(w => w.id === ws.id ? { ...w, published: newVal } : w));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('workshops') as any)
      .update({ published: newVal, updated_at: new Date().toISOString() })
      .eq('id', ws.id)
      .eq('organization_id', selectedOrg);
  };

  if (!selectedOrg) {
    return <div className="px-5 sm:px-8 py-8"><p className="text-white/30 font-body text-sm">Select an organization from the overview first.</p></div>;
  }

  return (
    <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-4xl">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="font-heading font-bold text-white text-2xl sm:text-3xl tracking-tight mb-1">Workshops</h1>
        <p className="text-white/38 font-body text-sm">{orgData?.name} · {selectedOrg}</p>
      </motion.div>

      {loading ? (
        <p className="text-white/30 font-body text-sm">Loading…</p>
      ) : workshops.length === 0 ? (
        <p className="text-white/30 font-body text-sm">No workshops found for this organization.</p>
      ) : (
        <div className="space-y-2">
          {workshops.map(ws => (
            <div key={ws.id} className="flex items-center justify-between rounded-xl border border-white/6 bg-white/[0.02] px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-white/80 font-body text-sm font-medium truncate">{ws.title}</p>
                <p className="text-white/30 font-body text-xs mt-0.5">
                  {ws.location ?? 'No location'} · {new Date(ws.created_at).toLocaleDateString('en-GB')}
                </p>
              </div>
              <button
                onClick={() => handleTogglePublish(ws)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-body transition-colors flex-shrink-0 ${
                  ws.published ? 'text-emerald-400 bg-emerald-500/10' : 'text-white/40 bg-white/[0.03]'
                }`}
              >
                {ws.published ? <><Eye className="w-3 h-3 inline mr-1" />Published</> : <><EyeOff className="w-3 h-3 inline mr-1" />Draft</>}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
