'use client';

import { useState, useRef, useMemo } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Send, Upload, X, Image as ImageIcon,
  CircleCheck as CheckCircle2, Loader as Loader2,
  Heart, Sparkles, Eye,
} from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { supabase } from '@/lib/supabase';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { localePath } from '@/lib/i18n/config';

// ─── Types ─────────────────────────────────────────────────────

type Template = 'quote_only' | 'image_quote' | 'partner';
type BgTheme  = 'space' | 'city_lights' | 'warm_glow' | 'calm_blue';

interface FormState {
  author_name:      string;
  organization:     string;
  message:          string;
  category:         string;
  template:         Template;
  highlight_word:   string;
  background_theme: BgTheme;
  image_url:        string;
  consent:          boolean;
}

const EMPTY: FormState = {
  author_name:      '',
  organization:     '',
  message:          '',
  category:         'hoop',
  template:         'quote_only',
  highlight_word:   '',
  background_theme: 'space',
  image_url:        '',
  consent:          false,
};

// ─── Config ─────────────────────────────────────────────────────

const TEMPLATES: { key: Template; label: string; icon: string; descKey: string }[] = [
  { key: 'quote_only',  label: 'Quote only',      icon: '✦', descKey: 'helpwallShare.templateOnly' },
  { key: 'image_quote', label: 'Image quote',     icon: '🖼', descKey: 'helpwallShare.templateImageQuote' },
  { key: 'partner',     label: 'Partner message', icon: '🤝', descKey: 'helpwallShare.templatePartner' },
];

const BG_THEMES: { key: BgTheme; label: string; gradient: string }[] = [
  { key: 'space',       label: 'Space',        gradient: 'linear-gradient(135deg,#040608 0%,#0d1120 50%,#080a14 100%)' },
  { key: 'city_lights', label: 'City Lights',  gradient: 'linear-gradient(135deg,#0a0a14 0%,#1a0a2e 50%,#0d0d1f 100%)' },
  { key: 'warm_glow',   label: 'Warm Glow',    gradient: 'linear-gradient(135deg,#100704 0%,#1a0c04 50%,#150906 100%)' },
  { key: 'calm_blue',   label: 'Calm Blue',    gradient: 'linear-gradient(135deg,#030810 0%,#051828 50%,#040c1e 100%)' },
];

const CATEGORIES: { key: string; labelKey: string; icon: string }[] = [
  { key: 'hoop',        labelKey: 'helpwallShare.catHoop',        icon: '❤️' },
  { key: 'motivatie',   labelKey: 'helpwallShare.catMotivatie',   icon: '🔥' },
  { key: 'rust',        labelKey: 'helpwallShare.catRust',        icon: '🌿' },
  { key: 'doorzetten',  labelKey: 'helpwallShare.catDoorzetten',  icon: '💪' },
  { key: 'partners',    labelKey: 'helpwallShare.catPartners',    icon: '🤝' },
];

// ─── Star background ────────────────────────────────────────────

function MiniStars() {
  const stars = useMemo(() => Array.from({ length: 80 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() < 0.7 ? 1 : 1.5,
    dur: 3 + Math.random() * 4,
    delay: Math.random() * 5,
  })), []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {stars.map(s => (
        <motion.div
          key={s.id}
          className="absolute rounded-full bg-white"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size }}
          animate={{ opacity: [0.1, 0.55, 0.1] }}
          transition={{ duration: s.dur, repeat: Infinity, delay: s.delay, ease: 'easeInOut' }}
        />
      ))}
      <motion.div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[500px] rounded-full"
        style={{ background: 'radial-gradient(ellipse at center,rgba(255,209,0,0.045) 0%,transparent 65%)' }}
        animate={{ scale: [1, 1.1, 1], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-0 right-0 w-[500px] h-[400px] rounded-full"
        style={{ background: 'radial-gradient(ellipse at center,rgba(59,130,246,0.035) 0%,transparent 65%)' }}
        animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.8, 0.4] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut', delay: 6 }}
      />
    </div>
  );
}

