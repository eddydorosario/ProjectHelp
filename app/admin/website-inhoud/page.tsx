'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { AdminInput, AdminTextarea } from '@/components/admin/AdminField';
import { supabase } from '@/lib/supabase';
import { useOrgFilter } from '@/hooks/useOrgFilter';
import { useLanguage } from '@/hooks/useLanguage';
import { getOrgCountry } from '@/lib/org-context';
import {
  Globe, Pencil, X, Check, ChevronDown, ChevronUp,
  Eye, EyeOff, RefreshCw,
} from 'lucide-react';

interface ContentBlock {
  id: string;
  section_key: string;
  title: string;
  subtitle: string;
  content: string;
  button_text: string;
  button_link: string;
  button_2_text: string;
  button_2_link: string;
  image_url: string;
  visible: boolean;
  updated_at: string;
}

type FieldKey = 'title' | 'subtitle' | 'content' | 'button_text' | 'button_link' | 'button_2_text' | 'button_2_link' | 'image_url';

const SECTION_GROUPS = [
  { groupKey: 'groupHomepage',        color: 'ocean', keys: ['homepage_hero', 'homepage_intro', 'homepage_cta'] },
  { groupKey: 'groupAbout',           color: 'help',  keys: ['over_ons_hero', 'over_ons_wat_is', 'over_ons_aanpak', 'over_ons_jvo', 'over_ons_waarom', 'over_ons_samenwerkingen'] },
  { groupKey: 'groupWorkshopsContact', color: 'teal',  keys: ['workshop_cta', 'contact_info'] },
  { groupKey: 'groupIdentity',        color: 'amber', keys: ['motto', 'mission', 'footer_text', 'partner_impact'] },
] as const;

const SECTION_FIELDS: Record<string, FieldKey[]> = {
  homepage_hero:           ['title', 'subtitle', 'content', 'button_text', 'button_link', 'button_2_text', 'button_2_link'],
  homepage_intro:          ['subtitle', 'title', 'content'],
  homepage_cta:            ['title', 'content', 'button_text', 'button_link', 'button_2_text', 'button_2_link'],
  over_ons_hero:           ['title', 'subtitle', 'content', 'button_text', 'button_link', 'button_2_text', 'button_2_link'],
  over_ons_wat_is:         ['title', 'subtitle', 'content'],
  over_ons_aanpak:         ['title', 'subtitle', 'content'],
  over_ons_jvo:            ['title', 'subtitle', 'content'],
  over_ons_waarom:         ['title', 'subtitle', 'content'],
  over_ons_samenwerkingen: ['title', 'subtitle', 'content'],
  workshop_cta:            ['title', 'content', 'button_text', 'button_link', 'button_2_text', 'button_2_link'],
  contact_info:            ['title', 'subtitle', 'content', 'button_text', 'button_link'],
  motto:                   ['title', 'content'],
  mission:                 ['title', 'content'],
  footer_text:             ['title', 'content'],
  partner_impact:          ['title', 'subtitle', 'content'],
};

const MULTILINE_FIELDS: FieldKey[] = ['content'];

const GROUP_ACCENT: Record<string, { border: string; bg: string; text: string; dot: string }> = {
  ocean: { border: 'border-ocean-500/20', bg: 'bg-ocean-500/8',  text: 'text-ocean-400',  dot: 'bg-ocean-400' },
  help:  { border: 'border-yellow-500/20', bg: 'bg-yellow-500/8', text: 'text-yellow-400', dot: 'bg-yellow-400' },
  teal:  { border: 'border-teal-500/20',  bg: 'bg-teal-500/8',   text: 'text-teal-400',   dot: 'bg-teal-400' },
  amber: { border: 'border-amber-500/20', bg: 'bg-amber-500/8',  text: 'text-amber-400',  dot: 'bg-amber-400' },
};

