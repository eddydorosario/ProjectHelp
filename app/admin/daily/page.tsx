'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { AdminInput, AdminTextarea, AdminSelect, AdminDivider } from '@/components/admin/AdminField';
import { supabase } from '@/lib/supabase';
import { useLanguage } from '@/hooks/useLanguage';
import { Plus, Eye, EyeOff, Pencil, Trash2, X, Check, Heart, Moon, Zap } from 'lucide-react';

interface DailyTip {
  id: string;
  content: string;
  category: string | null;
  active: boolean;
  tip_type: string;
  icon: string;
  created_at: string;
}

const TYPE_ICONS: Record<string, React.ElementType> = {
  tip: Heart,
  night_thought: Moon,
  motivation: Zap,
};

const TYPE_COLORS: Record<string, { text: string; bg: string; border: string }> = {
  tip:           { text: 'text-rose-400',   bg: 'bg-rose-500/8',   border: 'border-rose-500/15' },
  night_thought: { text: 'text-ocean-400',  bg: 'bg-ocean-500/8',  border: 'border-ocean-500/15' },
  motivation:    { text: 'text-amber-400',  bg: 'bg-amber-500/8',  border: 'border-amber-500/15' },
};

function emptyTip(): Partial<DailyTip> {
  return { content: '', category: '', tip_type: 'tip', icon: '', active: true };
}

