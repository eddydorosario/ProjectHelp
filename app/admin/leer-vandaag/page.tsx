'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { supabase } from '@/lib/supabase';
import {
  Inbox, Mail, Check, Package, TrendingUp, Clock,
  ArrowRight, GraduationCap, ClipboardList, CalendarDays, Handshake,
} from 'lucide-react';

interface Material {
  id: string;
  name: string;
  category: string;
  quantity_needed: number;
  quantity_received: number;
  priority: number;
  active: boolean;
}

interface Offer {
  id: string;
  type: string;
  name: string;
  status: string;
  quantity: number | null;
  material_id: string | null;
  created_at: string;
}

export default function LeerVandaagOverview() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [matRes, offRes] = await Promise.all([
      (supabase.from('leer_vandaag_materials') as any).select('id,name,category,quantity_needed,quantity_received,priority,active').order('priority', { ascending: false }).order('name', { ascending: true }),
      (supabase.from('leer_vandaag_offers') as any).select('id,type,name,status,quantity,material_id,created_at').order('created_at', { ascending: false }).limit(10),
    ]);
    setMaterials((matRes.data as Material[]) ?? []);
    setOffers((offRes.data as Offer[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const newCount = offers.filter(o => o.status === 'new').length;
  const contactedCount = offers.filter(o => o.status === 'contacted').length;
  const acceptedCount = offers.filter(o => o.status === 'accepted').length;
  const receivedCount = offers.filter(o => o.status === 'received').length;
  const totalReceived = materials.reduce((sum, m) => sum + m.quantity_received, 0);

  const mostNeeded = [...materials]
    .filter(m => m.active && m.quantity_received < m.quantity_needed)
    .sort((a, b) => {
      const remA = a.quantity_needed - a.quantity_received;
      const remB = b.quantity_needed - b.quantity_received;
      if (b.priority !== a.priority) return b.priority - a.priority;
      return remB - remA;
    })
    .slice(0, 6);

  const STATS = [
    { label: 'Nieuwe aanbiedingen',   value: newCount,      icon: Inbox,       color: 'text-sky-400 bg-sky-500/10 border-sky-500/20' },
    { label: 'Contact nodig',         value: contactedCount, icon: Mail,      color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
    { label: 'Geaccepteerd',          value: acceptedCount,  icon: Check,     color: 'text-teal-400 bg-teal-500/10 border-teal-500/20' },
    { label: 'Ontvangen',             value: receivedCount,  icon: Package,   color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
  ];

  const SUB_PAGES = [
    { href: '/admin/leer-vandaag/materialen',    icon: Package,         title: 'Materialen',          desc: 'Beheer de materiaalwensen en voorraad' },
    { href: '/admin/leer-vandaag/aanbiedingen',   icon: ClipboardList,  title: 'Aanbiedingen',         desc: 'Bekijk en verwerk binnenkomende aanbiedingen' },
    { href: '/admin/leer-vandaag/workshops',      icon: Handshake,      title: 'Workshops & samenwerkingen', desc: 'Workshop- en samenwerkingsvoorstellen' },
  ];

  return (
    <AdminShell>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-5xl">
        <AdminPageHeader
          title="Leer Vandaag"
          description="Overzicht van materiaalbehoeften, aanbiedingen en workshops"
        />

        {/* Stats grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {STATS.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
              <AdminCard className="!p-4">
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center mb-3 ${s.color}`}>
                  <s.icon className="w-4 h-4" />
                </div>
                <div className="font-heading font-bold text-white text-2xl">{loading ? '–' : s.value}</div>
                <div className="text-xs text-white/35 font-body mt-0.5">{s.label}</div>
              </AdminCard>
            </motion.div>
          ))}
        </div>

        {/* Total received banner */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <AdminCard className="mb-8" glow>
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-teal-400" />
              </div>
              <div>
                <div className="font-heading font-bold text-white text-xl">{totalReceived} materialen ontvangen</div>
                <div className="text-xs text-white/35 font-body">Totaal aantal ontvangen items over alle categorieën</div>
              </div>
            </div>
          </AdminCard>
        </motion.div>

        {/* Sub-pages */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {SUB_PAGES.map((p, i) => (
            <motion.div key={p.href} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.06 }}>
              <Link href={p.href} className="group block rounded-2xl border border-teal-500/15 bg-white/[0.025] p-5 transition-all duration-300 hover:bg-white/[0.04] hover:shadow-[0_0_30px_rgba(20,184,166,0.07)]">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-teal-500/8 border border-teal-500/15 flex items-center justify-center">
                    <p.icon className="w-5 h-5 text-teal-400" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-white/20 group-hover:text-white/50 group-hover:translate-x-1 transition-all" />
                </div>
                <h2 className="font-heading font-semibold text-white text-sm mb-1.5">{p.title}</h2>
                <p className="text-white/35 font-body text-xs leading-relaxed">{p.desc}</p>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Most needed + recent offers */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Most needed */}
          <AdminCard>
            <div className="flex items-center gap-2 mb-5">
              <Package className="w-4 h-4 text-teal-400/60" />
              <h3 className="font-heading font-semibold text-white text-sm">Meest nodig</h3>
            </div>
            {loading ? (
              <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-12 rounded-xl bg-white/[0.03] animate-pulse" />)}</div>
            ) : mostNeeded.length === 0 ? (
              <p className="text-white/30 font-body text-sm py-4 text-center">Alle materialen zijn compleet.</p>
            ) : (
              <div className="space-y-3">
                {mostNeeded.map(m => {
                  const remaining = Math.max(0, m.quantity_needed - m.quantity_received);
                  const pct = m.quantity_needed > 0 ? Math.min(100, Math.round((m.quantity_received / m.quantity_needed) * 100)) : 0;
                  return (
                    <div key={m.id} className="flex items-center gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm text-white/70 font-body truncate">{m.name}</span>
                          <span className="text-xs text-white/35 font-body whitespace-nowrap ml-2">{m.quantity_received}/{m.quantity_needed}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                          <div className="h-full rounded-full bg-gradient-to-r from-ember-600 to-ember-400" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                      <span className="text-xs text-ember-400/70 font-body font-medium whitespace-nowrap">Nog {remaining}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </AdminCard>

          {/* Recent offers */}
          <AdminCard>
            <div className="flex items-center gap-2 mb-5">
              <Clock className="w-4 h-4 text-teal-400/60" />
              <h3 className="font-heading font-semibold text-white text-sm">Recente aanbiedingen</h3>
            </div>
            {loading ? (
              <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-12 rounded-xl bg-white/[0.03] animate-pulse" />)}</div>
            ) : offers.length === 0 ? (
              <p className="text-white/30 font-body text-sm py-4 text-center">Nog geen aanbiedingen binnengekomen.</p>
            ) : (
              <div className="space-y-2">
                {offers.map(o => {
                  const typeIcon = o.type === 'workshop' ? CalendarDays : o.type === 'collaboration' ? Handshake : o.type === 'other' ? Mail : Package;
                  const TypeIcon = typeIcon;
                  const statusColor: Record<string, string> = {
                    new: 'bg-sky-500/12 text-sky-400',
                    contacted: 'bg-amber-500/12 text-amber-400',
                    accepted: 'bg-teal-500/12 text-teal-400',
                    received: 'bg-emerald-500/12 text-emerald-400',
                    declined: 'bg-rose-500/12 text-rose-400',
                  };
                  return (
                    <Link key={o.id} href="/admin/leer-vandaag/aanbiedingen" className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/[0.03] transition-colors group">
                      <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/8 flex items-center justify-center flex-shrink-0">
                        <TypeIcon className="w-3.5 h-3.5 text-white/40" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white/70 font-body truncate">{o.name}</p>
                        <p className="text-[10px] text-white/25 font-body">{o.quantity ? `${o.quantity} stuks` : o.type}</p>
                      </div>
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded font-body ${statusColor[o.status] ?? 'bg-white/6 text-white/30'}`}>{o.status}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </AdminCard>
        </div>
      </div>
    </AdminShell>
  );
}
