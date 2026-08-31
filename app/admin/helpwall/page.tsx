'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check, X, Trash2, Pencil, Star, StarOff, Plus,
  Heart, Eye, EyeOff, Loader as Loader2,
  Image as ImageIcon, Upload, Sparkles,
  RotateCcw, Settings, Gauge, LayoutGrid, Clock, Save,
  Globe, Languages, Flag, Filter, ChevronRight, MessageSquare,
} from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import AdminAuthGuard from '@/components/admin/AdminAuthGuard';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import { AdminInput, AdminField } from '@/components/admin/AdminField';
import { supabase } from '@/lib/supabase';
import { useOrgFilter } from '@/hooks/useOrgFilter';
import { useLanguage } from '@/hooks/useLanguage';
import Link from 'next/link';
import {
  useHelpWallSettingsAdmin,
  type HelpWallSettings,
  type HelpWallSpeed,
  type HelpWallDensity,
  type HelpWallStars,
  speedToDurationRange,
  densityToDesktopCount,
} from '@/components/helpwall/useHelpWallSettings';
import {
  LANGUAGE_DISPLAY_NAMES,
  type PostTranslation,
} from '@/components/helpwall/useHelpWallTranslations';
import type { Country } from '@/lib/types';

const TARGET_LANGUAGES = ['nl', 'en', 'fr', 'de', 'es', 'pt', 'it', 'pl', 'ro'];

type Status = 'pending' | 'approved' | 'rejected';
type TabKey  = 'pending' | 'approved' | 'rejected' | 'translations' | 'countries';

interface Post {
  id: string;
  author_name: string;
  organization: string | null;
  message: string;
  image_url: string | null;
  status: Status;
  likes_count: number;
  is_featured: boolean;
  source_type: string;
  category: string | null;
  template: string | null;
  background_theme: string | null;
  original_language: string | null;
  country_code: string | null;
  city: string | null;
  created_at: string;
}

interface PostDraft {
  author_name:  string;
  organization: string;
  message:      string;
  image_url:    string;
  status:       Status;
  is_featured:  boolean;
  source_type:  string;
  category:     string;
}

const EMPTY_DRAFT: PostDraft = {
  author_name:  '',
  organization: '',
  message:      '',
  image_url:    '',
  status:       'approved',
  is_featured:  false,
  source_type:  'internal',
  category:     'hoop',
};

const CATEGORY_ICONS: Record<string, string> = {
  hoop: '❤️', motivatie: '🔥', rust: '🌿', doorzetten: '💪', partners: '🤝',
};

const TEMPLATE_LABELS: Record<string, string> = {
  quote_only: 'Quote only', image_quote: 'Image quote',
  partner: 'Partner', quote_of_week: 'Quote v/d Week',
};

const BG_LABELS: Record<string, string> = {
  space: 'Space', city_lights: 'City Lights',
  warm_glow: 'Warm Glow', calm_blue: 'Calm Blue', mountains: 'Mountains',
};

type TFn = (key: string) => string;

function formatDate(iso: string, dateLocale: string) {
  try {
    return new Intl.DateTimeFormat(dateLocale, {
      day: 'numeric', month: 'short', year: 'numeric',
    }).format(new Date(iso));
  } catch { return iso; }
}

// ─── Motion settings panel ──────────────────────────────────────