export default function DailySupportAdmin() {
  const { t } = useLanguage();
  const [tips, setTips] = useState<DailyTip[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeType, setActiveType] = useState<string>('all');
  const [panelOpen, setPanelOpen] = useState(false);
  const [editing, setEditing] = useState<Partial<DailyTip> | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const tipTypeOptions = [
    { value: 'tip',          label: t('adminDaily.typeTip') },
    { value: 'night_thought',label: t('adminDaily.typeNightThought') },
    { value: 'motivation',   label: t('adminDaily.typeMotivation') },
  ];

  const categoryOptions = [
    { value: '',           label: t('adminDaily.noCategory') },
    { value: 'stress',     label: t('adminDaily.catStress') },
    { value: 'loneliness', label: t('adminDaily.catLoneliness') },
    { value: 'identity',   label: t('adminDaily.catIdentity') },
    { value: 'hope',       label: t('adminDaily.catHope') },
    { value: 'pressure',   label: t('adminDaily.catPressure') },
    { value: 'growth',     label: t('adminDaily.catGrowth') },
  ];

  const load = useCallback(async () => {
    setLoading(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase.from('daily_tips') as any).select('*').order('created_at', { ascending: false });
    setTips((data as DailyTip[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const openNew = () => { setEditing(emptyTip()); setPanelOpen(true); };
  const openEdit = (tip: DailyTip) => { setEditing(tip); setPanelOpen(true); };
  const closePanel = () => { setPanelOpen(false); setEditing(null); };
  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const handleSave = async () => {
    if (!editing?.content) return;
    setSaving(true);
    const payload = { content: editing.content, category: editing.category || null, active: editing.active ?? true, tip_type: editing.tip_type ?? 'tip', icon: editing.icon ?? '' };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const table = supabase.from('daily_tips') as any;
    if (!editing.id) {
      const { error } = await table.insert(payload);
      if (error) { setSaving(false); showToast(t('adminDaily.saveError')); return; }
    } else {
      const { error } = await table.update(payload).eq('id', editing.id);
      if (error) { setSaving(false); showToast(t('adminDaily.saveError')); return; }
    }
    setSaving(false); showToast(!editing.id ? t('adminDaily.contentAdded') : t('adminDaily.saved'));
    closePanel(); load();
  };

  const handleToggle = async (tip: DailyTip) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('daily_tips') as any).update({ active: !tip.active }).eq('id', tip.id);
    showToast(tip.active ? t('adminDaily.deactivated') : t('adminDaily.activated')); load();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('daily_tips') as any).delete().eq('id', deleteId);
    setDeleteId(null); showToast(t('adminDaily.deleted')); load();
  };

  const filtered = activeType === 'all' ? tips : tips.filter(tip => tip.tip_type === activeType);

  return (
    <AdminShell>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-5xl">
        <AdminPageHeader
          title={t('adminDaily.title')}
          description={t('adminDaily.description')}
          action={
            <button onClick={openNew} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-700 to-rose-600 hover:from-rose-600 hover:to-rose-500 text-white text-sm font-semibold transition-all">
              <Plus className="w-4 h-4" />
              {t('adminDaily.newContent')}
            </button>
          }
        />

        <div className="flex gap-2 mb-6 flex-wrap">
          {[{ value: 'all', label: t('adminDaily.all') }, ...tipTypeOptions.map(o => ({ value: o.value, label: o.label }))].map(tab => (
            <button
              key={tab.value}
              onClick={() => setActiveType(tab.value)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium font-body border transition-all duration-200 ${
                activeType === tab.value
                  ? 'bg-white/8 text-white border-white/15'
                  : 'text-white/35 border-white/7 hover:text-white/60 hover:border-white/12'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-16 rounded-2xl bg-white/[0.03] animate-pulse border border-white/6" />)}</div>
        ) : filtered.length === 0 ? (
          <AdminCard>
            <div className="flex flex-col items-center py-12 text-center">
              <Heart className="w-10 h-10 text-white/12 mb-4" />
              <p className="text-white/30 font-body text-sm">{t('adminDaily.noContent')}</p>
            </div>
          </AdminCard>
        ) : (
          <div className="space-y-2">
            {filtered.map((tip, i) => {
              const color = TYPE_COLORS[tip.tip_type] ?? TYPE_COLORS.tip;
              const Icon = TYPE_ICONS[tip.tip_type] ?? Heart;
              return (
                <motion.div key={tip.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                  className="flex items-center gap-3 p-4 rounded-2xl border border-white/7 bg-white/[0.025] hover:bg-white/[0.04] transition-colors group"
                >
                  <div className={`w-8 h-8 rounded-xl flex-shrink-0 ${color.bg} border ${color.border} flex items-center justify-center`}>
                    <Icon className={`w-3.5 h-3.5 ${color.text}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white/80 font-body text-sm line-clamp-1">{tip.content}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded font-body ${tip.active ? 'bg-emerald-500/12 text-emerald-400' : 'bg-white/6 text-white/30'}`}>
                        {tip.active ? t('adminDaily.active') : t('adminDaily.inactive')}
                      </span>
                      <span className={`text-[10px] font-body ${color.text}`}>
                        {tipTypeOptions.find(o => o.value === tip.tip_type)?.label}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleToggle(tip)} className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white/80 hover:bg-white/6 transition-colors">
                      {tip.active ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                    <button onClick={() => openEdit(tip)} className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-rose-400 hover:bg-rose-500/8 transition-colors">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => setDeleteId(tip.id)} className="w-8 h-8 rounded-lg flex items-center justify-center text-white/30 hover:text-rose-400 hover:bg-rose-500/8 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      <AnimatePresence>
        {panelOpen && editing && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closePanel} />
            <motion.div
              className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-xl bg-[#07090f] border-l border-white/8 flex flex-col"
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/7 flex-shrink-0">
                <h2 className="font-heading font-bold text-white text-lg">{editing.id ? t('adminDaily.edit') : t('adminDaily.newContentTitle')}</h2>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <span className="text-xs text-white/40 font-body">{t('adminDaily.activeLabel')}</span>
                    <button onClick={() => setEditing(e => e ? { ...e, active: !e.active } : e)} className={`relative w-9 h-5 rounded-full transition-colors duration-200 ${editing.active ? 'bg-emerald-500' : 'bg-white/12'}`}>
                      <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${editing.active ? 'translate-x-4' : 'translate-x-0.5'}`} />
                    </button>
                  </label>
                  <button onClick={closePanel} className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white border border-white/8"><X className="w-4 h-4" /></button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
                <AdminDivider label={`${t('adminDaily.typeContent')} & ${t('adminDaily.text').toLowerCase()}`} />

                <AdminSelect
                  label={t('adminDaily.typeContent')}
                  value={editing.tip_type ?? 'tip'}
                  onChange={e => setEditing(p => ({ ...p!, tip_type: e.target.value }))}
                  options={tipTypeOptions}
                />

                <AdminSelect
                  label={t('adminDaily.category')}
                  value={editing.category ?? ''}
                  onChange={e => setEditing(p => ({ ...p!, category: e.target.value || null }))}
                  options={categoryOptions}
                />

                <AdminTextarea
                  label={t('adminDaily.text')}
                  required
                  rows={5}
                  value={editing.content ?? ''}
                  onChange={e => setEditing(p => ({ ...p!, content: e.target.value }))}
                  placeholder={
                    editing.tip_type === 'night_thought'
                      ? t('adminDaily.textPlaceholderNight')
                      : editing.tip_type === 'motivation'
                      ? t('adminDaily.textPlaceholderMotivation')
                      : t('adminDaily.textPlaceholderTip')
                  }
                />

                <AdminInput
                  label={t('adminDaily.icon')}
                  hint={t('adminDaily.iconHint')}
                  value={editing.icon ?? ''}
                  onChange={e => setEditing(p => ({ ...p!, icon: e.target.value }))}
                  placeholder="💡 or heart"
                />
              </div>

              <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-white/7 flex-shrink-0">
                <button onClick={closePanel} className="px-4 py-2.5 rounded-xl text-sm text-white/40 hover:text-white/70 font-body transition-colors">{t('adminDaily.cancel')}</button>
                <button onClick={handleSave} disabled={saving || !editing.content} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-700 to-rose-600 hover:from-rose-600 hover:to-rose-500 text-white text-sm font-semibold transition-all disabled:opacity-50">
                  {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Check className="w-4 h-4" />}
                  {saving ? t('adminDaily.saving') : (editing.id ? t('adminDaily.save') : t('adminDaily.add'))}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteId && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.div className="fixed inset-0 z-50 flex items-center justify-center px-4" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
              <div className="bg-[#0a0c12] border border-white/10 rounded-2xl p-6 max-w-sm w-full">
                <h3 className="font-heading font-bold text-white text-lg mb-2">{t('adminDaily.deleteTitle')}</h3>
                <p className="text-white/40 font-body text-sm mb-6">{t('adminDaily.deleteBody')}</p>
                <div className="flex gap-3">
                  <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/50 text-sm hover:text-white/80 transition-colors">{t('adminDaily.cancel')}</button>
                  <button onClick={handleDelete} className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold transition-colors">{t('adminDaily.delete')}</button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white text-sm font-body font-medium px-5 py-3 rounded-xl shadow-xl">
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </AdminShell>
  );
}