export default function WebsiteInhoudAdmin() {
  const { orgId, isGlobal, ownOrgId, loading: orgLoading } = useOrgFilter();
  const { t, locale } = useLanguage();
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [draft, setDraft] = useState<Partial<ContentBlock>>({});
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast(msg); setToastType(type); setTimeout(() => setToast(''), 3200);
  };

  const load = useCallback(async () => {
    if (orgLoading) return;
    setLoading(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let q = (supabase.from('website_content') as any).select('*').order('section_key');
    if (!isGlobal && orgId) q = q.eq('organization_id', orgId);
    const { data, error } = await q;
    if (!error && data) setBlocks(data as ContentBlock[]);
    setLoading(false);
  }, [orgLoading, isGlobal, orgId]);

  useEffect(() => { load(); }, [load]);

  const blockMap = Object.fromEntries(blocks.map(b => [b.section_key, b]));

  const sectionLabel = (key: string) => t(`adminWebsiteContent.sectionLabels.${key}`) ?? key;
  const fieldLabel = (key: FieldKey) => t(`adminWebsiteContent.fieldLabels.${key}.label`);
  const fieldHint = (key: FieldKey) => t(`adminWebsiteContent.fieldLabels.${key}.hint`);
  const isMultiline = (key: FieldKey) => MULTILINE_FIELDS.includes(key);

  const orgName = (orgIdVal: string) => {
    const country = getOrgCountry(orgIdVal);
    return `${country} · Project HELP ${country === 'NL' ? 'Netherlands' : country === 'PT' ? 'Portugal' : country}`;
  };

  function startEdit(key: string) {
    const block = blockMap[key];
    if (!block) return;
    setDraft({ ...block }); setEditingKey(key);
  }

  function cancelEdit() { setEditingKey(null); setDraft({}); }

  async function save() {
    if (!editingKey || !draft.id) return;
    if (!isGlobal) {
      const target = blocks.find(b => b.id === draft.id) as (ContentBlock & { organization_id?: string }) | undefined;
      if (target && target.organization_id && target.organization_id !== ownOrgId) {
        showToast(t('adminWebsiteContent.noAccessOtherOrg'), 'error'); return;
      }
    }
    setSaving(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('website_content') as any)
      .update({
        title: draft.title ?? '', subtitle: draft.subtitle ?? '',
        content: draft.content ?? '', button_text: draft.button_text ?? '',
        button_link: draft.button_link ?? '', button_2_text: draft.button_2_text ?? '',
        button_2_link: draft.button_2_link ?? '', image_url: draft.image_url ?? '',
        visible: draft.visible ?? true,
      })
      .eq('id', draft.id);
    setSaving(false);
    if (error) { showToast(t('adminWebsiteContent.saveFailed'), 'error'); }
    else { showToast(t('adminWebsiteContent.saved')); setEditingKey(null); setDraft({}); load(); }
  }

  async function toggleVisible(block: ContentBlock) {
    if (!isGlobal) {
      const target = block as ContentBlock & { organization_id?: string };
      if (target.organization_id && target.organization_id !== ownOrgId) {
        showToast(t('adminWebsiteContent.noAccessOtherOrg'), 'error'); return;
      }
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('website_content') as any).update({ visible: !block.visible }).eq('id', block.id);
    load();
  }

  function toggleGroup(groupKey: string) {
    setOpenGroups(prev => ({ ...prev, [groupKey]: !(prev[groupKey] ?? true) }));
  }

  const dateLocale = locale === 'pt' ? 'pt-PT' : 'nl-NL';

  return (
    <AdminShell>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-4xl">
        <AdminPageHeader
          title={t('adminWebsiteContent.title')}
          description={t('adminWebsiteContent.description')}
          action={
            <button onClick={load} className="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/10 text-white/50 hover:text-white/80 text-xs font-body transition-colors">
              <RefreshCw className="w-3.5 h-3.5" />{t('adminWebsiteContent.refresh')}
            </button>
          }
        />

        {loading ? (
          <div className="space-y-4">{[0,1,2].map(i => <div key={i} className="h-16 rounded-2xl bg-white/[0.025] border border-white/6 animate-pulse" />)}</div>
        ) : (
          <div className="space-y-6">
            {SECTION_GROUPS.map(({ groupKey, color, keys }) => {
              const acc = GROUP_ACCENT[color];
              const isOpen = openGroups[groupKey] ?? true;
              return (
                <div key={groupKey}>
                  <button onClick={() => toggleGroup(groupKey)}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-white/7 bg-white/[0.02] hover:bg-white/[0.035] transition-colors mb-3 group">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${acc.dot}`} />
                      <span className={`text-sm font-semibold font-heading ${acc.text}`}>{t(`adminWebsiteContent.${groupKey}`)}</span>
                      <span className="text-xs text-white/25 font-body">{keys.length} {t('adminWebsiteContent.sectionsCount')}</span>
                    </div>
                    {isOpen ? <ChevronUp className="w-4 h-4 text-white/30 group-hover:text-white/50" /> : <ChevronDown className="w-4 h-4 text-white/30 group-hover:text-white/50" />}
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                        <div className="space-y-3">
                          {keys.map((key) => {
                            const block = blockMap[key];
                            if (!block) return null;
                            const isEditing = editingKey === key;
                            const label = sectionLabel(key);
                            const blockOrgId = (block as ContentBlock & { organization_id?: string }).organization_id;

                            return (
                              <AdminCard key={key} className="p-0 overflow-hidden">
                                <div className={`flex items-center justify-between px-5 py-4 ${isEditing ? 'border-b border-white/6' : ''}`}>
                                  <div className="flex items-center gap-3 min-w-0">
                                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${acc.bg} border ${acc.border}`}>
                                      <Globe className={`w-3.5 h-3.5 ${acc.text}`} />
                                    </div>
                                    <div className="min-w-0">
                                      <div className="font-body font-medium text-white/85 text-sm">{label}</div>
                                      <div className="text-[10px] text-white/28 font-body font-mono mt-0.5 truncate">{key}</div>
                                      {/* Super Admin org indicator */}
                                      {isGlobal && blockOrgId && (
                                        <div className="text-[10px] text-white/35 font-body mt-0.5">
                                          {t('adminWebsiteContent.orgIndicator')}: {orgName(blockOrgId)}
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2 flex-shrink-0">
                                    {!isEditing && block.title && (
                                      <span className="hidden sm:block text-xs text-white/28 font-body italic truncate max-w-[180px]">
                                        {block.title.length > 40 ? block.title.slice(0, 40) + '…' : block.title}
                                      </span>
                                    )}
                                    <button onClick={() => toggleVisible(block)}
                                      title={block.visible ? t('adminWebsiteContent.hideBlock') : t('adminWebsiteContent.showBlock')}
                                      className="w-7 h-7 flex items-center justify-center rounded-lg border border-white/8 text-white/30 hover:text-white/60 transition-colors">
                                      {block.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                                    </button>
                                    {isEditing ? (
                                      <button onClick={cancelEdit} className="w-7 h-7 flex items-center justify-center rounded-lg border border-white/10 text-white/40 hover:text-white/70 transition-colors">
                                        <X className="w-3.5 h-3.5" />
                                      </button>
                                    ) : (
                                      <button onClick={() => startEdit(key)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 text-white/50 hover:text-white/80 text-xs font-body transition-colors">
                                        <Pencil className="w-3 h-3" />{t('adminWebsiteContent.edit')}
                                      </button>
                                    )}
                                  </div>
                                </div>

                                <AnimatePresence initial={false}>
                                  {isEditing && (
                                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                                      <div className="px-5 py-5 space-y-4">
                                        {(SECTION_FIELDS[key] ?? ['title', 'subtitle', 'content']).map((fieldKey) => {
                                          const fk = fieldKey as FieldKey;
                                          return isMultiline(fk) ? (
                                            <AdminTextarea key={fieldKey} label={fieldLabel(fk)} hint={fieldHint(fk)} rows={5}
                                              value={(draft as Record<string, string>)[fieldKey] ?? ''}
                                              onChange={e => setDraft(prev => ({ ...prev, [fieldKey]: e.target.value }))}
                                              placeholder={`${fieldLabel(fk)}…`} />
                                          ) : (
                                            <AdminInput key={fieldKey} label={fieldLabel(fk)} hint={fieldHint(fk)}
                                              value={(draft as Record<string, string>)[fieldKey] ?? ''}
                                              onChange={e => setDraft(prev => ({ ...prev, [fieldKey]: e.target.value }))}
                                              placeholder={`${fieldLabel(fk)}…`} />
                                          );
                                        })}

                                        <div className="flex items-center justify-between pt-1">
                                          <div>
                                            <div className="text-xs font-medium text-white/50 font-body tracking-wide uppercase">{t('adminWebsiteContent.visibility')}</div>
                                            <div className="text-xs text-white/25 font-body mt-0.5">{t('adminWebsiteContent.visibilityHint')}</div>
                                          </div>
                                          <button type="button" onClick={() => setDraft(prev => ({ ...prev, visible: !prev.visible }))}
                                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${draft.visible ? 'bg-emerald-500/70' : 'bg-white/10'}`}>
                                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${draft.visible ? 'translate-x-6' : 'translate-x-1'}`} />
                                          </button>
                                        </div>

                                        <div className="flex items-center gap-3 pt-2 border-t border-white/6">
                                          <button onClick={save} disabled={saving}
                                            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-emerald-700 to-emerald-600 hover:from-emerald-600 hover:to-emerald-500 transition-all duration-200 disabled:opacity-50">
                                            <Check className="w-4 h-4" />{saving ? t('adminWebsiteContent.saving') : t('adminWebsiteContent.save')}
                                          </button>
                                          <button onClick={cancelEdit}
                                            className="px-4 py-2.5 rounded-xl text-sm font-body text-white/40 hover:text-white/70 border border-white/8 transition-colors">
                                            {t('adminWebsiteContent.cancel')}
                                          </button>
                                          <span className="text-xs text-white/20 font-body ml-auto">
                                            {t('adminWebsiteContent.updated')}: {new Date(block.updated_at).toLocaleDateString(dateLocale, { day: 'numeric', month: 'short', year: 'numeric' })}
                                          </span>
                                        </div>
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </AdminCard>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        )}

        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="text-white/12 font-body text-xs mt-10">
          {t('adminWebsiteContent.footer')}
        </motion.p>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.97 }}
            className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl text-sm font-body font-medium ${toastType === 'success' ? 'bg-emerald-600/90 border border-emerald-400/20 text-white' : 'bg-red-700/90 border border-red-400/20 text-white'}`}>
            {toastType === 'success' ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}{toast}
          </motion.div>
        )}
      </AnimatePresence>
    </AdminShell>
  );
}
