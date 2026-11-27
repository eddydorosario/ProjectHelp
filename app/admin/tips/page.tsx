'use client';

import { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminShell from '@/components/admin/AdminShell';
import AdminAuthGuard from '@/components/admin/AdminAuthGuard';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { AdminInput, AdminTextarea, AdminSelect, AdminDivider } from '@/components/admin/AdminField';
import { supabase } from '@/lib/supabase';
import { useLanguage } from '@/hooks/useLanguage';
import { Plus, Pencil, Trash2, X, Eye, ExternalLink } from 'lucide-react';
import type { TipTopic, TipContent } from '@/lib/types';
import type { TipContentType, TipStatus, TipExerciseKind } from '@/lib/tips';
import { TIP_CONTENT_TYPES, TIP_STATUS_OPTIONS, TIP_EXERCISE_KINDS, TIP_TOPIC_ICONS } from '@/lib/tips';

const STATUS_VALUES: TipStatus[] = ['draft', 'published', 'hidden', 'archived'];
const TYPE_VALUES: TipContentType[] = ['tip', 'exercise', 'challenge', 'video', 'insight'];
const EXERCISE_VALUES: TipExerciseKind[] = ['breathing', 'reflection', 'challenge'];
const ICON_KEYS = Object.keys(TIP_TOPIC_ICONS);
const ACCENT_KEYS = ['ocean', 'ember', 'help'];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function emptyTopic(): Partial<TipTopic> {
  return { slug: '', title: '', short_description: '', intro_text: '', icon: 'wind', accent_color: 'ocean', sort_order: 0, status: 'draft', help_note: '' };
}

function emptyItem(): Partial<TipContent> {
  return { topic_id: '', slug: '', title: '', content_type: 'tip', short_description: '', full_content: '', practical_steps: [], why_it_helps: '', duration_minutes: null, reflection_question: '', image_url: '', video_url: '', exercise_kind: null, related_content: [], source_name: '', source_url: '', reviewed_at: null, status: 'draft', featured: false, sort_order: 0 };
}

export default function TipsAdminPage() {
  const { t } = useLanguage();
  const [tab, setTab] = useState<'topics' | 'items'>('topics');
  const [topics, setTopics] = useState<TipTopic[]>([]);
  const [items, setItems] = useState<TipContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [topicPanel, setTopicPanel] = useState(false);
  const [itemPanel, setItemPanel] = useState(false);
  const [topicDraft, setTopicDraft] = useState<Partial<TipTopic> | null>(null);
  const [itemDraft, setItemDraft] = useState<Partial<TipContent> | null>(null);
  const [stepsText, setStepsText] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const [{ data: topicsData }, { data: itemsData }] = await Promise.all([
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (supabase.from('tip_topics') as any).select('*').order('sort_order'),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (supabase.from('tip_content') as any).select('*').order('sort_order'),
    ]);
    setTopics((topicsData as TipTopic[]) ?? []);
    setItems((itemsData as TipContent[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const openNewTopic = () => { setTopicDraft(emptyTopic()); setTopicPanel(true); };
  const openEditTopic = (tp: TipTopic) => { setTopicDraft({ ...tp }); setTopicPanel(true); };

  const openNewItem = () => {
    setItemDraft({ ...emptyItem(), topic_id: topics[0]?.id ?? '' });
    setStepsText('');
    setItemPanel(true);
  };
  const openEditItem = (item: TipContent) => {
    setItemDraft({ ...item });
    setStepsText((item.practical_steps ?? []).join('\n'));
    setItemPanel(true);
  };

  const saveTopic = async () => {
    if (!topicDraft) return;
    if (!topicDraft.title?.trim()) { setError(t('admin.required')); return; }
    setSaving(true);
    setError(null);
    const payload = {
      slug: topicDraft.slug?.trim() ? slugify(topicDraft.slug) : slugify(topicDraft.title),
      title: topicDraft.title.trim(),
      short_description: topicDraft.short_description ?? '',
      intro_text: topicDraft.intro_text ?? '',
      icon: topicDraft.icon ?? 'wind',
      accent_color: topicDraft.accent_color ?? 'ocean',
      sort_order: topicDraft.sort_order ?? 0,
      status: topicDraft.status ?? 'draft',
      help_note: topicDraft.help_note || null,
    };
    const query = topicDraft.id
      ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (supabase.from('tip_topics') as any).update(payload).eq('id', topicDraft.id)
      : // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (supabase.from('tip_topics') as any).insert(payload);
    const { error: err } = await query;
    setSaving(false);
    if (err) { setError(err.message); return; }
    setTopicPanel(false);
    setTopicDraft(null);
    await load();
  };

  const saveItem = async () => {
    if (!itemDraft) return;
    if (!itemDraft.title?.trim()) { setError(t('admin.required')); return; }
    if (!itemDraft.topic_id) { setError(t('admin.required')); return; }
    setSaving(true);
    setError(null);
    const steps = stepsText.split('\n').map(s => s.trim()).filter(Boolean);
    const payload = {
      topic_id: itemDraft.topic_id,
      slug: itemDraft.slug?.trim() ? slugify(itemDraft.slug) : slugify(itemDraft.title),
      title: itemDraft.title.trim(),
      content_type: itemDraft.content_type ?? 'tip',
      short_description: itemDraft.short_description ?? '',
      full_content: itemDraft.full_content ?? '',
      practical_steps: steps,
      why_it_helps: itemDraft.why_it_helps ?? '',
      duration_minutes: itemDraft.duration_minutes ? Number(itemDraft.duration_minutes) : null,
      reflection_question: itemDraft.reflection_question || null,
      image_url: itemDraft.image_url || null,
      video_url: itemDraft.video_url || null,
      exercise_kind: itemDraft.content_type === 'exercise' ? (itemDraft.exercise_kind ?? 'reflection') : null,
      related_content: itemDraft.related_content ?? [],
      source_name: itemDraft.source_name || null,
      source_url: itemDraft.source_url || null,
      reviewed_at: itemDraft.reviewed_at || null,
      status: itemDraft.status ?? 'draft',
      featured: itemDraft.featured ?? false,
      sort_order: itemDraft.sort_order ?? 0,
    };
    const query = itemDraft.id
      ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (supabase.from('tip_content') as any).update(payload).eq('id', itemDraft.id)
      : // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (supabase.from('tip_content') as any).insert(payload);
    const { error: err } = await query;
    setSaving(false);
    if (err) { setError(err.message); return; }
    setItemPanel(false);
    setItemDraft(null);
    await load();
  };

  const deleteRow = async (table: 'tip_topics' | 'tip_content', id: string) => {
    if (!window.confirm('Weet je het zeker? Dit verwijdert het item definitief.')) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from(table) as any).delete().eq('id', id);
    await load();
  };

  const statusLabel = (s: string) => {
    const opt = TIP_STATUS_OPTIONS.find(o => o.value === s);
    return opt ? (t(opt.labelKey) !== opt.labelKey ? t(opt.labelKey) : opt.fallback) : s;
  };
  const typeLabel = (s: string) => {
    const meta = TIP_CONTENT_TYPES.find(o => o.value === s);
    return meta ? (t(meta.labelKey) !== meta.labelKey ? t(meta.labelKey) : meta.fallback) : s;
  };

  const isExercise = itemDraft?.content_type === 'exercise';
  const showSteps = itemDraft?.content_type === 'tip' || itemDraft?.content_type === 'challenge';
  const showWhy = itemDraft?.content_type !== 'video';

  return (
    <AdminShell>
      <AdminAuthGuard>
        <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-6xl">
          <AdminPageHeader
            title={t('adminNav.tips')}
            description={t('tips.brandSubtitle')}
            action={
              <div className="flex gap-2">
                {tab === 'topics'
                  ? (
                    <button onClick={openNewTopic} className="inline-flex items-center gap-2 rounded-xl bg-help-500 px-4 py-2.5 text-sm font-semibold text-[#111315] hover:bg-help-400 transition-colors">
                      <Plus className="h-4 w-4" /> {t('tips.adminNewTopic')}
                    </button>
                  )
                  : (
                    <button onClick={openNewItem} disabled={topics.length === 0} className="inline-flex items-center gap-2 rounded-xl bg-help-500 px-4 py-2.5 text-sm font-semibold text-[#111315] hover:bg-help-400 transition-colors disabled:opacity-40">
                      <Plus className="h-4 w-4" /> {t('tips.adminNewItem')}
                    </button>
                  )}
              </div>
            }
          />

          {/* Tabs */}
          <div className="flex gap-2 mb-6">
            {(['topics', 'items'] as const).map(key => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`px-4 py-2 rounded-xl text-sm font-body font-medium border transition-all ${
                  tab === key ? 'bg-white/10 border-white/15 text-white' : 'border-white/8 text-white/40 hover:text-white/70'
                }`}
              >
                {key === 'topics' ? t('tips.adminTopics') : t('tips.adminItems')}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-5 h-5 rounded-full border-2 border-white/15 border-t-white/50 animate-spin" />
            </div>
          ) : tab === 'topics' ? (
            <div className="space-y-3">
              {topics.length === 0 && (
                <p className="text-white/30 font-body text-sm py-8">{t('tips.emptyTitle')}</p>
              )}
              {topics.map(tp => (
                <AdminCard key={tp.id} className="flex items-center gap-4 !p-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-heading font-semibold text-white text-sm">{tp.title}</h3>
                      <span className={`text-[10px] font-body px-2 py-0.5 rounded-full border ${
                        tp.status === 'published' ? 'bg-help-500/10 border-help-500/25 text-help-500'
                        : tp.status === 'draft' ? 'bg-amber-500/10 border-amber-500/25 text-amber-400'
                        : 'bg-white/5 border-white/10 text-white/40'
                      }`}>
                        {statusLabel(tp.status)}
                      </span>
                    </div>
                    <p className="text-white/35 font-body text-xs mt-1 truncate">/tips/{tp.slug}</p>
                  </div>
                  <button onClick={() => openEditTopic(tp)} className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/10 text-white/50 hover:text-white hover:border-white/20 transition-all">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => deleteRow('tip_topics', tp.id)} className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/10 text-white/40 hover:text-red-400 hover:border-red-400/30 transition-all">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </AdminCard>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {items.length === 0 && (
                <p className="text-white/30 font-body text-sm py-8">{t('tips.emptyTitle')}</p>
              )}
              {items.map(item => {
                const topic = topics.find(tp => tp.id === item.topic_id);
                return (
                  <AdminCard key={item.id} className="flex items-center gap-4 !p-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-heading font-semibold text-white text-sm">{item.title}</h3>
                        <span className="text-[10px] font-body px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-white/45">
                          {typeLabel(item.content_type)}
                        </span>
                        <span className={`text-[10px] font-body px-2 py-0.5 rounded-full border ${
                          item.status === 'published' ? 'bg-help-500/10 border-help-500/25 text-help-500'
                          : item.status === 'draft' ? 'bg-amber-500/10 border-amber-500/25 text-amber-400'
                          : 'bg-white/5 border-white/10 text-white/40'
                        }`}>
                          {statusLabel(item.status)}
                        </span>
                        {item.featured && (
                          <span className="text-[10px] font-body px-2 py-0.5 rounded-full bg-ember-500/10 border border-ember-500/25 text-ember-400">
                            {t('tips.adminFeatured')}
                          </span>
                        )}
                      </div>
                      <p className="text-white/35 font-body text-xs mt-1 truncate">
                        {topic ? `/tips/${topic.slug}/${item.slug}` : `/${item.slug}`}
                      </p>
                    </div>
                    {item.status === 'published' && topic && (
                      <a
                        href={`/tips/${topic.slug}/${item.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={t('tips.adminPreview')}
                        className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/10 text-white/50 hover:text-white hover:border-white/20 transition-all"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button onClick={() => openEditItem(item)} className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/10 text-white/50 hover:text-white hover:border-white/20 transition-all">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => deleteRow('tip_content', item.id)} className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/10 text-white/40 hover:text-red-400 hover:border-red-400/30 transition-all">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </AdminCard>
                );
              })}
            </div>
          )}
        </div>

        {/* ── Topic panel ─────────────────────────────────────────────────── */}
        <AnimatePresence>
          {topicPanel && topicDraft && (
            <motion.div
              className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setTopicPanel(false)}
            >
              <motion.div
                className="w-full max-w-xl my-8"
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
                onClick={e => e.stopPropagation()}
              >
                <div className="rounded-2xl border border-white/10 bg-[#0a0c12] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-heading font-semibold text-white">{t('tips.adminNewTopic')}</h3>
                    <button onClick={() => setTopicPanel(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-white/40 hover:text-white">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <AdminInput
                    label="Titel"
                    required
                    value={topicDraft.title ?? ''}
                    onChange={e => setTopicDraft(d => ({ ...d, title: e.target.value }))}
                  />
                  <AdminInput
                    label="Slug"
                    hint={t('tips.adminSlugHint')}
                    value={topicDraft.slug ?? ''}
                    onChange={e => setTopicDraft(d => ({ ...d, slug: e.target.value }))}
                    placeholder={topicDraft.title ? slugify(topicDraft.title) : ''}
                  />
                  <AdminTextarea
                    label="Korte beschrijving"
                    value={topicDraft.short_description ?? ''}
                    onChange={e => setTopicDraft(d => ({ ...d, short_description: e.target.value }))}
                  />
                  <AdminTextarea
                    label="Introtekst"
                    value={topicDraft.intro_text ?? ''}
                    onChange={e => setTopicDraft(d => ({ ...d, intro_text: e.target.value }))}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <AdminSelect
                      label="Icoon"
                      value={topicDraft.icon ?? 'wind'}
                      onChange={e => setTopicDraft(d => ({ ...d, icon: e.target.value }))}
                      options={ICON_KEYS.map(k => ({ value: k, label: k }))}
                    />
                    <AdminSelect
                      label="Kleur"
                      value={topicDraft.accent_color ?? 'ocean'}
                      onChange={e => setTopicDraft(d => ({ ...d, accent_color: e.target.value }))}
                      options={ACCENT_KEYS.map(k => ({ value: k, label: k }))}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <AdminSelect
                      label="Status"
                      value={topicDraft.status ?? 'draft'}
                      onChange={e => setTopicDraft(d => ({ ...d, status: e.target.value as TipStatus }))}
                      options={TIP_STATUS_OPTIONS.map(o => ({ value: o.value, label: t(o.labelKey) !== o.labelKey ? t(o.labelKey) : o.fallback }))}
                    />
                    <AdminInput
                      label="Volgorde"
                      type="number"
                      value={topicDraft.sort_order ?? 0}
                      onChange={e => setTopicDraft(d => ({ ...d, sort_order: Number(e.target.value) }))}
                    />
                  </div>
                  <AdminInput
                    label="Hulpnotitie (optioneel)"
                    value={topicDraft.help_note ?? ''}
                    onChange={e => setTopicDraft(d => ({ ...d, help_note: e.target.value }))}
                  />

                  {error && <p className="text-red-400/80 font-body text-xs">{error}</p>}

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={saveTopic}
                      disabled={saving}
                      className="flex-1 py-3 rounded-xl bg-help-500 text-[#111315] font-body font-semibold text-sm hover:bg-help-400 transition-colors disabled:opacity-40"
                    >
                      {saving ? '…' : t('common.save')}
                    </button>
                    <button onClick={() => setTopicPanel(false)} className="px-5 py-3 rounded-xl border border-white/10 text-white/60 font-body text-sm hover:text-white">
                      {t('common.cancel')}
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Item panel ──────────────────────────────────────────────────── */}
        <AnimatePresence>
          {itemPanel && itemDraft && (
            <motion.div
              className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setItemPanel(false)}
            >
              <motion.div
                className="w-full max-w-2xl my-8"
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
                onClick={e => e.stopPropagation()}
              >
                <div className="rounded-2xl border border-white/10 bg-[#0a0c12] p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                  <div className="flex items-center justify-between">
                    <h3 className="font-heading font-semibold text-white">{t('tips.adminNewItem')}</h3>
                    <button onClick={() => setItemPanel(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-white/40 hover:text-white">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <AdminSelect
                    label={t('tips.adminTopics')}
                    required
                    value={itemDraft.topic_id ?? ''}
                    onChange={e => setItemDraft(d => ({ ...d, topic_id: e.target.value }))}
                    options={topics.map(tp => ({ value: tp.id, label: tp.title }))}
                  />
                  <AdminInput
                    label="Titel"
                    required
                    value={itemDraft.title ?? ''}
                    onChange={e => setItemDraft(d => ({ ...d, title: e.target.value }))}
                  />
                  <AdminInput
                    label="Slug"
                    hint={t('tips.adminSlugHint')}
                    value={itemDraft.slug ?? ''}
                    onChange={e => setItemDraft(d => ({ ...d, slug: e.target.value }))}
                    placeholder={itemDraft.title ? slugify(itemDraft.title) : ''}
                  />
                  <AdminSelect
                    label={t('tips.filterType')}
                    required
                    value={itemDraft.content_type ?? 'tip'}
                    onChange={e => {
                      const ct = e.target.value as TipContentType;
                      setItemDraft(d => ({ ...d, content_type: ct, exercise_kind: ct === 'exercise' ? (d?.exercise_kind ?? 'reflection') : null }));
                    }}
                    options={TYPE_VALUES.map(v => {
                      const meta = TIP_CONTENT_TYPES.find(m => m.value === v)!;
                      return { value: v, label: t(meta.labelKey) !== meta.labelKey ? t(meta.labelKey) : meta.fallback };
                    })}
                  />

                  <AdminDivider />

                  <AdminTextarea
                    label="Korte beschrijving"
                    value={itemDraft.short_description ?? ''}
                    onChange={e => setItemDraft(d => ({ ...d, short_description: e.target.value }))}
                  />
                  <AdminTextarea
                    label="Volledige content"
                    value={itemDraft.full_content ?? ''}
                    onChange={e => setItemDraft(d => ({ ...d, full_content: e.target.value }))}
                  />

                  {isExercise && (
                    <AdminSelect
                      label="Soort oefening"
                      value={itemDraft.exercise_kind ?? 'reflection'}
                      onChange={e => setItemDraft(d => ({ ...d, exercise_kind: e.target.value as TipExerciseKind }))}
                      options={EXERCISE_VALUES.map(v => {
                        const o = TIP_EXERCISE_KINDS.find(m => m.value === v)!;
                        return { value: v, label: t(o.labelKey) !== o.labelKey ? t(o.labelKey) : o.fallback };
                      })}
                    />
                  )}

                  {itemDraft.video_url !== undefined && (
                    <AdminInput
                      label="Video-URL (privacy-vriendelijke embed, optioneel)"
                      hint="Bijv. YouTube-nocookie embed-URL"
                      value={itemDraft.video_url ?? ''}
                      onChange={e => setItemDraft(d => ({ ...d, video_url: e.target.value }))}
                    />
                  )}

                  {showSteps && (
                    <AdminTextarea
                      label="Praktische stappen"
                      hint="Één stap per regel"
                      value={stepsText}
                      onChange={e => setStepsText(e.target.value)}
                    />
                  )}

                  {showWhy && (
                    <AdminTextarea
                      label="Waarom dit kan helpen"
                      value={itemDraft.why_it_helps ?? ''}
                      onChange={e => setItemDraft(d => ({ ...d, why_it_helps: e.target.value }))}
                    />
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <AdminInput
                      label="Duur (minuten)"
                      type="number"
                      hint="1440 = 1 dag"
                      value={itemDraft.duration_minutes ?? ''}
                      onChange={e => setItemDraft(d => ({ ...d, duration_minutes: e.target.value ? Number(e.target.value) : null }))}
                    />
                    <AdminInput
                      label="Bronnaam"
                      value={itemDraft.source_name ?? ''}
                      onChange={e => setItemDraft(d => ({ ...d, source_name: e.target.value }))}
                    />
                  </div>
                  <AdminInput
                    label="Bron-URL"
                    value={itemDraft.source_url ?? ''}
                    onChange={e => setItemDraft(d => ({ ...d, source_url: e.target.value }))}
                  />
                  <AdminInput
                    label={t('tips.adminReviewed')}
                    type="date"
                    value={itemDraft.reviewed_at ?? ''}
                    onChange={e => setItemDraft(d => ({ ...d, reviewed_at: e.target.value || null }))}
                  />
                  <AdminTextarea
                    label="Reflectievraag"
                    value={itemDraft.reflection_question ?? ''}
                    onChange={e => setItemDraft(d => ({ ...d, reflection_question: e.target.value }))}
                  />
                  <AdminInput
                    label="Afbeelding-URL"
                    value={itemDraft.image_url ?? ''}
                    onChange={e => setItemDraft(d => ({ ...d, image_url: e.target.value }))}
                  />

                  <AdminDivider />

                  <div className="grid grid-cols-2 gap-3">
                    <AdminSelect
                      label="Status"
                      value={itemDraft.status ?? 'draft'}
                      onChange={e => setItemDraft(d => ({ ...d, status: e.target.value as TipStatus }))}
                      options={TIP_STATUS_OPTIONS.map(o => ({ value: o.value, label: t(o.labelKey) !== o.labelKey ? t(o.labelKey) : o.fallback }))}
                    />
                    <AdminInput
                      label="Volgorde"
                      type="number"
                      value={itemDraft.sort_order ?? 0}
                      onChange={e => setItemDraft(d => ({ ...d, sort_order: Number(e.target.value) }))}
                    />
                  </div>

                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={itemDraft.featured ?? false}
                      onChange={e => setItemDraft(d => ({ ...d, featured: e.target.checked }))}
                      className="w-4 h-4 rounded accent-yellow-400"
                    />
                    <span className="text-sm font-body text-white/70">{t('tips.adminFeatured')}</span>
                  </label>

                  {error && <p className="text-red-400/80 font-body text-xs">{error}</p>}

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={saveItem}
                      disabled={saving}
                      className="flex-1 py-3 rounded-xl bg-help-500 text-[#111315] font-body font-semibold text-sm hover:bg-help-400 transition-colors disabled:opacity-40"
                    >
                      {saving ? '…' : t('common.save')}
                    </button>
                    <button onClick={() => setItemPanel(false)} className="px-5 py-3 rounded-xl border border-white/10 text-white/60 font-body text-sm hover:text-white">
                      {t('common.cancel')}
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </AdminAuthGuard>
    </AdminShell>
  );
}
