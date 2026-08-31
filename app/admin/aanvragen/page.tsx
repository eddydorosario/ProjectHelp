'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminAuthGuard from '@/components/admin/AdminAuthGuard';
import { supabase } from '@/lib/supabase';
import { useLanguage } from '@/hooks/useLanguage';
import {
  Search, X, ChevronDown, Mail, Phone, MapPin, Calendar,
  User, Building2, MessageSquare, Tag, Clock, Check, ExternalLink,
} from 'lucide-react';

interface WorkshopRequest {
  id: string;
  created_at: string;
  school: string;
  contactpersoon: string;
  email: string;
  telefoon: string | null;
  stad: string | null;
  onderwerp: string | null;
  leeftijdsgroep: string | null;
  bericht: string | null;
  preferred_date: string | null;
  status: string;
  admin_notes: string | null;
}

function formatDate(d: string, dateLocale: string) {
  return new Intl.DateTimeFormat(dateLocale, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(d));
}

function DetailModal({ req, onClose, onStatusChange, onNotesChange, t, dateLocale }: {
  req: WorkshopRequest;
  onClose: () => void;
  onStatusChange: (id: string, status: string) => Promise<void>;
  onNotesChange: (id: string, notes: string) => Promise<void>;
  t: (key: string) => string;
  dateLocale: string;
}) {
  const [status, setStatus] = useState(req.status);
  const [notes, setNotes] = useState(req.admin_notes ?? '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; border: string }> = {
    nieuw:       { label: t('adminRequests.statusNew'),       bg: 'bg-sky-500/12',     text: 'text-sky-300',   border: 'border-sky-500/20' },
    beantwoord:  { label: t('adminRequests.statusAnswered'),  bg: 'bg-amber-500/12',   text: 'text-amber-300', border: 'border-amber-500/20' },
    ingepland:   { label: t('adminRequests.statusScheduled'),   bg: 'bg-teal-500/12',    text: 'text-teal-300',  border: 'border-teal-500/20' },
    afgerond:    { label: t('adminRequests.statusDone'),    bg: 'bg-emerald-500/12', text: 'text-emerald-300', border: 'border-emerald-500/20' },
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleSave = async () => {
    setSaving(true);
    await Promise.all([
      status !== req.status ? onStatusChange(req.id, status) : Promise.resolve(),
      notes !== (req.admin_notes ?? '') ? onNotesChange(req.id, notes) : Promise.resolve(),
    ]);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const ic = "w-full bg-white/[0.04] border border-white/10 rounded-xl px-3.5 py-2.5 text-white font-body text-sm placeholder:text-white/25 outline-none focus:border-white/25 transition-colors";

  return (
    <motion.div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/8 bg-[#0d1117] shadow-2xl"
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="flex items-start justify-between p-6 border-b border-white/6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h2 className="font-heading font-bold text-white text-lg">{req.school}</h2>
              <span className={`inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-lg border font-body ${(STATUS_CONFIG[status] ?? STATUS_CONFIG.nieuw).bg} ${(STATUS_CONFIG[status] ?? STATUS_CONFIG.nieuw).text} ${(STATUS_CONFIG[status] ?? STATUS_CONFIG.nieuw).border}`}>
                {(STATUS_CONFIG[status] ?? STATUS_CONFIG.nieuw).label}
              </span>
            </div>
            <p className="text-white/35 font-body text-sm">{formatDate(req.created_at, dateLocale)}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-xl border border-white/10 flex items-center justify-center text-white/40 hover:text-white/80 transition-colors flex-shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { icon: User,         label: t('adminRequests.contactPerson'), value: req.contactpersoon },
              { icon: Building2,    label: t('adminRequests.school'),   value: req.school },
              { icon: Mail,         label: t('adminRequests.email'),         value: req.email, href: `mailto:${req.email}` },
              { icon: Phone,        label: t('adminRequests.phone'),       value: req.telefoon },
              { icon: MapPin,       label: t('adminRequests.city'),           value: req.stad },
              { icon: Calendar,     label: t('adminRequests.preferredDate'), value: req.preferred_date },
            ].filter(r => r.value).map(({ icon: Icon, label, value, href }) => (
              <div key={label} className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.025] border border-white/6">
                <Icon className="w-3.5 h-3.5 text-white/25 mt-0.5 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] font-medium text-white/30 font-body uppercase tracking-wide mb-0.5">{label}</p>
                  {href ? (
                    <a href={href} className="text-sm text-teal-400 font-body hover:text-teal-300 transition-colors break-all">{value}</a>
                  ) : (
                    <p className="text-sm text-white/75 font-body break-words">{value}</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {req.bericht && (
            <div className="p-4 rounded-xl bg-white/[0.025] border border-white/6">
              <div className="flex items-center gap-2 mb-3">
                <MessageSquare className="w-3.5 h-3.5 text-white/25" />
                <p className="text-[10px] font-medium text-white/30 font-body uppercase tracking-wide">{t('adminRequests.message')}</p>
              </div>
              <p className="text-sm text-white/65 font-body leading-relaxed whitespace-pre-wrap">{req.bericht}</p>
            </div>
          )}

          <a
            href={`mailto:${req.email}?subject=Re%3A%20Workshop%20aanvraag%20%E2%80%94%20${encodeURIComponent(req.school)}&body=Hoi%20${encodeURIComponent(req.contactpersoon)}%2C%0A%0ABedankt%20voor%20jouw%20aanvraag!%0A%0A`}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-300 font-body text-sm hover:bg-teal-500/15 transition-colors w-fit"
          >
            <Mail className="w-3.5 h-3.5" />
            {t('adminRequests.quickReply')}
            <ExternalLink className="w-3 h-3 opacity-50" />
          </a>

          <div className="space-y-4 pt-2 border-t border-white/6">
            <div>
              <label className="block text-xs font-medium text-white/35 font-body mb-2 tracking-wide uppercase">{t('adminRequests.changeStatus')}</label>
              <div className="relative">
                <select
                  value={status}
                  onChange={e => setStatus(e.target.value)}
                  className={ic + ' pr-8 appearance-none'}
                >
                  {Object.entries(STATUS_CONFIG).map(([val, cfg]) => (
                    <option key={val} value={val}>{cfg.label}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-white/35 font-body mb-2 tracking-wide uppercase">{t('adminRequests.internalNotes')}</label>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={3}
                className={ic + ' resize-none'}
                placeholder={t('adminRequests.notesPlaceholder')}
              />
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-ember-600 to-ember-500 hover:from-ember-500 hover:to-ember-400 transition-all disabled:opacity-60"
            >
              {saving ? (
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
              ) : saved ? (
                <Check className="w-4 h-4" />
              ) : null}
              {saved ? t('adminRequests.saved') : saving ? t('adminRequests.saving') : t('adminRequests.saveChanges')}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function AanvragenAdmin() {
  const { t, locale } = useLanguage();
  const [requests, setRequests] = useState<WorkshopRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selected, setSelected] = useState<WorkshopRequest | null>(null);

  const dateLocale = locale === 'pt' ? 'pt-PT' : 'nl-NL';

  const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; border: string }> = {
    nieuw:       { label: t('adminRequests.statusNew'),       bg: 'bg-sky-500/12',     text: 'text-sky-300',   border: 'border-sky-500/20' },
    beantwoord:  { label: t('adminRequests.statusAnswered'),  bg: 'bg-amber-500/12',   text: 'text-amber-300', border: 'border-amber-500/20' },
    ingepland:   { label: t('adminRequests.statusScheduled'),   bg: 'bg-teal-500/12',    text: 'text-teal-300',  border: 'border-teal-500/20' },
    afgerond:    { label: t('adminRequests.statusDone'),    bg: 'bg-emerald-500/12', text: 'text-emerald-300', border: 'border-emerald-500/20' },
  };

  const load = useCallback(async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase.from('workshop_requests') as any)
      .select('*')
      .order('created_at', { ascending: false });
    setRequests(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleStatusChange = async (id: string, status: string) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('workshop_requests') as any).update({ status }).eq('id', id);
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    if (selected?.id === id) setSelected(prev => prev ? { ...prev, status } : null);
  };

  const handleNotesChange = async (id: string, notes: string) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('workshop_requests') as any).update({ admin_notes: notes || null }).eq('id', id);
    setRequests(prev => prev.map(r => r.id === id ? { ...r, admin_notes: notes || null } : r));
  };

  const filtered = requests.filter(r => {
    const matchSearch = !search || [r.school, r.contactpersoon, r.email, r.stad ?? '']
      .some(f => f.toLowerCase().includes(search.toLowerCase()));
    const matchStatus = filterStatus === 'all' || r.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const counts = Object.keys(STATUS_CONFIG).reduce<Record<string, number>>((acc, k) => {
    acc[k] = requests.filter(r => r.status === k).length;
    return acc;
  }, {});

  return (
    <AdminShell>
      <AdminAuthGuard>
        <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-5xl">
          <AdminPageHeader
            title={t('adminRequests.title')}
            description={t('adminRequests.description')}
          />

          <div className="flex flex-wrap gap-2 mb-6">
            <button
              onClick={() => setFilterStatus('all')}
              className={`text-xs font-medium px-3.5 py-1.5 rounded-xl border font-body transition-all ${
                filterStatus === 'all' ? 'bg-white/8 text-white border-white/15' : 'bg-white/[0.025] text-white/40 border-white/8 hover:text-white/70'
              }`}
            >
              {t('adminRequests.all')} ({requests.length})
            </button>
            {Object.entries(STATUS_CONFIG).map(([val, cfg]) => (
              <button
                key={val}
                onClick={() => setFilterStatus(val)}
                className={`text-xs font-medium px-3.5 py-1.5 rounded-xl border font-body transition-all ${
                  filterStatus === val
                    ? `${cfg.bg} ${cfg.text} ${cfg.border}`
                    : 'bg-white/[0.025] text-white/40 border-white/8 hover:text-white/70'
                }`}
              >
                {cfg.label} {counts[val] > 0 ? `(${counts[val]})` : ''}
              </button>
            ))}
          </div>

          <div className="relative mb-6">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={t('adminRequests.searchPlaceholder')}
              className="w-full bg-white/[0.04] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white font-body text-sm placeholder:text-white/25 outline-none focus:border-white/20 transition-colors"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {loading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 rounded-xl bg-white/[0.025] border border-white/6 animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center py-20 text-center">
              <MessageSquare className="w-8 h-8 text-white/15 mb-3" />
              <p className="text-white/25 font-body text-sm">{t('adminRequests.noRequests')}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filtered.map((req, i) => (
                <motion.button
                  key={req.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => setSelected(req)}
                  className="w-full text-left flex items-center gap-4 p-4 rounded-xl border border-white/6 bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/10 transition-all duration-200 group"
                >
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    req.status === 'nieuw' ? 'bg-sky-400' :
                    req.status === 'beantwoord' ? 'bg-amber-400' :
                    req.status === 'ingepland' ? 'bg-teal-400' : 'bg-emerald-400'
                  }`} />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="font-heading font-semibold text-white text-sm group-hover:text-ember-100 transition-colors truncate">{req.school}</p>
                      <span className={`inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-lg border font-body ${(STATUS_CONFIG[req.status] ?? STATUS_CONFIG.nieuw).bg} ${(STATUS_CONFIG[req.status] ?? STATUS_CONFIG.nieuw).text} ${(STATUS_CONFIG[req.status] ?? STATUS_CONFIG.nieuw).border}`}>
                        {(STATUS_CONFIG[req.status] ?? STATUS_CONFIG.nieuw).label}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-white/30 font-body">
                      <span className="flex items-center gap-1"><User className="w-3 h-3" />{req.contactpersoon}</span>
                      {req.stad && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{req.stad}</span>}
                    </div>
                  </div>

                  <div className="text-xs text-white/25 font-body flex-shrink-0 hidden sm:block">
                    {formatDate(req.created_at, dateLocale)}
                  </div>

                  <a
                    href={`mailto:${req.email}`}
                    onClick={e => e.stopPropagation()}
                    className="w-8 h-8 rounded-lg border border-white/8 flex items-center justify-center text-white/25 hover:text-teal-400 hover:border-teal-500/25 transition-colors flex-shrink-0"
                    title={req.email}
                  >
                    <Mail className="w-3.5 h-3.5" />
                  </a>
                </motion.button>
              ))}
            </div>
          )}
        </div>

        <AnimatePresence>
          {selected && (
            <DetailModal
              req={selected}
              onClose={() => setSelected(null)}
              onStatusChange={handleStatusChange}
              onNotesChange={handleNotesChange}
              t={t}
              dateLocale={dateLocale}
            />
          )}
        </AnimatePresence>
      </AdminAuthGuard>
    </AdminShell>
  );
}
