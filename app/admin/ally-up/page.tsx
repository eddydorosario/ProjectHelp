'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import AdminShell from '@/components/admin/AdminShell';
import AdminAuthGuard from '@/components/admin/AdminAuthGuard';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { supabase } from '@/lib/supabase';
import { ALLY_UP_GROUPS, ALLY_UP_URL, getAllyUpGroup } from '@/lib/ally-up';
import QRCode from 'qrcode';
import { Copy, Download, ExternalLink, Loader2, QrCode, Search, Trash2, Users, X } from 'lucide-react';

interface Registration { id: string; name: string; whatsapp: string; group_name: string; specialty: string | null; location: string; event_name: string; consent: boolean; created_at: string; }

export default function AllyUpAdminPage() {
  const [rows, setRows] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState('ALL');
  const [qrOpen, setQrOpen] = useState(false);
  const [qrSvg, setQrSvg] = useState('');
  const [qrPng, setQrPng] = useState('');

  const load = useCallback(async () => {
    const { data, error } = await (supabase.from('jvo_ally_up_registrations') as any).select('id, name, whatsapp, group_name, specialty, location, event_name, consent, created_at').order('created_at', { ascending: false });
    if (!error && data) setRows(data as Registration[]);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const counts = useMemo(() => Object.fromEntries(ALLY_UP_GROUPS.map(group => [group.name, rows.filter(row => row.group_name === group.name).length])), [rows]);
  const filtered = useMemo(() => rows.filter(row => (groupFilter === 'ALL' || row.group_name === groupFilter) && (!search.trim() || `${row.name} ${row.whatsapp} ${row.specialty ?? ''}`.toLowerCase().includes(search.toLowerCase()))), [rows, groupFilter, search]);

  const remove = async (id: string) => {
    if (!window.confirm('Deze aanmelding definitief verwijderen?')) return;
    const { error } = await (supabase.from('jvo_ally_up_registrations') as any).delete().eq('id', id);
    if (!error) setRows(previous => previous.filter(row => row.id !== id));
  };

  const exportCsv = () => {
    const header = ['Naam', 'WhatsApp', 'Groep', 'Specialiteit', 'Vestiging', 'Evenement', 'Datum', 'Tijd'];
    const escape = (value: string) => `"${value.replace(/"/g, '""')}"`;
    const lines = filtered.map(row => { const date = new Date(row.created_at); return [row.name, row.whatsapp, row.group_name, row.specialty ?? '', row.location, row.event_name, date.toLocaleDateString('nl-NL'), date.toLocaleTimeString('nl-NL')].map(escape).join(';'); });
    const blob = new Blob([`\uFEFF${[header.map(escape).join(';'), ...lines].join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'jvo-ally-up-aanmeldingen.csv'; link.click(); URL.revokeObjectURL(link.href);
  };

  const openQr = async () => {
    const [svg, png] = await Promise.all([QRCode.toString(ALLY_UP_URL, { type: 'svg', margin: 2, color: { dark: '#111315', light: '#ffffff' } }), QRCode.toDataURL(ALLY_UP_URL, { width: 1200, margin: 2, color: { dark: '#111315', light: '#ffffff' } })]);
    setQrSvg(svg); setQrPng(png); setQrOpen(true);
  };

  const copyLink = async () => { await navigator.clipboard.writeText(ALLY_UP_URL); };

  return <AdminShell><AdminAuthGuard><div className="max-w-7xl px-5 py-8 sm:px-8 lg:px-10"><AdminPageHeader title="JvO Ally Up – Aanmeldingen" description="Beheer de inschrijvingen voor Ally Up in Almere" action={<div className="flex flex-wrap gap-2"><button onClick={openQr} className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-white/80 hover:border-white/20 hover:text-white"><QrCode className="h-4 w-4" /> Toon QR-code</button><button onClick={exportCsv} className="inline-flex items-center gap-2 rounded-xl bg-help-500 px-4 py-2.5 text-sm font-semibold text-[#111315] hover:bg-help-400"><Download className="h-4 w-4" /> Download aanmeldingen</button></div>} />
    <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-5"><AdminCard className="!p-4"><Users className="mb-3 h-5 w-5 text-help-400" /><p className="text-3xl font-bold text-white">{rows.length}</p><p className="text-xs text-white/40">Totaal aanmeldingen</p></AdminCard>{ALLY_UP_GROUPS.map(group => <AdminCard key={group.name} className="!p-4"><div className="mb-3 h-3 w-3 rounded-full" style={{ backgroundColor: group.accent }} /><p className="text-3xl font-bold text-white">{counts[group.name]}</p><p className="text-xs text-white/40">{group.name}</p></AdminCard>)}</div>
    <AdminCard className="mb-6 !p-4"><div className="flex flex-col gap-3 md:flex-row"><div className="relative flex-1"><Search className="absolute left-3 top-3 h-4 w-4 text-white/30" /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Zoeken op naam, nummer of specialiteit" className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2.5 pl-10 pr-3 text-sm text-white outline-none focus:border-help-400/50" /></div><select value={groupFilter} onChange={event => setGroupFilter(event.target.value)} className="rounded-xl border border-white/10 bg-[#0c0e14] px-3 py-2.5 text-sm text-white/70 outline-none"><option value="ALL">Alle groepen</option>{ALLY_UP_GROUPS.map(group => <option key={group.name} value={group.name}>{group.name}</option>)}</select></div></AdminCard>
    {loading ? <AdminCard><div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-white/40" /></div></AdminCard> : filtered.length === 0 ? <AdminCard><p className="py-12 text-center text-sm text-white/40">Geen aanmeldingen gevonden.</p></AdminCard> : <AdminCard className="overflow-hidden !p-0"><div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead className="border-b border-white/10 bg-white/[0.03] text-xs uppercase tracking-wide text-white/40"><tr><th className="px-4 py-3">Naam</th><th className="px-4 py-3">WhatsApp</th><th className="px-4 py-3">Groep</th><th className="px-4 py-3">Specialiteit</th><th className="px-4 py-3">Datum</th><th className="px-4 py-3" /></tr></thead><tbody>{filtered.map(row => { const group = getAllyUpGroup(row.group_name); const date = new Date(row.created_at); return <tr key={row.id} className="border-b border-white/5 text-white/75 last:border-0"><td className="px-4 py-4 font-semibold text-white">{row.name}</td><td className="px-4 py-4"><a href={`https://wa.me/${row.whatsapp.replace('+', '')}`} target="_blank" rel="noreferrer" className="text-help-400 hover:underline">{row.whatsapp}</a></td><td className="px-4 py-4"><span className="font-bold" style={{ color: group?.accent }}>{row.group_name}</span></td><td className="max-w-xs px-4 py-4 text-white/55">{row.specialty || '—'}</td><td className="px-4 py-4 whitespace-nowrap text-white/55">{date.toLocaleDateString('nl-NL')} {date.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' })}</td><td className="px-4 py-4 text-right"><button onClick={() => remove(row.id)} aria-label={`Verwijder ${row.name}`} className="rounded-lg p-2 text-white/30 hover:bg-rose-500/10 hover:text-rose-400"><Trash2 className="h-4 w-4" /></button></td></tr>; })}</tbody></table></div></AdminCard>}
    {qrOpen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"><div className="relative w-full max-w-md rounded-3xl bg-white p-6 text-center text-[#111315] shadow-2xl"><button onClick={() => setQrOpen(false)} className="absolute right-4 top-4 rounded-full p-2 text-black/50 hover:bg-black/5"><X className="h-5 w-5" /></button><h2 className="text-2xl font-black uppercase">Scan & ontdek jouw talent!</h2><div className="mx-auto my-6 w-64" dangerouslySetInnerHTML={{ __html: qrSvg }} /><div className="flex flex-wrap justify-center gap-2"><a href={qrPng} download="jvo-ally-up-qr.png" className="inline-flex items-center gap-2 rounded-xl bg-[#111315] px-4 py-3 text-sm font-bold text-white"><Download className="h-4 w-4" /> PNG</a><a href={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(qrSvg)}`} download="jvo-ally-up-qr.svg" className="inline-flex items-center gap-2 rounded-xl bg-[#111315] px-4 py-3 text-sm font-bold text-white"><Download className="h-4 w-4" /> SVG</a><button onClick={copyLink} className="inline-flex items-center gap-2 rounded-xl border border-black/10 px-4 py-3 text-sm font-bold"><Copy className="h-4 w-4" /> Kopieer link</button></div><a href={ALLY_UP_URL} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#1c6dcb]"><ExternalLink className="h-4 w-4" /> {ALLY_UP_URL}</a></div></div>}
  </div></AdminAuthGuard></AdminShell>;
}