// ─── Highlighted message ────────────────────────────────────────

function HighlightedMessage({ message, highlight, className = '' }: {
  message: string; highlight: string; className?: string;
}) {
  const { t } = usePublicLocale();
  if (!highlight.trim() || !message) {
    return (
      <span className={className}>
        {message || <span className="opacity-30 italic">{t('helpwallShare.messagePlaceholder')}</span>}
      </span>
    );
  }
  const regex = new RegExp(`(${highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = message.split(regex);
  return (
    <span className={className}>
      {parts.map((part, i) =>
        regex.test(part)
          ? <span key={i} className="text-help-400">{part}</span>
          : <span key={i}>{part}</span>
      )}
    </span>
  );
}

// ─── Live preview card ──────────────────────────────────────────
// Mirrors the public Help Wall card exactly

function PreviewCard({ form }: { form: FormState }) {
  const { t } = usePublicLocale();
  const theme    = BG_THEMES.find(bg => bg.key === form.background_theme) ?? BG_THEMES[0];
  const hasImage = !!form.image_url;
  const isPartner = form.template === 'partner';

  // Adaptive font size: longer message → smaller text
  const msgLen = form.message.length;
  const quoteCls = msgLen > 200
    ? 'text-sm sm:text-base'
    : msgLen > 100
    ? 'text-base sm:text-lg'
    : 'text-lg sm:text-2xl';

  return (
    <div>
      {/* Label */}
      <div className="flex items-center gap-1.5 mb-3">
        <Eye className="w-3 h-3 text-white/25" />
        <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-white/25 font-body">{t('helpwallShare.previewLabel')}</p>
      </div>

      {/* Card — matches public Help Wall card proportions */}
      <div
        className="relative rounded-2xl overflow-hidden border border-white/[0.1] shadow-[0_0_60px_rgba(0,0,0,0.65)] hover:border-white/[0.16] transition-all duration-500"
        style={{ background: theme.gradient }}
      >
        {/* Inner nebula */}
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 25% 20%,rgba(255,209,0,0.055) 0%,transparent 55%)' }} />

        {/* Image layer */}
        {hasImage && (
          <div className="relative w-full aspect-video overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={form.image_url} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
            {isPartner && (
              <div className="absolute inset-0 flex items-center justify-center px-6">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={form.image_url} alt="" className="max-h-16 max-w-[55%] object-contain opacity-85" />
              </div>
            )}
          </div>
        )}

        {/* Content */}
        <div className={`relative z-10 ${hasImage && !isPartner ? 'absolute bottom-0 left-0 right-0 p-5 sm:p-6' : 'p-6 sm:p-8'} ${!hasImage ? 'min-h-[240px] flex flex-col justify-end' : ''}`}>
          {isPartner && form.organization && (
            <p className="text-[9px] font-semibold tracking-widest uppercase text-help-500/60 font-body mb-2">{form.organization}</p>
          )}

          {/* Decorative large quotemark */}
          {!hasImage && (
            <div className="absolute top-4 right-5 text-[80px] leading-none text-white/[0.025] font-heading select-none pointer-events-none">&ldquo;</div>
          )}

          <blockquote className={`font-body leading-relaxed mb-4 font-medium ${quoteCls} ${hasImage ? 'text-white drop-shadow-lg' : 'text-white/90'}`}>
            &ldquo;
            <HighlightedMessage message={form.message} highlight={form.highlight_word} />
            &rdquo;
          </blockquote>

          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-white/60 font-body">
                {form.author_name || <span className="opacity-30">{t('helpwallShare.authorPlaceholder')}</span>}
              </p>
              {form.organization && !isPartner && (
                <p className="text-[10px] text-white/30 font-body mt-0.5">{form.organization}</p>
              )}
            </div>
            {/* Mock like button */}
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-white/[0.07] text-white/25 text-xs font-body">
              <Heart className="w-3 h-3" /> 0
            </div>
          </div>
        </div>
      </div>

      {/* Meta chips */}
      <div className="flex flex-wrap gap-1.5 mt-3">
        <span className="px-2 py-0.5 rounded-full text-[10px] font-body border border-white/[0.07] text-white/28">
          {TEMPLATES.find(t => t.key === form.template)?.icon}{' '}
          {TEMPLATES.find(t => t.key === form.template)?.label}
        </span>
        <span className="px-2 py-0.5 rounded-full text-[10px] font-body border border-white/[0.07] text-white/28">
          {CATEGORIES.find(c => c.key === form.category)?.icon}{' '}
          {t(CATEGORIES.find(c => c.key === form.category)?.labelKey ?? '')}
        </span>
        <span className="px-2 py-0.5 rounded-full text-[10px] font-body border border-amber-500/20 text-amber-400/60">
          {t('helpwallShare.statusPending')}
        </span>
      </div>

      <p className="text-[11px] text-white/20 font-body mt-3 leading-relaxed italic">
        {t('helpwallShare.previewFootnote')}
      </p>
    </div>
  );
}

// ─── Input helper ───────────────────────────────────────────────

const inputCls = (err?: string) =>
  `w-full px-4 py-3 rounded-xl bg-white/[0.04] border text-white/90 placeholder-white/18 font-body text-sm outline-none focus:border-help-500/45 focus:bg-white/[0.06] transition-all ${
    err ? 'border-red-500/45' : 'border-white/[0.09]'
  }`;

// ─── Main page ──────────────────────────────────────────────────

export default function HelpWallSharePage() {
  const { t, locale } = usePublicLocale();
  const [form, setForm] = useState<FormState>(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function upd<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm(f => ({ ...f, [key]: value }));
    setErrors(e => ({ ...e, [key]: undefined }));
  }

  function validate(): boolean {
    const e: Partial<Record<keyof FormState, string>> = {};
    if (!form.author_name.trim())        e.author_name = t('helpwallShare.errorNameRequired');
    if (!form.message.trim())            e.message     = t('helpwallShare.errorMessageRequired');
    if (form.message.trim().length < 10) e.message     = t('helpwallShare.errorMessageShort');
    if (form.message.trim().length > 500) e.message    = t('helpwallShare.errorMessageLong');
    if (!form.consent)                   e.consent     = t('helpwallShare.errorConsent');
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function uploadImage(file: File) {
    if (file.size > 8 * 1024 * 1024) { setUploadError(t('helpwallShare.errorImageSize')); return; }
    if (!file.type.startsWith('image/')) { setUploadError(t('helpwallShare.errorImageType')); return; }
    setUploadError('');
    setUploading(true);
    const ext = file.name.split('.').pop() ?? 'jpg';
    const filename = `uploads/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from('helpwall').upload(filename, file, { upsert: false, contentType: file.type });
    if (error) { setUploadError(t('helpwallShare.errorUpload')); setUploading(false); return; }
    const { data } = supabase.storage.from('helpwall').getPublicUrl(filename);
    upd('image_url', data.publicUrl);
    setUploading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    const { error } = await supabase.from('help_wall_posts').insert({
      author_name:      form.author_name.trim(),
      organization:     form.organization.trim() || null,
      message:          form.message.trim(),
      category:         form.category,
      template:         form.template,
      highlight_word:   form.highlight_word.trim() || null,
      background_theme: form.background_theme,
      image_url:        form.image_url || null,
      status:           'pending',
      source_type:      'external',
      text_position:    'bottom',
      text_color:       'white',
      accent_color:     'orange',
    } as never);
    setSubmitting(false);
    if (!error) setSubmitted(true);
  }

  // ─── Success ────────────────────────────────────────────────

  if (submitted) {
    return (
      <AppLayout>
        <MiniStars />
        <div className="relative z-10 min-h-screen flex items-center justify-center px-4 pt-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.93, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-md w-full text-center"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, duration: 0.5, ease: 'backOut' }}
              className="w-20 h-20 rounded-full bg-green-500/12 border border-green-500/22 flex items-center justify-center mx-auto mb-6"
            >
              <CheckCircle2 className="w-9 h-9 text-green-400" />
            </motion.div>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-white mb-3">{t('helpwallShare.successHeading')}</h2>
            <p className="text-white/50 font-body leading-relaxed mb-2 text-sm sm:text-base">
              {t('helpwallShare.successBody')}
            </p>
            <p className="text-white/25 font-body text-sm mb-10 italic">
              {t('helpwallShare.successNote')}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href={localePath('/HelpWall', locale)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-help-600 hover:bg-help-500 text-white font-body text-sm font-medium transition-all hover:shadow-[0_0_20px_rgba(255,209,0,0.18)]"
              >
                <Heart className="w-4 h-4" />
                {t('helpwallShare.successViewWall')}
              </Link>
              <button
                onClick={() => { setForm(EMPTY); setSubmitted(false); }}
                className="inline-flex items-center justify-center px-5 py-3 rounded-xl border border-white/[0.09] text-white/45 hover:text-white/75 hover:border-white/18 font-body text-sm transition-all"
              >
                {t('helpwallShare.successAnother')}
              </button>
            </div>
          </motion.div>
        </div>
      </AppLayout>
    );
  }

  // ─── Creator layout ─────────────────────────────────────────

  return (
    <AppLayout>
      <MiniStars />

      <div className="relative z-10 min-h-screen pt-24 pb-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">

          {/* Back */}
          <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
            <Link
              href={localePath('/HelpWall', locale)}
              className="inline-flex items-center gap-1.5 text-white/28 hover:text-white/65 font-body text-sm transition-colors mb-8"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {t('helpwallShare.backToWall')}
            </Link>
          </motion.div>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.05 }}
            className="mb-10"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-help-500/25 bg-help-500/[0.06] mb-4">
              <Sparkles className="w-3 h-3 text-help-400" />
              <span className="text-[11px] font-semibold tracking-widest uppercase text-help-400 font-body">{t('helpwallShare.badge')}</span>
            </div>
            <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-5xl text-white mb-3 leading-[1.1]">
              {t('helpwallShare.heading')}
            </h1>
            <p className="text-white/38 font-body leading-relaxed text-sm sm:text-base max-w-xl">
              {t('helpwallShare.subheading')}
            </p>
          </motion.div>

          {/* Two-column layout — form left, sticky preview right */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12 }}
            className="grid grid-cols-1 lg:grid-cols-[1fr_440px] gap-8 xl:gap-12 items-start"
          >
            {/* ── Form ── */}
            <form onSubmit={handleSubmit} className="space-y-6">

              {/* Template */}
              <div>
                <p className="text-xs font-medium text-white/40 font-body tracking-wide uppercase mb-2">{t('helpwallShare.fieldTemplate')}</p>
                <div className="grid grid-cols-3 gap-2">
                  {TEMPLATES.map(tpl => (
                    <button
                      key={tpl.key}
                      type="button"
                      onClick={() => upd('template', tpl.key)}
                      className={`flex flex-col items-start gap-1 p-3 rounded-xl border text-left transition-all ${
                        form.template === tpl.key
                          ? 'border-help-500/40 bg-help-500/[0.07] text-white'
                          : 'border-white/[0.07] bg-white/[0.02] text-white/38 hover:text-white/65 hover:border-white/13'
                      }`}
                    >
                      <span className="text-lg leading-none">{tpl.icon}</span>
                      <span className="text-xs font-semibold font-body leading-tight mt-1">{tpl.label}</span>
                      <span className="text-[10px] text-white/22 font-body">{t(tpl.descKey)}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Name + Organization */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium text-white/40 font-body tracking-wide uppercase mb-2">
                    {t('helpwallShare.fieldName')} <span className="text-help-400 normal-case tracking-normal font-normal">*</span>
                  </p>
                  <input
                    type="text"
                    value={form.author_name}
                    onChange={e => upd('author_name', e.target.value)}
                    placeholder={t('helpwallShare.fieldNamePlaceholder')}
                    className={inputCls(errors.author_name)}
                  />
                  {errors.author_name && <p className="text-red-400/70 text-xs font-body mt-1">{errors.author_name}</p>}
                </div>
                <div>
                  <p className="text-xs font-medium text-white/40 font-body tracking-wide uppercase mb-2">
                    {t('helpwallShare.fieldOrg')} <span className="text-white/20 normal-case tracking-normal font-normal">({t('common.optional').toLowerCase()})</span>
                  </p>
                  <input
                    type="text"
                    value={form.organization}
                    onChange={e => upd('organization', e.target.value)}
                    placeholder={t('helpwallShare.fieldOrgPlaceholder')}
                    className={inputCls()}
                  />
                </div>
              </div>

              {/* Message */}
              <div>
                <p className="text-xs font-medium text-white/40 font-body tracking-wide uppercase mb-2">
                  {t('helpwallShare.fieldMessage')} <span className="text-help-400 normal-case tracking-normal font-normal">*</span>
                </p>
                <textarea
                  value={form.message}
                  onChange={e => upd('message', e.target.value)}
                  placeholder={t('helpwallShare.fieldMessagePlaceholder')}
                  rows={5}
                  className={`${inputCls(errors.message)} resize-none`}
                />
                <div className="flex items-center justify-between mt-1">
                  {errors.message
                    ? <p className="text-red-400/70 text-xs font-body">{errors.message}</p>
                    : <span />
                  }
                  <span className={`text-[11px] font-body tabular-nums ${form.message.length > 500 ? 'text-red-400' : 'text-white/18'}`}>
                    {form.message.length}/500
                  </span>
                </div>
              </div>

              {/* Highlight word */}
              <div>
                <p className="text-xs font-medium text-white/40 font-body tracking-wide uppercase mb-2">
                  {t('helpwallShare.fieldHighlight')} <span className="text-white/20 normal-case tracking-normal font-normal">({t('common.optional').toLowerCase()})</span>
                </p>
                <input
                  type="text"
                  value={form.highlight_word}
                  onChange={e => upd('highlight_word', e.target.value)}
                  placeholder={t('helpwallShare.fieldHighlightPlaceholder')}
                  className={inputCls()}
                />
              </div>

              {/* Category + Background */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium text-white/40 font-body tracking-wide uppercase mb-2">{t('helpwallShare.fieldCategory')}</p>
                  <select
                    value={form.category}
                    onChange={e => upd('category', e.target.value)}
                    className={inputCls()}
                  >
                    {CATEGORIES.map(c => (
                      <option key={c.key} value={c.key} className="bg-[#0c0f18]">{c.icon} {t(c.labelKey)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <p className="text-xs font-medium text-white/40 font-body tracking-wide uppercase mb-2">{t('helpwallShare.fieldBackground')}</p>
                  <select
                    value={form.background_theme}
                    onChange={e => upd('background_theme', e.target.value as BgTheme)}
                    className={inputCls()}
                  >
                    {BG_THEMES.map(bg => (
                      <option key={bg.key} value={bg.key} className="bg-[#0c0f18]">{bg.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Image upload */}
              <div>
                <p className="text-xs font-medium text-white/40 font-body tracking-wide uppercase mb-2">
                  {t('helpwallShare.fieldImage')} <span className="text-white/20 normal-case tracking-normal font-normal">({t('helpwallShare.fieldImageHint')})</span>
                </p>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={e => { if (e.target.files?.[0]) uploadImage(e.target.files[0]); }}
                />
                <AnimatePresence mode="wait">
                  {form.image_url ? (
                    <motion.div
                      key="img"
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      className="relative rounded-xl overflow-hidden aspect-video border border-white/[0.09] group"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={form.image_url} alt="" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                        <button type="button" onClick={() => fileRef.current?.click()} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-body min-h-[40px]">
                          <Upload className="w-3 h-3" /> {t('helpwallShare.replaceButton')}
                        </button>
                        <button type="button" onClick={() => { upd('image_url', ''); setUploadError(''); }} className="w-10 h-10 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 flex items-center justify-center text-rose-400">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.button
                      key="dropzone"
                      type="button"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onClick={() => !uploading && fileRef.current?.click()}
                      onDrop={e => { e.preventDefault(); setDragOver(false); if (e.dataTransfer.files?.[0]) uploadImage(e.dataTransfer.files[0]); }}
                      onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                      onDragLeave={() => setDragOver(false)}
                      disabled={uploading}
                      className={`w-full h-28 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-2 transition-all ${
                        dragOver ? 'border-help-500/50 bg-help-500/[0.06]' : 'border-white/[0.09] bg-white/[0.02] hover:border-white/17 hover:bg-white/[0.035]'
                      } ${uploading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
                    >
                      {uploading ? (
                        <><Loader2 className="w-5 h-5 text-help-400 animate-spin" /><span className="text-white/32 text-xs font-body">{t('helpwallShare.uploading')}</span></>
                      ) : (
                        <>
                          <ImageIcon className={`w-5 h-5 ${dragOver ? 'text-help-400' : 'text-white/20'}`} />
                          <div className="text-center px-4">
                            <p className="text-white/38 text-xs font-body font-medium">{dragOver ? t('helpwallShare.dropRelease') : t('helpwallShare.dropIdle')}</p>
                            <p className="text-white/18 text-[10px] font-body mt-0.5">{t('helpwallShare.dropHint')}</p>
                          </div>
                        </>
                      )}
                    </motion.button>
                  )}
                </AnimatePresence>
                {uploadError && <p className="text-red-400/70 text-xs font-body mt-1">{uploadError}</p>}
              </div>

              {/* Preview on mobile — between upload and consent */}
              <div className="lg:hidden">
                <PreviewCard form={form} />
              </div>

              {/* Consent */}
              <div>
                <label className="flex items-start gap-3 cursor-pointer group select-none">
                  <div
                    role="checkbox"
                    aria-checked={form.consent}
                    onClick={() => upd('consent', !form.consent)}
                    className={`mt-0.5 w-5 h-5 min-w-[20px] flex-shrink-0 rounded-md border transition-all flex items-center justify-center ${
                      form.consent
                        ? 'bg-help-600 border-help-500'
                        : errors.consent
                          ? 'border-red-500/50 bg-white/[0.03]'
                          : 'border-white/[0.14] bg-white/[0.03] group-hover:border-white/28'
                    }`}
                  >
                    {form.consent && (
                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.18, ease: 'backOut' }}>
                        <CheckCircle2 className="w-3 h-3 text-white" />
                      </motion.div>
                    )}
                  </div>
                  <span className="text-xs text-white/38 font-body leading-relaxed pt-0.5">
                    {t('helpwallShare.consentLabel')}
                  </span>
                </label>
                {errors.consent && <p className="text-red-400/70 text-xs font-body mt-1 ml-8">{errors.consent}</p>}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={submitting || uploading}
                className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-help-600 hover:bg-help-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-body font-medium text-sm transition-all duration-200 hover:shadow-[0_0_28px_rgba(255,209,0,0.2)] active:scale-[0.99]"
              >
                {submitting
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> {t('helpwallShare.submitLoading')}</>
                  : <><Send className="w-4 h-4" /> {t('helpwallShare.submit')}</>
                }
              </button>
            </form>

            {/* ── Sticky preview — desktop only ── */}
            <motion.div
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, delay: 0.22 }}
              className="hidden lg:block sticky top-8"
            >
              <PreviewCard form={form} />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </AppLayout>
  );
}
