'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Save, Star, Upload, X, Image as ImageIcon, Sparkles, Loader as Loader2, CircleCheck as CheckCircle2, Eye } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import { AdminField } from '@/components/admin/AdminField';
import { createClient } from '@supabase/supabase-js';

const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

// ─── Types ────────────────────────────────────────────────────

type Template = 'quote_only' | 'image_quote' | 'partner' | 'quote_of_week';
type BgTheme = 'space' | 'city_lights' | 'mountains' | 'warm_glow' | 'calm_blue';
type Status = 'pending' | 'approved';

interface CreatorForm {
  message: string;
  author_name: string;
  organization: string;
  category: string;
  template: Template;
  highlight_word: string;
  background_theme: BgTheme;
  image_url: string;
  is_featured: boolean;
  status: Status;
}

const EMPTY: CreatorForm = {
  message: '',
  author_name: '',
  organization: '',
  category: 'hoop',
  template: 'quote_only',
  highlight_word: '',
  background_theme: 'space',
  image_url: '',
  is_featured: false,
  status: 'approved',
};

// ─── Template config ──────────────────────────────────────────

const TEMPLATES: { key: Template; label: string; desc: string; icon: string }[] = [
  { key: 'quote_only',     label: 'Quote only',        desc: 'Alleen tekst, geen afbeelding',        icon: '✦' },
  { key: 'image_quote',    label: 'Image quote',       desc: 'Afbeelding met quote overlay',          icon: '🖼' },
  { key: 'partner',        label: 'Partner message',   desc: 'Partner stijl met logo/afbeelding',    icon: '🤝' },
  { key: 'quote_of_week',  label: 'Quote van de Week', desc: 'Uitgelichte boodschap bovenaan',       icon: '⭐' },
];

const BG_THEMES: { key: BgTheme; label: string; gradient: string }[] = [
  { key: 'space',       label: 'Space',        gradient: 'linear-gradient(135deg, #040608 0%, #0d1120 50%, #080a14 100%)' },
  { key: 'city_lights', label: 'City Lights',  gradient: 'linear-gradient(135deg, #0a0a14 0%, #1a0a2e 50%, #0d0d1f 100%)' },
  { key: 'mountains',   label: 'Mountains',    gradient: 'linear-gradient(135deg, #050b14 0%, #0a1628 50%, #0d1f2d 100%)' },
  { key: 'warm_glow',   label: 'Warm Glow',    gradient: 'linear-gradient(135deg, #100704 0%, #1a0c04 50%, #150906 100%)' },
  { key: 'calm_blue',   label: 'Calm Blue',    gradient: 'linear-gradient(135deg, #030810 0%, #051828 50%, #040c1e 100%)' },
];

const CATEGORIES = [
  { key: 'hoop',       label: 'Hoop',       icon: '❤️' },
  { key: 'motivatie',  label: 'Motivatie',  icon: '🔥' },
  { key: 'rust',       label: 'Rust',       icon: '🌿' },
  { key: 'doorzetten', label: 'Doorzetten', icon: '💪' },
  { key: 'partners',   label: 'Partners',   icon: '🤝' },
];

// ─── Highlighted message renderer ────────────────────────────