function HelpWallMotionSettings({ t, dateLocale }: { t: TFn; dateLocale: string }) {
  const { orgId, isGlobal } = useOrgFilter();
  const { settings, loading, saving, update } = useHelpWallSettingsAdmin(isGlobal ? undefined : orgId ?? undefined);
  const [draft, setDraft] = useState<HelpWallSettings | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  useEffect(() => {
    if (settings && !draft) setDraft(settings);
  }, [settings, draft]);

  const current = draft ?? settings;

  async function handleSave() {
    if (!draft) return;
    const ok = await update(draft);
    setSaveMsg(ok ? t('adminHelpWall.settingsSaved') : t('adminHelpWall.settingsSaveFailed'));
    setTimeout(() => setSaveMsg(''), 3000);
  }

  if (loading || !current) {
    return (
      <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 flex items-center gap-2 text-white/28 text-sm font-body">
        <Loader2 className="w-4 h-4 animate-spin" /> {t('adminHelpWall.loadingSettings')}
      </div>
    );
  }

  const [durMin, durMax] = speedToDurationRange(current.speed, current.speedCustom);
  const desktopCount = densityToDesktopCount(current.density);

  return (
    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] overflow-hidden">
      <button
        onClick={() => setShowSettings(s => !s)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-white/[0.02] transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <Settings className="w-4 h-4 text-help-400/70" />
          <span className="text-sm font-semibold text-white/80 font-body">{t('adminHelpWall.motionSettings')}</span>
          <span className="text-[10px] text-white/25 font-body">
            {t('adminHelpWall.speed')}: {current.speed === 'custom' ? `${current.speedCustom}s` : current.speed} · {t('adminHelpWall.cards')}: {desktopCount} · {t('adminHelpWall.interval')}: {current.spawnInterval}s · {t('adminHelpWall.stars')}: {current.stars}
          </span>
        </div>
        <span className={`text-white/30 text-xs transition-transform ${showSettings ? 'rotate-180' : ''}`}>
          ▼
        </span>
      </button>

      {showSettings && (
        <div className="px-5 pb-5 pt-1 space-y-5 border-t border-white/[0.04]">
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-white/45 font-body tracking-wide uppercase mb-2">
              <Gauge className="w-3.5 h-3.5" /> {t('adminHelpWall.motionSpeed')}
            </label>
            <div className="flex gap-2 flex-wrap">
              {(['slow', 'normal', 'fast', 'custom'] as HelpWallSpeed[]).map(s => (
                <button
                  key={s}
                  onClick={() => setDraft(d => d ? { ...d, speed: s } : d)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-body font-medium border transition-all ${
                    current.speed === s
                      ? 'bg-help-600 border-help-500 text-white'
                      : 'border-white/[0.08] text-white/40 hover:text-white/70 hover:border-white/18'
                  }`}
                >
                  {s === 'slow' ? t('adminHelpWall.speedSlow') : s === 'normal' ? t('adminHelpWall.speedNormal') : s === 'fast' ? t('adminHelpWall.speedFast') : t('adminHelpWall.speedCustom')}
                </button>
              ))}
            </div>
            {current.speed === 'custom' && (
              <div className="mt-3 flex items-center gap-3">
                <input
                  type="range"
                  min={8}
                  max={120}
                  step={1}
                  value={current.speedCustom}
                  onChange={e => setDraft(d => d ? { ...d, speedCustom: Number(e.target.value) } : d)}
                  className="flex-1 accent-help-500"
                />
                <span className="text-xs text-white/60 font-body min-w-[60px] text-right">{current.speedCustom}s</span>
              </div>
            )}
            <p className="text-[10px] text-white/25 font-body mt-1.5">
              {t('adminHelpWall.durationPerCard')}: {durMin.toFixed(0)}–{durMax.toFixed(0)} {t('adminHelpWall.seconds')}
            </p>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-white/45 font-body tracking-wide uppercase mb-2">
              <LayoutGrid className="w-3.5 h-3.5" /> {t('adminHelpWall.cardCount')}
            </label>
            <div className="flex gap-2 flex-wrap">
              {(['calm', 'balanced', 'full'] as HelpWallDensity[]).map(d => (
                <button
                  key={d}
                  onClick={() => setDraft(dd => dd ? { ...dd, density: d } : dd)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-body font-medium border transition-all ${
                    current.density === d
                      ? 'bg-help-600 border-help-500 text-white'
                      : 'border-white/[0.08] text-white/40 hover:text-white/70 hover:border-white/18'
                  }`}
                >
                  {d === 'calm' ? t('adminHelpWall.densityCalm') : d === 'balanced' ? t('adminHelpWall.densityBalanced') : t('adminHelpWall.densityFull')}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-white/25 font-body mt-1.5">
              {t('adminHelpWall.desktop')}: {desktopCount} · {t('adminHelpWall.tablet')}: {Math.max(4, Math.round(desktopCount * 0.7))} · {t('adminHelpWall.mobile')}: 3
            </p>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-white/45 font-body tracking-wide uppercase mb-2">
              <Clock className="w-3.5 h-3.5" /> {t('adminHelpWall.timeBetweenCards')}
            </label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={2}
                max={10}
                step={0.5}
                value={current.spawnInterval}
                onChange={e => setDraft(d => d ? { ...d, spawnInterval: Number(e.target.value) } : d)}
                className="flex-1 accent-help-500"
              />
              <span className="text-xs text-white/60 font-body min-w-[60px] text-right">{current.spawnInterval}s</span>
            </div>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-white/45 font-body tracking-wide uppercase mb-2">
              <Star className="w-3.5 h-3.5" /> {t('adminHelpWall.starsBg')}
            </label>
            <div className="flex gap-2 flex-wrap">
              {(['off', 'subtle', 'visible'] as HelpWallStars[]).map(s => (
                <button
                  key={s}
                  onClick={() => setDraft(d => d ? { ...d, stars: s } : d)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-body font-medium border transition-all ${
                    current.stars === s
                      ? 'bg-help-600 border-help-500 text-white'
                      : 'border-white/[0.08] text-white/40 hover:text-white/70 hover:border-white/18'
                  }`}
                >
                  {s === 'off' ? t('adminHelpWall.starsOff') : s === 'subtle' ? t('adminHelpWall.starsSubtle') : t('adminHelpWall.starsVisible')}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-white/45 font-body tracking-wide uppercase mb-2">
              <Sparkles className="w-3.5 h-3.5" /> {t('adminHelpWall.preview')}
            </label>
            <div className="rounded-xl border border-white/[0.06] bg-[#030508] p-4 text-xs text-white/35 font-body leading-relaxed">
              <p>{t('adminHelpWall.previewIntro')}</p>
              <ul className="mt-2 space-y-1 pl-4 list-disc">
                <li>{current.speed === 'custom' ? `${current.speedCustom}s` : `${current.speed}`} · {durMin.toFixed(0)}–{durMax.toFixed(0)}s</li>
                <li>{desktopCount} {t('adminHelpWall.desktop').toLowerCase()} · {Math.max(4, Math.round(desktopCount * 0.7))} {t('adminHelpWall.tablet').toLowerCase()} · 3 {t('adminHelpWall.mobile').toLowerCase()}</li>
                <li>~{current.spawnInterval}s</li>
                <li>{t('adminHelpWall.stars')}: {current.stars === 'off' ? t('adminHelpWall.starsOff').toLowerCase() : current.stars === 'subtle' ? t('adminHelpWall.starsSubtle').toLowerCase() : t('adminHelpWall.starsVisible').toLowerCase()}</li>
              </ul>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2 border-t border-white/[0.04]">
            <button
              onClick={handleSave}
              disabled={saving || !draft}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-help-600 hover:bg-help-500 disabled:opacity-40 text-white text-sm font-body font-medium transition-all"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {t('adminHelpWall.saveSettings')}
            </button>
            {saveMsg && (
              <span className={`text-xs font-body ${saveMsg.includes(t('adminHelpWall.settingsSaveFailed').split(' ')[0]) ? 'text-red-400' : 'text-green-400'}`}>
                {saveMsg}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Review card ───────────────────────────────────────────────

function ReviewCard({
  post, onApprove, onReject, onRestore, onUnapprove, onEdit, onDelete, onFeature, onOpenDetail, index, t,
}: {
  post: Post;
  onApprove?: () => void;
  onReject?: () => void;
  onRestore?: () => void;
  onUnapprove?: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onFeature?: () => void;
  onOpenDetail?: () => void;
  index: number;
  t: TFn;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      className="group relative rounded-2xl border border-white/[0.07] bg-white/[0.025] hover:border-help-500/20 hover:bg-white/[0.04] transition-all duration-300 overflow-hidden"
    >
      <div className="flex gap-4 p-4">
        <div className="flex-shrink-0">
          {post.image_url ? (
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden border border-white/[0.08] bg-white/[0.03]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.image_url} alt="" className="w-full h-full object-cover" />
            </div>
          ) : (
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl border border-white/[0.06] bg-white/[0.02] flex flex-col items-center justify-center gap-1.5">
              <ImageIcon className="w-5 h-5 text-white/12" />
              <span className="text-[9px] text-white/18 font-body">{t('adminHelpWall.noPhoto')}</span>
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold text-white/85 font-body truncate">{post.author_name}</span>
                {post.organization && (
                  <span className="text-xs text-white/30 font-body truncate">· {post.organization}</span>
                )}
                {post.is_featured && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-help-500/10 border border-help-500/20 text-help-400 text-[9px] font-semibold font-body">
                    <Star className="w-2.5 h-2.5 fill-help-400" /> {t('adminHelpWall.feature').toLowerCase()}
                  </span>
                )}
              </div>
            </div>

            <span className={`flex-shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold font-body border ${
              post.status === 'approved'
                ? 'border-green-500/25 bg-green-500/[0.08] text-green-400'
                : post.status === 'pending'
                ? 'border-amber-500/25 bg-amber-500/[0.08] text-amber-400'
                : 'border-red-500/20 bg-red-500/[0.06] text-red-400/70'
            }`}>
              {post.status === 'approved' ? t('adminHelpWall.statusApproved') : post.status === 'pending' ? t('adminHelpWall.statusPending') : t('adminHelpWall.statusRejected')}
            </span>
          </div>

          <p className="text-sm text-white/55 font-body leading-relaxed line-clamp-2 mb-3">
            &ldquo;{post.message}&rdquo;
          </p>

          <div className="flex items-center flex-wrap gap-x-3 gap-y-1.5">
            {post.category && (
              <span className="text-[11px] text-white/25 font-body">
                {CATEGORY_ICONS[post.category] ?? ''} {post.category}
              </span>
            )}
            {post.template && (
              <span className="text-[11px] text-white/20 font-body">
                {TEMPLATE_LABELS[post.template] ?? post.template}
              </span>
            )}
            {post.background_theme && (
              <span className="text-[11px] text-white/18 font-body">
                {BG_LABELS[post.background_theme] ?? post.background_theme}
              </span>
            )}
            {post.country_code && (
              <span className="text-[11px] text-white/20 font-body flex items-center gap-0.5">
                <Flag className="w-2.5 h-2.5" /> {post.country_code}
              </span>
            )}
            {post.original_language && (
              <span className="text-[11px] text-white/18 font-body flex items-center gap-0.5">
                <Globe className="w-2.5 h-2.5" /> {post.original_language}
              </span>
            )}
            <span className="flex items-center gap-0.5 text-[11px] text-white/18 font-body">
              <Heart className="w-2.5 h-2.5" /> {post.likes_count}
            </span>
            <span className="text-[11px] text-white/15 font-body">{post.source_type}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 px-4 py-3 bg-white/[0.015] border-t border-white/[0.05] flex-wrap">
        {post.status === 'pending' && (
          <>
            <ActionBtn onClick={onApprove!} icon={<Check className="w-3.5 h-3.5" />} label={t('adminHelpWall.approve')} variant="green" />
            <ActionBtn onClick={onReject!} icon={<X className="w-3.5 h-3.5" />} label={t('adminHelpWall.reject')} variant="red" />
          </>
        )}

        {post.status === 'approved' && (
          <>
            <ActionBtn
              onClick={onFeature!}
              icon={post.is_featured ? <StarOff className="w-3.5 h-3.5" /> : <Star className="w-3.5 h-3.5" />}
              label={post.is_featured ? t('adminHelpWall.unfeature') : t('adminHelpWall.feature')}
              variant={post.is_featured ? 'orange-active' : 'ghost'}
            />
            <ActionBtn onClick={onUnapprove!} icon={<EyeOff className="w-3.5 h-3.5" />} label={t('adminHelpWall.reject')} variant="ghost" />
          </>
        )}

        {post.status === 'rejected' && (
          <ActionBtn onClick={onRestore!} icon={<RotateCcw className="w-3.5 h-3.5" />} label={t('adminHelpWall.restore')} variant="green" />
        )}

        <ActionBtn onClick={onEdit} icon={<Pencil className="w-3.5 h-3.5" />} label={t('adminHelpWall.edit')} variant="ghost" />
        {onOpenDetail && (
          <ActionBtn onClick={onOpenDetail} icon={<MessageSquare className="w-3.5 h-3.5" />} label={t('adminHelpWall.details')} variant="ghost" />
        )}
        <ActionBtn onClick={onDelete} icon={<Trash2 className="w-3.5 h-3.5" />} label={t('adminHelpWall.delete')} variant="red-ghost" />
      </div>
    </motion.div>
  );
}

function ActionBtn({ onClick, icon, label, variant }: {
  onClick: () => void; icon: React.ReactNode; label: string;
  variant: 'green' | 'red' | 'red-ghost' | 'ghost' | 'orange-active';
}) {
  const cls: Record<string, string> = {
    green:        'border-green-500/25 text-green-400/70 hover:text-green-300 hover:border-green-500/45 hover:bg-green-500/[0.08]',
    red:          'border-red-500/25 text-red-400/70 hover:text-red-300 hover:border-red-500/45 hover:bg-red-500/[0.08]',
    'red-ghost':  'border-white/[0.06] text-white/25 hover:text-red-400 hover:border-red-500/30 hover:bg-red-500/[0.06]',
    ghost:        'border-white/[0.07] text-white/30 hover:text-white/70 hover:border-white/18',
    'orange-active': 'border-help-500/35 text-help-400 bg-help-500/[0.07]',
  };

  return (
    <button onClick={onClick} title={label}
      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-medium font-body transition-all ${cls[variant]}`}>
      {icon}<span className="hidden sm:inline">{label}</span>
    </button>
  );
}

// ─── Main page ──────────────────────────────────────────────────

export default function HelpWallAdminPage() {
  const { t, locale } = useLanguage();
  const dateLocale = locale === 'pt' ? 'pt-PT' : 'nl-NL';

  const [posts, setPosts] = useState<Post[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>('pending');
  const [modalPost, setModalPost] = useState<Post | null>(null);
  const [newModal, setNewModal] = useState(false);
  const [draft, setDraft] = useState<PostDraft>(EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [countryFilter, setCountryFilter] = useState<string>('all');
  const [detailPost, setDetailPost] = useState<Post | null>(null);
  const [detailTranslations, setDetailTranslations] = useState<PostTranslation[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [editingTranslation, setEditingTranslation] = useState<{ lang: string; message: string } | null>(null);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from('help_wall_posts')
      .select('*')
      .order('created_at', { ascending: false });
    setPosts((data as Post[]) ?? []);
    setLoading(false);
  }, []);

  const fetchCountries = useCallback(async () => {
    const { data } = await supabase
      .from('countries')
      .select('*')
      .order('display_order', { ascending: true });
    setCountries((data as Country[]) ?? []);
  }, []);

  useEffect(() => { fetchPosts(); fetchCountries(); }, [fetchPosts, fetchCountries]);

  const byStatus = (s: Status) => posts.filter(p => p.status === s);
  const filteredPosts = countryFilter === 'all'
    ? posts
    : posts.filter(p => p.country_code === countryFilter);
  const filteredByStatus = (s: Status) => filteredPosts.filter(p => p.status === s);

  async function setStatus(id: string, status: Status) {
    await supabase.from('help_wall_posts').update({ status } as never).eq('id', id);
    setPosts(prev => prev.map(p => p.id === id ? { ...p, status } : p));

    if (status === 'approved') {
      const post = posts.find(p => p.id === id);
      if (post) {
        triggerAutoTranslate(post);
      }
    }
  }

  async function triggerAutoTranslate(post: Post) {
    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(`${supabaseUrl}/functions/v1/auto-translate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({ post_id: post.id }),
      });
      if (res.ok) {
        const result = await res.json();
        console.log(`Auto-translated ${post.id}: ${result.count} translations`);
      }
    } catch (err) {
      console.error('Auto-translate failed:', err);
    }
  }

  async function openDetail(post: Post) {
    setDetailPost(post);
    setDetailLoading(true);
    setDetailTranslations([]);
    const { data } = await supabase
      .from('help_wall_translations')
      .select('id, post_id, language_code, translated_message, provider, created_at, updated_at, translation_status')
      .eq('post_id', post.id)
      .order('language_code', { ascending: true });
    setDetailTranslations((data as PostTranslation[] | null) ?? []);
    setDetailLoading(false);
  }

  async function saveTranslation(postId: string, lang: string, message: string) {
    await supabase.from('help_wall_translations').upsert({
      post_id: postId,
      language_code: lang,
      translated_message: message,
      provider: 'manual',
      translation_status: 'approved',
    } as never, { onConflict: 'post_id,language_code' });
    setEditingTranslation(null);
    if (detailPost) openDetail(detailPost);
  }

  async function toggleFeatured(post: Post) {
    if (!post.is_featured) {
      await supabase.from('help_wall_posts').update({ is_featured: false } as never).neq('id', post.id);
      await supabase.from('help_wall_posts').update({ is_featured: true } as never).eq('id', post.id);
      setPosts(prev => prev.map(p => ({ ...p, is_featured: p.id === post.id })));
    } else {
      await supabase.from('help_wall_posts').update({ is_featured: false } as never).eq('id', post.id);
      setPosts(prev => prev.map(p => p.id === post.id ? { ...p, is_featured: false } : p));
    }
  }

  async function doDelete() {
    if (!deleteId) return;
    await supabase.from('help_wall_posts').delete().eq('id', deleteId);
    setPosts(prev => prev.filter(p => p.id !== deleteId));
    setDeleteId(null);
  }

  function openEdit(post: Post) {
    setDraft({
      author_name:  post.author_name,
      organization: post.organization ?? '',
      message:      post.message,
      image_url:    post.image_url ?? '',
      status:       post.status,
      is_featured:  post.is_featured,
      source_type:  post.source_type,
      category:     post.category ?? 'hoop',
    });
    setModalPost(post);
    setUploadError('');
  }

  async function uploadImage(file: File) {
    if (file.size > 8 * 1024 * 1024) { setUploadError(t('adminHelpWall.maxFileSize')); return; }
    setUploadError('');
    setUploading(true);
    const ext = file.name.split('.').pop() ?? 'jpg';
    const fn = `uploads/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from('helpwall').upload(fn, file, { upsert: false, contentType: file.type });
    if (error) { setUploadError(t('adminHelpWall.uploadError')); setUploading(false); return; }
    const { data } = supabase.storage.from('helpwall').getPublicUrl(fn);
    setDraft(d => ({ ...d, image_url: data.publicUrl }));
    setUploading(false);
  }

  async function saveEdit() {
    if (!modalPost || !draft.author_name.trim() || !draft.message.trim()) return;
    setSaving(true);
    const payload = {
      author_name:  draft.author_name.trim(),
      organization: draft.organization.trim() || null,
      message:      draft.message.trim(),
      image_url:    draft.image_url || null,
      status:       draft.status,
      is_featured:  draft.is_featured,
      category:     draft.category,
    };
    if (draft.is_featured) {
      await supabase.from('help_wall_posts').update({ is_featured: false } as never).neq('id', modalPost.id);
    }
    await supabase.from('help_wall_posts').update(payload as never).eq('id', modalPost.id);
    setSaving(false);
    setModalPost(null);
    fetchPosts();
  }

  async function saveNew() {
    if (!draft.author_name.trim() || !draft.message.trim()) return;
    setSaving(true);
    if (draft.is_featured) {
      await supabase.from('help_wall_posts').update({ is_featured: false } as never).eq('is_featured', true);
    }
    await supabase.from('help_wall_posts').insert({
      author_name:  draft.author_name.trim(),
      organization: draft.organization.trim() || null,
      message:      draft.message.trim(),
      image_url:    draft.image_url || null,
      status:       draft.status,
      is_featured:  draft.is_featured,
      source_type:  'internal',
      category:     draft.category,
    } as never);
    setSaving(false);
    setNewModal(false);
    fetchPosts();
  }

  const TABS: { key: TabKey; label: string; dotCls: string }[] = [
    { key: 'pending',  label: t('adminHelpWall.tabPending'), dotCls: 'bg-amber-400' },
    { key: 'approved', label: t('adminHelpWall.tabApproved'),    dotCls: 'bg-green-400' },
    { key: 'rejected', label: t('adminHelpWall.tabRejected'),      dotCls: 'bg-red-400/60' },
    { key: 'translations', label: t('adminHelpWall.tabTranslations'), dotCls: 'bg-blue-400' },
    { key: 'countries', label: t('adminHelpWall.tabCountries'), dotCls: 'bg-help-400' },
  ];

  const visiblePosts = activeTab === 'translations' || activeTab === 'countries'
    ? []
    : filteredByStatus(activeTab as Status);

  return (
    <AdminShell>
    <AdminAuthGuard>
      <div className="p-6 sm:p-8 max-w-5xl mx-auto space-y-6">
        <AdminPageHeader
          title={t('adminHelpWall.title')}
          description={t('adminHelpWall.description')}
          action={
            <div className="flex items-center gap-2 flex-wrap">
              <Link
                href="/admin/helpwall/creator"
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-white/[0.09] text-white/50 hover:text-white/80 hover:border-white/20 text-sm font-medium font-body transition-all"
              >
                <Sparkles className="w-4 h-4" />
                {t('adminHelpWall.creator')}
              </Link>
              <button
                onClick={() => { setDraft(EMPTY_DRAFT); setNewModal(true); setUploadError(''); }}
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-help-600 hover:bg-help-500 text-white text-sm font-medium font-body transition-colors"
              >
                <Plus className="w-4 h-4" />
                {t('adminHelpWall.new')}
              </button>
            </div>
          }
        />

        <HelpWallMotionSettings t={t} dateLocale={dateLocale} />

        {(activeTab === 'pending' || activeTab === 'approved' || activeTab === 'rejected') && (
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="w-3.5 h-3.5 text-white/30" />
            <button
              onClick={() => setCountryFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-xs font-body border transition-all ${
                countryFilter === 'all'
                  ? 'bg-white/[0.08] text-white border-white/[0.12]'
                  : 'text-white/35 border-white/[0.06] hover:text-white/60'
              }`}
            >
              {t('adminHelpWall.allCountries')}
            </button>
            {countries.map(c => (
              <button
                key={c.code}
                onClick={() => setCountryFilter(c.code)}
                className={`px-2.5 py-1 rounded-lg text-xs font-body border transition-all ${
                  countryFilter === c.code
                    ? 'bg-white/[0.08] text-white border-white/[0.12]'
                    : 'text-white/35 border-white/[0.06] hover:text-white/60'
                }`}
              >
                {c.code} {c.name}
              </button>
            ))}
          </div>
        )}

        <div className="flex gap-1 p-1 rounded-xl bg-white/[0.03] border border-white/[0.06] w-fit">
          {TABS.map(tab => {
            const count  = tab.key === 'translations' || tab.key === 'countries' ? 0 : filteredByStatus(tab.key as Status).length;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium font-body transition-all ${
                  active ? 'bg-white/[0.08] text-white border border-white/[0.08]' : 'text-white/38 hover:text-white/68'
                }`}
              >
                {active && <span className={`w-1.5 h-1.5 rounded-full ${tab.dotCls}`} />}
                {tab.label}
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center ${
                  active ? 'bg-white/[0.08] text-white/70' : 'text-white/20'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {activeTab === 'translations' ? (
          <TranslationsTab posts={filteredPosts.filter(p => p.status === 'approved')} onOpenDetail={openDetail} t={t} dateLocale={dateLocale} />
        ) : activeTab === 'countries' ? (
          <CountriesTab countries={countries} posts={posts} onReorder={fetchCountries} t={t} />
        ) : loading ? (
          <div className="py-14 text-center text-white/28 font-body text-sm flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" /> {t('adminHelpWall.loading')}
          </div>
        ) : visiblePosts.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-white/22 font-body text-sm">
              {activeTab === 'pending'
                ? t('adminHelpWall.noPending')
                : activeTab === 'approved'
                ? t('adminHelpWall.noApproved')
                : t('adminHelpWall.noRejected')}
            </p>
            {activeTab === 'pending' && (
              <p className="text-white/14 font-body text-xs mt-2">{t('adminHelpWall.pendingHint')}</p>
            )}
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            <div className="space-y-3">
              {visiblePosts.map((post, i) => (
                <ReviewCard
                  key={post.id}
                  post={post}
                  index={i}
                  t={t}
                  onApprove={() => setStatus(post.id, 'approved')}
                  onReject={() => setStatus(post.id, 'rejected')}
                  onRestore={() => setStatus(post.id, 'approved')}
                  onUnapprove={() => setStatus(post.id, 'rejected')}
                  onFeature={() => toggleFeatured(post)}
                  onEdit={() => openEdit(post)}
                  onDelete={() => setDeleteId(post.id)}
                  onOpenDetail={() => openDetail(post)}
                />
              ))}
            </div>
          </AnimatePresence>
        )}
      </div>

      <AnimatePresence>
        {(modalPost || newModal) && (
          <PostModal
            title={newModal ? t('adminHelpWall.newMessage') : t('adminHelpWall.editMessage')}
            draft={draft}
            setDraft={setDraft}
            saving={saving}
            uploading={uploading}
            uploadError={uploadError}
            onUpload={uploadImage}
            onSave={newModal ? saveNew : saveEdit}
            onClose={() => { setModalPost(null); setNewModal(false); }}
            isNew={newModal}
            t={t}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteId && (
          <SimpleModal title={t('adminHelpWall.deleteTitle')} onClose={() => setDeleteId(null)}>
            <p className="text-sm text-white/40 font-body mb-6">{t('adminHelpWall.deleteBody')}</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 rounded-xl text-sm font-body text-white/45 border border-white/[0.08] hover:text-white/75 transition-all">
                {t('adminHelpWall.cancel')}
              </button>
              <button onClick={doDelete} className="flex-1 py-2.5 rounded-xl text-sm font-body bg-red-600 hover:bg-red-500 text-white transition-all">
                {t('adminHelpWall.delete')}
              </button>
            </div>
          </SimpleModal>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {detailPost && (
          <MessageDetailModal
            post={detailPost}
            translations={detailTranslations}
            loading={detailLoading}
            onClose={() => { setDetailPost(null); setDetailTranslations([]); }}
            editingTranslation={editingTranslation}
            setEditingTranslation={setEditingTranslation}
            onSaveTranslation={(lang, msg) => saveTranslation(detailPost.id, lang, msg)}
            t={t}
            dateLocale={dateLocale}
          />
        )}
      </AnimatePresence>
    </AdminAuthGuard>
    </AdminShell>
  );
}

// ─── Post form modal ────────────────────────────────────────────

function PostModal({
  title, draft, setDraft, saving, uploading, uploadError,
  onUpload, onSave, onClose, isNew, t,
}: {
  title: string;
  draft: PostDraft;
  setDraft: React.Dispatch<React.SetStateAction<PostDraft>>;
  saving: boolean;
  uploading: boolean;
  uploadError: string;
  onUpload: (file: File) => void;
  onSave: () => void;
  onClose: () => void;
  isNew: boolean;
  t: TFn;
}) {
  const fileRef = React.useRef<HTMLInputElement>(null);

  const categoryOptions = [
    { value: 'hoop', label: t('adminHelpWall.catHoop') },
    { value: 'motivatie', label: t('adminHelpWall.catMotivatie') },
    { value: 'rust', label: t('adminHelpWall.catRust') },
    { value: 'doorzetten', label: t('adminHelpWall.catDoorzetten') },
    { value: 'partners', label: t('adminHelpWall.catPartners') },
  ];

  const statusOptions = [
    { value: 'pending', label: t('adminHelpWall.statusPendingOpt') },
    { value: 'approved', label: t('adminHelpWall.statusApprovedOpt') },
    { value: 'rejected', label: t('adminHelpWall.statusRejectedOpt') },
  ];

  return (
    <SimpleModal title={title} onClose={onClose}>
      <div className="space-y-4 max-h-[68vh] overflow-y-auto pr-1">
        <AdminField label={t('adminHelpWall.nameLabel')}>
          <AdminInput
            value={draft.author_name}
            onChange={e => setDraft(d => ({ ...d, author_name: e.target.value }))}
            placeholder={t('adminHelpWall.namePlaceholder')}
          />
        </AdminField>
        <AdminField label={t('adminHelpWall.organization')} hint={t('adminHelpWall.organizationHint')}>
          <AdminInput
            value={draft.organization}
            onChange={e => setDraft(d => ({ ...d, organization: e.target.value }))}
            placeholder={t('adminHelpWall.organizationPlaceholder')}
          />
        </AdminField>
        <AdminField label={t('adminHelpWall.messageLabel')}>
          <textarea
            value={draft.message}
            onChange={e => setDraft(d => ({ ...d, message: e.target.value }))}
            rows={4}
            placeholder={t('adminHelpWall.messagePlaceholder')}
            className="w-full px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 placeholder-white/20 font-body text-sm outline-none focus:border-help-500/40 transition-all resize-none"
          />
        </AdminField>

        <div>
          <label className="block text-xs font-medium text-white/40 font-body tracking-wide uppercase mb-1.5">{t('adminHelpWall.image')}</label>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={e => e.target.files?.[0] && onUpload(e.target.files[0])}
          />
          {draft.image_url ? (
            <div className="relative rounded-xl overflow-hidden aspect-video border border-white/[0.09] group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={draft.image_url} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                <button type="button" onClick={() => fileRef.current?.click()} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 text-white text-xs font-body">
                  <Upload className="w-3 h-3" /> {t('adminHelpWall.replace')}
                </button>
                <button type="button" onClick={() => setDraft(d => ({ ...d, image_url: '' }))} className="w-8 h-8 rounded-lg bg-rose-500/20 flex items-center justify-center text-rose-400">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="w-full h-20 rounded-xl border-2 border-dashed border-white/[0.09] flex items-center justify-center gap-2 text-white/28 hover:text-white/55 hover:border-white/18 transition-all text-xs font-body"
            >
              {uploading
                ? <><Loader2 className="w-4 h-4 animate-spin" /> {t('adminHelpWall.uploading')}</>
                : <><Upload className="w-4 h-4" /> {t('adminHelpWall.uploadImage')}</>
              }
            </button>
          )}
          {uploadError && <p className="text-red-400/75 text-xs font-body mt-1">{uploadError}</p>}
        </div>

        <AdminField label={t('adminHelpWall.category')}>
          <select
            value={draft.category}
            onChange={e => setDraft(d => ({ ...d, category: e.target.value }))}
            className="w-full px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 font-body text-sm outline-none focus:border-help-500/40 transition-all"
          >
            {categoryOptions.map(o => <option key={o.value} value={o.value} className="bg-[#0c0f18]">{o.label}</option>)}
          </select>
        </AdminField>

        <AdminField label={t('adminHelpWall.status')}>
          <select
            value={draft.status}
            onChange={e => setDraft(d => ({ ...d, status: e.target.value as Status }))}
            className="w-full px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 font-body text-sm outline-none focus:border-help-500/40 transition-all"
          >
            {statusOptions.map(o => <option key={o.value} value={o.value} className="bg-[#0c0f18]">{o.label}</option>)}
          </select>
        </AdminField>

        <div className="flex items-center justify-between py-1 px-1">
          <span className="text-sm text-white/48 font-body">{t('adminHelpWall.featuredLabel')}</span>
          <button
            type="button"
            onClick={() => setDraft(d => ({ ...d, is_featured: !d.is_featured }))}
            className={`relative w-9 h-5 rounded-full border transition-all duration-200 ${
              draft.is_featured ? 'bg-help-600 border-help-500' : 'bg-white/[0.06] border-white/[0.1]'
            }`}
          >
            <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-all duration-200 ${draft.is_featured ? 'left-[18px]' : 'left-0.5'}`} />
          </button>
        </div>
      </div>

      <div className="flex gap-3 pt-3 mt-3 border-t border-white/[0.06]">
        <button onClick={onClose} className="flex-1 py-2.5 rounded-xl text-sm font-body text-white/40 border border-white/[0.08] hover:text-white/75 transition-all">
          {t('adminHelpWall.cancel')}
        </button>
        <button
          onClick={onSave}
          disabled={!draft.author_name.trim() || !draft.message.trim() || saving || uploading}
          className="flex-1 py-2.5 rounded-xl text-sm font-body bg-help-600 hover:bg-help-500 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-all"
        >
          {saving ? t('adminHelpWall.saving') : isNew ? t('adminHelpWall.add') : t('adminHelpWall.save')}
        </button>
      </div>
    </SimpleModal>
  );
}

// ─── Translations tab ──────────────────────────────────────────

function TranslationsTab({ posts, onOpenDetail, t, dateLocale }: { posts: Post[]; onOpenDetail: (p: Post) => void; t: TFn; dateLocale: string }) {
  const [translationStatuses, setTranslationStatuses] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const postIds = posts.map(p => p.id);
      if (!postIds.length) { setLoading(false); return; }
      const { data } = await supabase
        .from('help_wall_translations')
        .select('post_id, translation_status')
        .in('post_id', postIds);
      const counts: Record<string, number> = {};
      for (const tr of (data as { post_id: string; translation_status: string }[] | null) ?? []) {
        if (tr.translation_status === 'translated' || tr.translation_status === 'approved') {
          counts[tr.post_id] = (counts[tr.post_id] ?? 0) + 1;
        }
      }
      setTranslationStatuses(counts);
      setLoading(false);
    })();
  }, [posts.map(p => p.id).join(',')]);

  if (loading) {
    return (
      <div className="py-14 text-center text-white/28 font-body text-sm flex items-center justify-center gap-2">
        <Loader2 className="w-4 h-4 animate-spin" /> {t('adminHelpWall.translationsLoading')}
      </div>
    );
  }

  if (!posts.length) {
    return <p className="py-16 text-center text-white/22 font-body text-sm">{t('adminHelpWall.noApproved')}</p>;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-xs text-white/30 font-body mb-2">
        <Languages className="w-3.5 h-3.5" />
        {t('adminHelpWall.translationStatus')} ({t('adminHelpWall.targetLanguages')}: {TARGET_LANGUAGES.join(', ')})
      </div>
      {posts.map((post) => {
        const translatedCount = translationStatuses[post.id] ?? 0;
        const totalNeeded = TARGET_LANGUAGES.filter(l => l !== post.original_language).length;
        const pct = totalNeeded > 0 ? Math.round((translatedCount / totalNeeded) * 100) : 100;
        return (
          <div
            key={post.id}
            className="rounded-2xl border border-white/[0.07] bg-white/[0.025] hover:border-help-500/20 transition-all duration-300 overflow-hidden cursor-pointer"
            onClick={() => onOpenDetail(post)}
          >
            <div className="flex gap-4 p-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold text-white/85 font-body truncate">{post.author_name}</span>
                  {post.country_code && (
                    <span className="text-[10px] text-white/25 font-body flex items-center gap-0.5">
                      <Flag className="w-2.5 h-2.5" /> {post.country_code}
                    </span>
                  )}
                </div>
                <p className="text-sm text-white/50 font-body line-clamp-2 mb-2">&ldquo;{post.message}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className="flex-1 max-w-[200px] h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${pct === 100 ? 'bg-green-500/60' : pct > 0 ? 'bg-help-500/60' : 'bg-white/10'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-white/30 font-body">{translatedCount}/{totalNeeded} {t('adminHelpWall.translated')}</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-white/20 flex-shrink-0 mt-1" />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Countries tab ──────────────────────────────────────────────

function CountriesTab({ countries, posts, onReorder, t }: { countries: Country[]; posts: Post[]; onReorder: () => void; t: TFn }) {
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{ name: string; default_language: string; is_active: boolean; display_order: number }>({ name: '', default_language: '', is_active: true, display_order: 0 });
  const [saving, setSaving] = useState(false);

  function startEdit(c: Country) {
    setEditingCode(c.code);
    setEditForm({ name: c.name, default_language: c.default_language, is_active: c.is_active, display_order: c.display_order ?? 0 });
  }

  async function saveCountry(code: string) {
    setSaving(true);
    await supabase.from('countries').update({
      name: editForm.name,
      default_language: editForm.default_language,
      is_active: editForm.is_active,
      display_order: editForm.display_order,
    } as never).eq('code', code);
    setSaving(false);
    setEditingCode(null);
    onReorder();
  }

  const postCountByCountry = posts.reduce<Record<string, number>>((acc, p) => {
    if (p.country_code) acc[p.country_code] = (acc[p.country_code] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-xs text-white/30 font-body mb-2">
        <Flag className="w-3.5 h-3.5" />
        {t('adminHelpWall.countriesManage')}
      </div>
      {countries.map(c => {
        const isEditing = editingCode === c.code;
        const postCount = postCountByCountry[c.code] ?? 0;
        return (
          <div key={c.code} className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
            {isEditing ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <AdminField label="Code">
                    <span className="text-sm text-white/60 font-body">{c.code}</span>
                  </AdminField>
                  <AdminField label={t('adminHelpWall.countryName')}>
                    <AdminInput value={editForm.name} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))} />
                  </AdminField>
                  <AdminField label={t('adminHelpWall.countryDefaultLanguage')}>
                    <select
                      value={editForm.default_language}
                      onChange={e => setEditForm(f => ({ ...f, default_language: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 font-body text-sm outline-none focus:border-help-500/40"
                    >
                      {TARGET_LANGUAGES.map(l => (
                        <option key={l} value={l} className="bg-[#0c0f18]">{LANGUAGE_DISPLAY_NAMES[l]} ({l})</option>
                      ))}
                    </select>
                  </AdminField>
                  <AdminField label={t('adminHelpWall.countryDisplayOrder')}>
                    <AdminInput
                      type="number"
                      value={editForm.display_order}
                      onChange={e => setEditForm(f => ({ ...f, display_order: Number(e.target.value) }))}
                    />
                  </AdminField>
                </div>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-sm text-white/50 font-body">
                    <input type="checkbox" checked={editForm.is_active} onChange={e => setEditForm(f => ({ ...f, is_active: e.target.checked }))} className="accent-help-500" />
                    {t('adminHelpWall.countryActive')}
                  </label>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => saveCountry(c.code)} disabled={saving} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-help-600 hover:bg-help-500 disabled:opacity-40 text-white text-xs font-body font-medium transition-all">
                    {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />} {t('adminHelpWall.countrySave')}
                  </button>
                  <button onClick={() => setEditingCode(null)} className="px-3 py-2 rounded-lg border border-white/[0.08] text-white/40 hover:text-white/70 text-xs font-body transition-all">
                    {t('adminHelpWall.countryCancel')}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-white/40 font-body w-8">{c.code}</span>
                  <div>
                    <p className="text-sm font-semibold text-white/80 font-body">{c.name}</p>
                    <p className="text-[11px] text-white/30 font-body">
                      {LANGUAGE_DISPLAY_NAMES[c.default_language] ?? c.default_language} · {postCount} {t('adminHelpWall.countryMessages')} · {c.is_active ? t('adminHelpWall.countryActive') : t('adminHelpWall.countryInactive')}
                    </p>
                  </div>
                </div>
                <button onClick={() => startEdit(c)} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-white/[0.07] text-white/30 hover:text-white/70 hover:border-white/18 text-[11px] font-body transition-all">
                  <Pencil className="w-3 h-3" /> {t('adminHelpWall.countryEdit')}
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Message detail modal with translations ─────────────────────

function MessageDetailModal({
  post, translations, loading, onClose, editingTranslation, setEditingTranslation, onSaveTranslation, t, dateLocale,
}: {
  post: Post;
  translations: PostTranslation[];
  loading: boolean;
  onClose: () => void;
  editingTranslation: { lang: string; message: string } | null;
  setEditingTranslation: (v: { lang: string; message: string } | null) => void;
  onSaveTranslation: (lang: string, message: string) => void;
  t: TFn;
  dateLocale: string;
}) {
  return (
    <SimpleModal title={t('adminHelpWall.messageDetails')} onClose={onClose}>
      <div className="space-y-4 max-h-[68vh] overflow-y-auto pr-1">
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
          <div className="flex items-center gap-2 mb-2">
            <Globe className="w-3.5 h-3.5 text-help-400/60" />
            <span className="text-xs font-semibold text-white/50 font-body uppercase tracking-wide">{t('adminHelpWall.original')} ({post.original_language ?? 'nl'})</span>
          </div>
          <p className="text-sm text-white/80 font-body leading-relaxed">&ldquo;{post.message}&rdquo;</p>
          <p className="text-xs text-white/30 font-body mt-2">— {post.author_name}</p>
          {(post.city || post.country_code) && (
            <p className="text-[11px] text-white/20 font-body mt-1">{[post.city, post.country_code].filter(Boolean).join(', ')}</p>
          )}
        </div>

        <div>
          <div className="flex items-center gap-2 mb-3">
            <Languages className="w-3.5 h-3.5 text-blue-400/60" />
            <span className="text-xs font-semibold text-white/50 font-body uppercase tracking-wide">{t('adminHelpWall.translations')}</span>
          </div>
          {loading ? (
            <div className="flex items-center gap-2 text-white/28 text-sm font-body py-4">
              <Loader2 className="w-4 h-4 animate-spin" /> {t('adminHelpWall.loading')}
            </div>
          ) : (
            <div className="space-y-2">
              {TARGET_LANGUAGES.map(lang => {
                const tr = translations.find(t2 => t2.language_code === lang);
                const isEditing = editingTranslation?.lang === lang;
                const isOriginal = post.original_language === lang;

                return (
                  <div key={lang} className="rounded-lg border border-white/[0.05] bg-white/[0.015] p-3">
                    {isEditing ? (
                      <div className="space-y-2">
                        <textarea
                          value={editingTranslation!.message}
                          onChange={e => setEditingTranslation({ lang, message: e.target.value })}
                          rows={3}
                          className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white/85 font-body text-sm outline-none focus:border-help-500/40 resize-none"
                        />
                        <div className="flex gap-2">
                          <button onClick={() => onSaveTranslation(lang, editingTranslation!.message)} className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-help-600 hover:bg-help-500 text-white text-xs font-body font-medium transition-all">
                            <Check className="w-3 h-3" /> {t('adminHelpWall.saveTranslation')}
                          </button>
                          <button onClick={() => setEditingTranslation(null)} className="px-2.5 py-1.5 rounded-lg border border-white/[0.08] text-white/40 hover:text-white/70 text-xs font-body transition-all">
                            {t('adminHelpWall.cancel')}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-semibold text-white/50 font-body">{LANGUAGE_DISPLAY_NAMES[lang]} ({lang})</span>
                            {isOriginal && <span className="text-[9px] text-help-400/50 font-body">{t('adminHelpWall.originalLabel')}</span>}
                            {tr && (
                              <span className={`text-[9px] font-body px-1.5 py-0.5 rounded-full ${
                                tr.translation_status === 'approved' ? 'bg-green-500/10 text-green-400/70' :
                                tr.translation_status === 'translated' ? 'bg-blue-500/10 text-blue-400/70' :
                                tr.translation_status === 'pending' ? 'bg-amber-500/10 text-amber-400/70' :
                                'bg-red-500/10 text-red-400/70'
                              }`}>
                                {tr.translation_status}
                              </span>
                            )}
                          </div>
                          {tr ? (
                            <p className="text-sm text-white/65 font-body leading-relaxed">&ldquo;{tr.translated_message}&rdquo;</p>
                          ) : (
                            <p className="text-xs text-white/20 font-body italic">{t('adminHelpWall.noTranslation')}</p>
                          )}
                          {tr && (
                            <p className="text-[10px] text-white/15 font-body mt-1">Provider: {tr.provider ?? '-'} · {formatDate(tr.updated_at, dateLocale)}</p>
                          )}
                        </div>
                        {!isOriginal && (
                          <button
                            onClick={() => setEditingTranslation({ lang, message: tr?.translated_message ?? post.message })}
                            className="flex-shrink-0 flex items-center gap-1 px-2 py-1 rounded-lg border border-white/[0.06] text-white/25 hover:text-white/55 hover:border-white/15 text-[10px] font-body transition-all"
                          >
                            <Pencil className="w-3 h-3" /> {t('adminHelpWall.editTranslation')}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </SimpleModal>
  );
}

// ─── Simple modal wrapper ───────────────────────────────────────

function SimpleModal({ title, onClose, children }: {
  title: string; onClose: () => void; children: React.ReactNode;
}) {
  return (
    <>
      <motion.div
        className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      >
        <motion.div
          className="w-full max-w-md bg-[#0b0e18] border border-white/[0.09] rounded-2xl shadow-2xl p-6 space-y-4"
          initial={{ scale: 0.95, y: 12 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, y: 12 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          onClick={e => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-base font-semibold text-white font-heading">{title}</h2>
            <button
              onClick={onClose}
              className="w-7 h-7 flex items-center justify-center rounded-lg border border-white/[0.08] text-white/38 hover:text-white/78 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {children}
        </motion.div>
      </motion.div>
    </>
  );
}
