'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { ALLY_UP_GROUPS } from '@/lib/ally-up';
import { supabase } from '@/lib/supabase';

interface CountRow { group_name: string; registration_count: number; }

export default function AllyUpLivePage() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const { data, error } = await (supabase.rpc('get_jvo_ally_up_counts') as any);
    if (!error && Array.isArray(data)) {
      setCounts(Object.fromEntries((data as CountRow[]).map(row => [row.group_name, Number(row.registration_count)])));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const timer = window.setInterval(load, 15000);
    return () => window.clearInterval(timer);
  }, [load]);

  const total = ALLY_UP_GROUPS.reduce((sum, group) => sum + (counts[group.name] ?? 0), 0);

  return (
    <main className="min-h-screen bg-[#111315] px-8 py-10 text-white lg:px-16 lg:py-14">
      <header className="mx-auto mb-10 max-w-7xl text-center lg:mb-14"><p className="text-sm font-black uppercase tracking-[0.35em] text-[#facc15]">JvO Almere · Ally Up</p><h1 className="mt-4 text-5xl font-black uppercase tracking-tight lg:text-8xl">Ontdek jouw talent!</h1><p className="mt-4 text-xl text-white/60 lg:text-2xl">Samen maken we het verschil.</p></header>
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-5 lg:gap-8">
        {ALLY_UP_GROUPS.map(group => <div key={group.name} className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.05] shadow-2xl"><Image src={group.image} alt={`JvO ${group.name}`} width={1701} height={1134} className="h-auto w-full" sizes="50vw" /><div className="p-5 text-center lg:p-8"><p className="text-3xl font-black lg:text-6xl" style={{ color: group.accent }}>{loading ? '—' : counts[group.name] ?? 0}</p><p className="mt-2 text-sm font-black uppercase tracking-[0.2em] text-white/70 lg:text-xl">{group.name}</p></div></div>)}
      </div>
      <footer className="mx-auto mt-10 max-w-7xl rounded-3xl border border-[#facc15]/20 bg-[#facc15]/10 p-6 text-center lg:mt-14 lg:p-10"><p className="text-lg font-black uppercase tracking-[0.2em] text-[#facc15] lg:text-2xl">Totaal aangemeld</p><p className="mt-2 text-6xl font-black lg:text-9xl">{loading ? '—' : total}</p></footer>
    </main>
  );
}