function HighlightedMessage({
  message,
  highlight,
  className = '',
}: {
  message: string;
  highlight: string;
  className?: string;
}) {
  if (!highlight.trim() || !message) {
    return <span className={className}>{message || <span className="opacity-30 italic">Jouw boodschap verschijnt hier...</span>}</span>;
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

// ─── Live preview card ────────────────────────────────────────

function PreviewCard({ form }: { form: CreatorForm }) {
  const theme = BG_THEMES.find(t => t.key === form.background_theme) ?? BG_THEMES[0];
  const isQuoteOfWeek = form.template === 'quote_of_week';
  const isPartner = form.template === 'partner';
  const hasImage = !!form.image_url;

  return (
    <div className="sticky top-6">
      <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-white/30 font-body mb-3 flex items-center gap-1.5">
        <Eye className="w-3 h-3" /> Live preview
      </p>

      {/* Card */}
      <div
        className="relative rounded-2xl overflow-hidden border border-white/[0.08] shadow-[0_0_60px_rgba(0,0,0,0.5)]"
        style={{ background: theme.gradient }}
      >
        {/* Subtle nebula glow inside preview */}
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 30% 20%, rgba(255,209,0,0.04) 0%, transparent 60%)' }} />

        {/* Image */}
        {hasImage && (
          <div className="relative w-full aspect-video overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={form.image_url} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
            {isPartner && (
              <div className="absolute inset-0 flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={form.image_url} alt="" className="max-h-16 max-w-[60%] object-contain opacity-80" />
              </div>
            )}
          </div>
        )}

        {/* Content */}
        <div className={`relative z-10 ${hasImage && !isPartner ? 'absolute bottom-0 left-0 right-0 p-5' : 'p-6'}`}>
          {/* Quote of the week badge */}
          {isQuoteOfWeek && (
            <div className="flex items-center gap-1.5 mb-4">
              <Sparkles className="w-3 h-3 text-help-400" />
              <span className="text-[9px] font-semibold tracking-[0.22em] uppercase text-help-400/80 font-body">Quote van de Week</span>
            </div>
          )}

          {/* Partner label */}
          {isPartner && form.organization && (
            <p className="text-[9px] font-semibold tracking-widest uppercase text-help-500/60 font-body mb-2">{form.organization}</p>
          )}

          {/* Message */}
          <blockquote
            className={`font-body leading-snug mb-4 ${
              isQuoteOfWeek
                ? 'font-heading font-bold text-xl sm:text-2xl text-white'
                : 'text-white/88 text-sm sm:text-base'
            }`}
          >
            {form.message || isQuoteOfWeek ? (
              <>
                &ldquo;
                <HighlightedMessage
                  message={form.message || 'Jouw boodschap...'}
                  highlight={form.highlight_word}
                />
                &rdquo;
              </>
            ) : (
              <span className="opacity-30 italic">&ldquo;Jouw boodschap verschijnt hier...&rdquo;</span>
            )}
          </blockquote>

          {/* Author */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-white/60 font-body">
                {form.template === 'quote_of_week' ? '— ' : ''}{form.author_name || <span className="opacity-30">Naam</span>}
              </p>
              {form.organization && !isPartner && (
                <p className="text-[10px] text-white/30 font-body">{form.organization}</p>
              )}
            </div>
            {form.is_featured && (
              <Star className="w-3.5 h-3.5 text-help-400/60 fill-help-400/30" />
            )}
          </div>
        </div>
      </div>

      {/* Meta chips */}
      <div className="flex flex-wrap gap-1.5 mt-3">
        <span className="px-2 py-0.5 rounded-full text-[10px] font-body border border-white/[0.07] text-white/30">
          {TEMPLATES.find(t => t.key === form.template)?.icon} {TEMPLATES.find(t => t.key === form.template)?.label}
        </span>
        <span className="px-2 py-0.5 rounded-full text-[10px] font-body border border-white/[0.07] text-white/30">
          {CATEGORIES.find(c => c.key === form.category)?.icon} {CATEGORIES.find(c => c.key === form.category)?.label}
        </span>
        <span className={`px-2 py-0.5 rounded-full text-[10px] font-body border ${
          form.status === 'approved' ? 'border-green-500/25 text-green-400/70' : 'border-amber-500/25 text-amber-400/70'
        }`}>
          {form.status === 'approved' ? 'Goedgekeurd' : 'In behandeling'}
        </span>
      </div>
    </div>
  );
}

// ─── Main creator page ────────────────────────────────────────

export default function HelpWallCreatorPage() {
  const [form, setForm] = useState<CreatorForm>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [errors, setErrors] = useState<Partial<Record<keyof CreatorForm, string>>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  function set<K extends keyof CreatorForm>(key: K, value: CreatorForm[K]) {
    setForm(f => ({ ...f, [key]: value }));
    setErrors(e => ({ ...e, [key]: undefined }));
  }

  async function uploadImage(file: File) {
    if (file.size > 8 * 1024 * 1024) { setUploadError('Max 8 MB.'); return; }
    if (!file.type.startsWith('image/')) { setUploadError('Alleen afbeeldingen.'); return; }
    setUploadError('');
    setUploading(true);
    const ext = file.name.split('.').pop() ?? 'jpg';
    const filename = `creator/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await db.storage.from('helpwall').upload(filename, file, { upsert: false, contentType: file.type });
    if (error) { setUploadError('Upload mislukt.'); setUploading(false); return; }
    const { data } = db.storage.from('helpwall').getPublicUrl(filename);
    set('image_url', data.publicUrl);
    setUploading(false);
  }

  function validate(): boolean {
    const e: Partial<Record<keyof CreatorForm, string>> = {};
    if (!form.author_name.trim()) e.author_name = 'Naam is verplicht.';
    if (!form.message.trim()) e.message = 'Boodschap is verplicht.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);
    if (form.is_featured) {
      await db.from('help_wall_posts').update({ is_featured: false }).eq('is_featured', true);
    }
    const { error } = await db.from('help_wall_posts').insert({
      author_name: form.author_name.trim(),
      organization: form.organization.trim() || null,
      message: form.message.trim(),
      category: form.category,
      template: form.template,
      highlight_word: form.highlight_word.trim() || null,
      background_theme: form.background_theme,
      image_url: form.image_url || null,
      is_featured: form.is_featured,
      status: form.status,
      source_type: 'internal',
      text_position: 'bottom',
      text_color: 'white',
      accent_color: 'orange',
    });
    setSaving(false);
    if (!error) {
      setSaved(true);
      setTimeout(() => setSaved(false), 3500);
    }
  }

  return (
    <AdminShell>
      <div className="p-6 sm:p-8 max-w-6xl mx-auto">
        <AdminPageHeader
          title="Help Wall Creator"
          description="Maak een nieuwe boodschap aan voor de Help Wall."
          action={
            <Link
              href="/admin/helpwall"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/[0.08] text-white/45 hover:text-white/75 font-body text-xs transition-all"
            >
              <ArrowLeft className="w-3 h-3" />
              Terug naar Help Wall
            </Link>
          }
        />

        {/* Success banner */}
        <AnimatePresence>
          {saved && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="flex items-center gap-3 px-4 py-3 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 font-body text-sm mb-6"
            >
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              Boodschap opgeslagen in Help Wall.
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8 items-start">
          {/* ── Left: Form ── */}
          <div className="space-y-6">

            {/* Template selector */}
            <div>
              <p className="text-xs font-medium text-white/45 font-body tracking-wide uppercase mb-3">Template</p>
              <div className="grid grid-cols-2 gap-2">
                {TEMPLATES.map(t => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => set('template', t.key)}
                    className={`flex flex-col items-start gap-1 p-3 rounded-xl border text-left transition-all ${
                      form.template === t.key
                        ? 'border-help-500/40 bg-help-500/[0.06] text-white'
                        : 'border-white/[0.07] bg-white/[0.02] text-white/45 hover:text-white/70 hover:border-white/15'
                    }`}
                  >
                    <span className="text-lg">{t.icon}</span>
                    <span className="text-xs font-semibold font-body">{t.label}</span>
                    <span className="text-[10px] text-white/30 font-body leading-snug">{t.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Message */}
            <div>
              <AdminField label="Boodschap" hint="Verplicht">
                <textarea
                  value={form.message}
                  onChange={e => set('message', e.target.value)}
                  rows={4}
                  placeholder="Schrijf hier de boodschap of quote..."
                  className={`w-full px-3 py-2.5 rounded-xl bg-white/[0.04] border text-white/85 placeholder-white/18 font-body text-sm outline-none focus:border-help-500/40 transition-all resize-none ${errors.message ? 'border-red-500/40' : 'border-white/[0.08]'}`}
                />
                {errors.message && <p className="text-red-400/70 text-xs font-body mt-1">{errors.message}</p>}
              </AdminField>
            </div>

            {/* Highlight word */}
            <div>
              <AdminField label="Highlight woord" hint="Optioneel — wordt oranje in de preview">
                <input
                  type="text"
                  value={form.highlight_word}
                  onChange={e => set('highlight_word', e.target.value)}
                  placeholder="Bijv. hoop, kracht, doorgaan..."
                  className="w-full px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 placeholder-white/18 font-body text-sm outline-none focus:border-help-500/40 transition-all"
                />
              </AdminField>
            </div>

            {/* Author + organization */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <AdminField label="Naam" hint="Verplicht">
                  <input
                    type="text"
                    value={form.author_name}
                    onChange={e => set('author_name', e.target.value)}
                    placeholder="Naam of organisatie"
                    className={`w-full px-3 py-2.5 rounded-xl bg-white/[0.04] border text-white/85 placeholder-white/18 font-body text-sm outline-none focus:border-help-500/40 transition-all ${errors.author_name ? 'border-red-500/40' : 'border-white/[0.08]'}`}
                  />
                  {errors.author_name && <p className="text-red-400/70 text-xs font-body mt-1">{errors.author_name}</p>}
                </AdminField>
              </div>
              <div>
                <AdminField label="Organisatie" hint="Optioneel">
                  <input
                    type="text"
                    value={form.organization}
                    onChange={e => set('organization', e.target.value)}
                    placeholder="Bijv. Gemeente, School..."
                    className="w-full px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 placeholder-white/18 font-body text-sm outline-none focus:border-help-500/40 transition-all"
                  />
                </AdminField>
              </div>
            </div>

            {/* Category + Background theme */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <AdminField label="Categorie">
                  <select
                    value={form.category}
                    onChange={e => set('category', e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 font-body text-sm outline-none focus:border-help-500/40 transition-all"
                  >
                    {CATEGORIES.map(c => (
                      <option key={c.key} value={c.key} className="bg-[#0c0f18]">{c.icon} {c.label}</option>
                    ))}
                  </select>
                </AdminField>
              </div>
              <div>
                <AdminField label="Achtergrond thema">
                  <select
                    value={form.background_theme}
                    onChange={e => set('background_theme', e.target.value as BgTheme)}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 font-body text-sm outline-none focus:border-help-500/40 transition-all"
                  >
                    {BG_THEMES.map(t => (
                      <option key={t.key} value={t.key} className="bg-[#0c0f18]">{t.label}</option>
                    ))}
                  </select>
                </AdminField>
              </div>
            </div>

            {/* Image upload */}
            <div>
              <AdminField label="Afbeelding" hint="Optioneel · max 8 MB">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={e => e.target.files?.[0] && uploadImage(e.target.files[0])}
                />
                {form.image_url ? (
                  <div className="relative rounded-xl overflow-hidden aspect-video border border-white/[0.08] group">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={form.image_url} alt="" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                      <button type="button" onClick={() => fileRef.current?.click()} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 text-white text-xs font-body">
                        <Upload className="w-3 h-3" /> Vervangen
                      </button>
                      <button type="button" onClick={() => { set('image_url', ''); setUploadError(''); }} className="w-8 h-8 rounded-lg bg-rose-500/20 flex items-center justify-center text-rose-400">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="w-full h-24 rounded-xl border-2 border-dashed border-white/[0.09] flex items-center justify-center gap-2 text-white/28 hover:text-white/55 hover:border-white/18 transition-all text-xs font-body disabled:opacity-50"
                  >
                    {uploading
                      ? <><Loader2 className="w-4 h-4 animate-spin" /> Uploaden...</>
                      : <><ImageIcon className="w-4 h-4" /> Afbeelding uploaden</>
                    }
                  </button>
                )}
                {uploadError && <p className="text-red-400/70 text-xs font-body mt-1">{uploadError}</p>}
              </AdminField>
            </div>

            {/* Status */}
            <div>
              <AdminField label="Status">
                <div className="flex gap-2">
                  {(['approved', 'pending'] as Status[]).map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => set('status', s)}
                      className={`flex-1 py-2.5 rounded-xl text-xs font-medium font-body border transition-all ${
                        form.status === s
                          ? s === 'approved'
                            ? 'bg-green-500/10 border-green-500/30 text-green-400'
                            : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                          : 'border-white/[0.07] text-white/35 hover:text-white/65'
                      }`}
                    >
                      {s === 'approved' ? 'Goedgekeurd' : 'In behandeling'}
                    </button>
                  ))}
                </div>
              </AdminField>
            </div>

            {/* Featured toggle */}
            <div className="flex items-center justify-between py-1 px-4 rounded-xl border border-white/[0.06] bg-white/[0.02]">
              <div>
                <p className="text-sm text-white/60 font-body font-medium">Quote van de Week</p>
                <p className="text-[11px] text-white/28 font-body mt-0.5">Markeer als uitgelichte boodschap bovenaan de Help Wall</p>
              </div>
              <button
                type="button"
                onClick={() => set('is_featured', !form.is_featured)}
                className={`relative flex-shrink-0 w-10 h-6 rounded-full border transition-all duration-200 ${form.is_featured ? 'bg-help-600 border-help-500' : 'bg-white/[0.05] border-white/[0.1]'}`}
              >
                <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-all duration-200 ${form.is_featured ? 'left-[18px]' : 'left-0.5'}`} />
              </button>
            </div>

            {/* Save button */}
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || uploading}
              className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-help-600 hover:bg-help-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-body font-medium text-sm transition-all duration-200 hover:shadow-[0_0_28px_rgba(255,209,0,0.2)]"
            >
              {saving
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Opslaan...</>
                : <><Save className="w-4 h-4" /> Save to Help Wall</>
              }
            </button>
          </div>

          {/* ── Right: Preview ── */}
          <PreviewCard form={form} />
        </div>
      </div>
    </AdminShell>
  );
}
