'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Save, Star, Upload, X, Image as ImageIcon, Sparkles, Loader as Loader2, CircleCheck as CheckCircle2, Eye, Download, Monitor, Instagram, CircleAlert as AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import { AdminField } from '@/components/admin/AdminField';
import { supabase } from '@/lib/supabase';
import { exportHelpWallCard, EXPORT_SPECS, type ExportFormat } from '@/lib/helpwall-export';

// ─── Types ────────────────────────────────────────────────────

type Template = 'quote_only' | 'image_quote' | 'partner' | 'quote_of_week';
type BgTheme = 'space' | 'city_lights' | 'mountains' | 'warm_glow' | 'calm_blue' | string;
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

// ─── Config ───────────────────────────────────────────────────

const TEMPLATES: { key: Template; label: string; desc: string; icon: string }[] = [
  { key: 'quote_only',    label: 'Quote only',        desc: 'Alleen tekst, geen afbeelding',   icon: '✦' },
  { key: 'image_quote',   label: 'Image quote',       desc: 'Afbeelding met quote overlay',    icon: '🖼' },
  { key: 'partner',       label: 'Partner message',   desc: 'Partner stijl met logo/afbeelding', icon: '🤝' },
  { key: 'quote_of_week', label: 'Quote van de Week', desc: 'Uitgelichte boodschap bovenaan',  icon: '⭐' },
];

const BG_THEMES: { key: BgTheme; label: string; gradient: string }[] = [
  { key: 'space',       label: 'Space',        gradient: 'linear-gradient(135deg, #040608 0%, #0d1120 50%, #080a14 100%)' },
  { key: 'city_lights', label: 'City Lights',  gradient: 'linear-gradient(135deg, #0a0a14 0%, #1a0a2e 50%, #0d0d1f 100%)' },
  { key: 'mountains',   label: 'Mountains',    gradient: 'linear-gradient(135deg, #050b14 0%, #0a1628 50%, #0d1f2d 100%)' },
  { key: 'warm_glow',   label: 'Warm Glow',    gradient: 'linear-gradient(135deg, #100704 0%, #1a0c04 50%, #150906 100%)' },
  { key: 'calm_blue',   label: 'Calm Blue',    gradient: 'linear-gradient(135deg, #030810 0%, #051828 50%, #040c1e 100%)' },
];

// Background picker — storage images + built-in gradient themes
interface StorageBg {
  name: string;      // display name derived from filename
  url: string;       // public URL
  category: string;  // folder segment
}

const BG_FOLDER_CATEGORIES = [
  { key: 'space',       label: 'Space' },
  { key: 'mountains',   label: 'Mountains' },
  { key: 'city_lights', label: 'City Lights' },
  { key: 'calm_blue',   label: 'Calm Blue' },
  { key: 'warm_glow',   label: 'Warm Glow' },
  { key: 'abstract',    label: 'Abstract' },
];

function useStorageBackgrounds() {
  const [images, setImages] = useState<StorageBg[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const { data, error } = await supabase.storage.from('helpwall').list('helpwall-backgrounds', { limit: 200, sortBy: { column: 'name', order: 'asc' } });
        if (error || !data || cancelled) { setLoading(false); return; }

        // Also try sub-folders per category
        const allFiles: StorageBg[] = [];
        for (const item of data) {
          if (item.metadata) {
            // It's a file at root of helpwall-backgrounds/
            const { data: pub } = supabase.storage.from('helpwall').getPublicUrl(`helpwall-backgrounds/${item.name}`);
            const name = item.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ');
            allFiles.push({ name, url: pub.publicUrl, category: 'abstract' });
          } else {
            // It's a sub-folder — list its contents
            const { data: sub } = await supabase.storage.from('helpwall').list(`helpwall-backgrounds/${item.name}`, { limit: 100 });
            if (sub && !cancelled) {
              for (const f of sub) {
                if (!f.metadata) continue;
                const { data: pub } = supabase.storage.from('helpwall').getPublicUrl(`helpwall-backgrounds/${item.name}/${f.name}`);
                const displayName = f.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ');
                allFiles.push({ name: displayName, url: pub.publicUrl, category: item.name });
              }
            }
          }
        }
        if (!cancelled) setImages(allFiles);
      } catch {
        // silently fall back to gradient themes only
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  return { images, loading };
}

function BackgroundPicker({ value, onChange }: { value: BgTheme; onChange: (v: BgTheme) => void }) {
  const [activeTab, setActiveTab] = useState<'themes' | 'photos'>('themes');
  const [activeCategory, setActiveCategory] = useState('all');
  const [expanded, setExpanded] = useState(false);
  const { images, loading } = useStorageBackgrounds();

  const filteredImages = activeCategory === 'all'
    ? images
    : images.filter(img => img.category === activeCategory);

  const usedCategories = ['all', ...Array.from(new Set(images.map(i => i.category)))];

  const isImageUrl = value.startsWith('http');

  return (
    <div className="space-y-3">
      {/* Tab switcher */}
      <div className="flex gap-1 p-0.5 rounded-xl bg-white/[0.04] border border-white/[0.06]">
        {(['themes', 'photos'] as const).map(tab => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-1.5 rounded-[10px] text-xs font-medium font-body transition-all ${
              activeTab === tab
                ? 'bg-white/[0.09] text-white/85'
                : 'text-white/32 hover:text-white/60'
            }`}
          >
            {tab === 'themes' ? 'Thema\'s' : 'Foto\'s'}
            {tab === 'photos' && images.length > 0 && (
              <span className="ml-1 text-[9px] text-white/25">{images.length}</span>
            )}
          </button>
        ))}
      </div>

      {activeTab === 'themes' && (
        <div className="grid grid-cols-5 gap-2">
          {BG_THEMES.map(t => (
            <button
              key={t.key}
              type="button"
              title={t.label}
              onClick={() => onChange(t.key)}
              className={`group relative aspect-square rounded-xl overflow-hidden transition-all duration-200 ${
                value === t.key
                  ? 'ring-2 ring-help-500 ring-offset-1 ring-offset-[#0c0f18] scale-105'
                  : 'hover:scale-105 hover:ring-1 hover:ring-white/25'
              }`}
              style={{ background: t.gradient }}
            >
              {/* Nebula glow overlay for visual richness */}
              <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 30% 20%,rgba(255,209,0,0.10) 0%,transparent 60%)' }} />
              {/* Selected indicator */}
              {value === t.key && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-help-400 shadow-[0_0_6px_rgba(255,209,0,0.8)]" />
                </div>
              )}
              {/* Label tooltip on hover */}
              <div className="absolute inset-x-0 bottom-0 py-1 px-1 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="text-[8px] text-white/80 font-body text-center truncate leading-none">{t.label}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      {activeTab === 'photos' && (
        <div>
          {/* Category filter chips */}
          {usedCategories.length > 1 && (
            <div className="flex gap-1.5 flex-wrap mb-3">
              {usedCategories.map(cat => {
                const label = cat === 'all' ? 'Alle' : (BG_FOLDER_CATEGORIES.find(c => c.key === cat)?.label ?? cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-body font-medium transition-all ${
                      activeCategory === cat
                        ? 'bg-help-500/20 border border-help-500/35 text-help-400'
                        : 'border border-white/[0.07] text-white/32 hover:text-white/60 hover:border-white/14'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}

          {loading && (
            <div className="flex items-center justify-center h-24 gap-2 text-white/25 text-xs font-body">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Laden...
            </div>
          )}

          {!loading && filteredImages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-24 gap-2 text-center">
              <ImageIcon className="w-5 h-5 text-white/15" />
              <p className="text-[11px] text-white/25 font-body leading-snug">
                Geen foto&apos;s gevonden.<br />
                Upload afbeeldingen naar <span className="text-white/40 font-mono">helpwall-backgrounds/</span> in Storage.
              </p>
            </div>
          )}

          {!loading && filteredImages.length > 0 && (
            <>
              <div className={`grid grid-cols-3 gap-2 overflow-hidden transition-all duration-300 ${expanded ? '' : 'max-h-[252px]'}`}>
                {filteredImages.map(img => (
                  <button
                    key={img.url}
                    type="button"
                    title={img.name}
                    onClick={() => onChange(img.url)}
                    className={`group relative aspect-video rounded-xl overflow-hidden transition-all duration-200 ${
                      value === img.url
                        ? 'ring-2 ring-help-500 ring-offset-1 ring-offset-[#0c0f18] scale-[1.03]'
                        : 'hover:scale-[1.03] hover:ring-1 hover:ring-white/30'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    {value === img.url && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-2.5 h-2.5 rounded-full bg-help-400 shadow-[0_0_8px_rgba(255,209,0,0.9)]" />
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 py-1 px-1 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                      <p className="text-[8px] text-white/80 font-body text-center truncate capitalize leading-none">{img.name}</p>
                    </div>
                  </button>
                ))}
              </div>

              {filteredImages.length > 9 && (
                <button
                  type="button"
                  onClick={() => setExpanded(e => !e)}
                  className="w-full mt-2 flex items-center justify-center gap-1 py-1.5 text-[10px] text-white/28 hover:text-white/55 font-body transition-colors"
                >
                  {expanded ? <><ChevronUp className="w-3 h-3" /> Minder tonen</> : <><ChevronDown className="w-3 h-3" /> {filteredImages.length - 9} meer tonen</>}
                </button>
              )}
            </>
          )}
        </div>
      )}

      {/* Current selection label */}
      <p className="text-[10px] text-white/22 font-body">
        Geselecteerd:{' '}
        <span className="text-white/45">
          {isImageUrl
            ? 'Foto'
            : (BG_THEMES.find(t => t.key === value)?.label ?? value)
          }
        </span>
      </p>
    </div>
  );
}

const CATEGORIES = [
  { key: 'hoop',       label: 'Hoop',       icon: '❤️' },
  { key: 'motivatie',  label: 'Motivatie',  icon: '🔥' },
  { key: 'rust',       label: 'Rust',       icon: '🌿' },
  { key: 'doorzetten', label: 'Doorzetten', icon: '💪' },
  { key: 'partners',   label: 'Partners',   icon: '🤝' },
];

// ─── Highlighted message renderer ────────────────────────────

function HighlightedMessage({ message, highlight, className = '' }: {
  message: string; highlight: string; className?: string;
}) {
  if (!highlight.trim() || !message) {
    return (
      <span className={className}>
        {message || <span className="opacity-30 italic">Jouw boodschap verschijnt hier...</span>}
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

// ─── Live preview card ────────────────────────────────────────

function PreviewCard({ form }: { form: CreatorForm }) {
  const theme        = BG_THEMES.find(t => t.key === form.background_theme) ?? BG_THEMES[0];
  const isBgPhoto    = form.background_theme.startsWith('http');
  const isQuoteOfWeek = form.template === 'quote_of_week';
  const isPartner     = form.template === 'partner';
  const hasImage      = !!form.image_url;

  const msgLen    = form.message.length;
  const quoteCls  = isQuoteOfWeek
    ? 'font-heading font-bold text-xl sm:text-2xl text-white'
    : msgLen > 200
    ? 'text-sm sm:text-base text-white/88'
    : msgLen > 100
    ? 'text-base sm:text-lg text-white/88'
    : 'text-lg sm:text-xl text-white/90';

  const cardStyle: React.CSSProperties = isBgPhoto
    ? {}
    : { background: theme.gradient };

  return (
    <div>
      <div className="flex items-center gap-1.5 mb-3">
        <Eye className="w-3 h-3 text-white/25" />
        <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-white/25 font-body">Live preview</p>
      </div>

      {/* Card */}
      <div
        className="relative rounded-2xl overflow-hidden border border-white/[0.09] shadow-[0_0_60px_rgba(0,0,0,0.6)] hover:border-white/[0.15] transition-all duration-500 min-h-[260px]"
        style={cardStyle}
      >
        {/* Background photo layer */}
        {isBgPhoto && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={form.background_theme} alt="" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-br from-black/40 via-black/55 to-black/85" />
          </>
        )}

        {/* Nebula glow */}
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 25% 18%,rgba(255,209,0,0.055) 0%,transparent 55%)' }} />

        {/* Image */}
        {hasImage && (
          <div className="relative w-full aspect-video overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={form.image_url} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/30 to-transparent" />
          </div>
        )}

        {/* Content */}
        <div className={`relative z-10 ${hasImage && !isPartner ? 'absolute bottom-0 left-0 right-0 p-5' : 'p-6'} ${!hasImage ? 'min-h-[220px] flex flex-col justify-end' : ''}`}>
          {/* Decorative quote mark */}
          {!hasImage && (
            <div className="absolute top-3 right-5 text-[80px] leading-none text-white/[0.025] font-heading select-none pointer-events-none">&ldquo;</div>
          )}

          {isQuoteOfWeek && (
            <div className="flex items-center gap-1.5 mb-3">
              <Sparkles className="w-3 h-3 text-help-400" />
              <span className="text-[9px] font-semibold tracking-[0.22em] uppercase text-help-400/80 font-body">Quote van de Week</span>
            </div>
          )}

          {isPartner && form.organization && (
            <p className="text-[9px] font-semibold tracking-widest uppercase text-help-500/60 font-body mb-2">{form.organization}</p>
          )}

          <blockquote className={`font-body leading-snug mb-4 font-medium ${quoteCls}`}>
            &ldquo;
            <HighlightedMessage message={form.message || 'Jouw boodschap...'} highlight={form.highlight_word} />
            &rdquo;
          </blockquote>

          <div className="flex items-end justify-between gap-2 mt-auto">
            <div>
              <p className="text-xs font-semibold text-white/58 font-body">
                {isQuoteOfWeek ? '— ' : ''}{form.author_name || <span className="opacity-30">Naam</span>}
              </p>
              {form.organization && !isPartner && (
                <p className="text-[10px] text-white/30 font-body mt-0.5">{form.organization}</p>
              )}
            </div>
            {form.is_featured && <Star className="w-3.5 h-3.5 text-help-400/60 fill-help-400/30 flex-shrink-0" />}
          </div>
        </div>
      </div>

      {/* Meta chips */}
      <div className="flex flex-wrap gap-1.5 mt-3">
        <span className="px-2 py-0.5 rounded-full text-[10px] font-body border border-white/[0.07] text-white/28">
          {TEMPLATES.find(t => t.key === form.template)?.icon} {TEMPLATES.find(t => t.key === form.template)?.label}
        </span>
        <span className="px-2 py-0.5 rounded-full text-[10px] font-body border border-white/[0.07] text-white/28">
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

// ─── Export buttons ───────────────────────────────────────────

const FORMAT_ICONS: Record<ExportFormat, React.ReactNode> = {
  website:          <Monitor className="w-3.5 h-3.5" />,
  instagram_post:   <Instagram className="w-3.5 h-3.5" />,
  instagram_story:  <Instagram className="w-3.5 h-3.5" />,
};

function ExportPanel({ form }: { form: CreatorForm }) {
  const [exporting, setExporting] = useState<ExportFormat | null>(null);
  const [exportError, setExportError] = useState('');

  async function handleExport(spec: typeof EXPORT_SPECS[number]) {
    if (exporting) return;
    if (!form.message.trim()) { setExportError('Voeg een boodschap toe voor je exporteert.'); return; }
    if (!form.author_name.trim()) { setExportError('Voeg een naam toe voor je exporteert.'); return; }
    setExportError('');
    setExporting(spec.format);
    try {
      await exportHelpWallCard(
        {
          message:          form.message,
          author_name:      form.author_name,
          organization:     form.organization,
          highlight_word:   form.highlight_word,
          background_theme: form.background_theme,
          image_url:        form.image_url,
          template:         form.template,
        },
        spec,
      );
    } catch {
      setExportError('Export mislukt — probeer opnieuw.');
    } finally {
      setExporting(null);
    }
  }

  return (
    <div className="mt-5 pt-4 border-t border-white/[0.06]">
      <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-white/22 font-body mb-3 flex items-center gap-1.5">
        <Download className="w-3 h-3" /> Exporteren
      </p>

      <div className="space-y-2">
        {EXPORT_SPECS.map(spec => {
          const isLoading = exporting === spec.format;
          return (
            <button
              key={spec.format}
              type="button"
              onClick={() => handleExport(spec)}
              disabled={!!exporting}
              className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-white/[0.07] bg-white/[0.025] hover:bg-white/[0.05] hover:border-white/[0.14] disabled:opacity-40 disabled:cursor-not-allowed transition-all group"
            >
              <div className="flex items-center gap-2.5">
                <span className="text-white/35 group-hover:text-white/65 transition-colors">
                  {FORMAT_ICONS[spec.format]}
                </span>
                <div className="text-left">
                  <p className="text-xs font-semibold text-white/65 font-body leading-tight group-hover:text-white/85 transition-colors">
                    {spec.label}
                  </p>
                  <p className="text-[10px] text-white/22 font-body">{spec.ratio} · {spec.width}×{spec.height}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                {isLoading
                  ? <Loader2 className="w-3.5 h-3.5 text-white/40 animate-spin" />
                  : <Download className="w-3.5 h-3.5 text-white/22 group-hover:text-white/55 transition-colors" />
                }
              </div>
            </button>
          );
        })}
      </div>

      <AnimatePresence>
        {exportError && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 mt-3 px-3 py-2 rounded-lg bg-red-500/[0.08] border border-red-500/20 text-red-400/80 text-xs font-body"
          >
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            {exportError}
          </motion.div>
        )}
      </AnimatePresence>

      <p className="text-[10px] text-white/15 font-body mt-3 leading-relaxed">
        Exporteert als PNG · inclusief Project HELP branding
      </p>
    </div>
  );
}

// ─── Main creator page ────────────────────────────────────────

export default function HelpWallCreatorPage() {
  const [form, setForm] = useState<CreatorForm>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [errors, setErrors] = useState<Partial<Record<keyof CreatorForm, string>>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  function upd<K extends keyof CreatorForm>(key: K, value: CreatorForm[K]) {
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
    const { error } = await supabase.storage.from('helpwall').upload(filename, file, { upsert: false, contentType: file.type });
    if (error) { setUploadError('Upload mislukt.'); setUploading(false); return; }
    const { data } = supabase.storage.from('helpwall').getPublicUrl(filename);
    upd('image_url', data.publicUrl);
    setUploading(false);
  }

  function validate(): boolean {
    const e: Partial<Record<keyof CreatorForm, string>> = {};
    if (!form.author_name.trim()) e.author_name = 'Naam is verplicht.';
    if (!form.message.trim())     e.message     = 'Boodschap is verplicht.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);
    setSaveError('');
    if (form.is_featured) {
      await supabase.from('help_wall_posts').update({ is_featured: false } as never).eq('is_featured', true);
    }
    const { error } = await supabase.from('help_wall_posts').insert({
      author_name:      form.author_name.trim(),
      organization:     form.organization.trim() || null,
      message:          form.message.trim(),
      category:         form.category,
      template:         form.template,
      highlight_word:   form.highlight_word.trim() || null,
      background_theme: form.background_theme,
      image_url:        form.image_url || null,
      is_featured:      form.is_featured,
      status:           form.status,
      source_type:      'internal',
      text_position:    'bottom',
      text_color:       'white',
      accent_color:     'orange',
    } as never);
    setSaving(false);
    if (error) {
      console.error('[HelpWallCreator] save failed:', error);
      setSaveError('Opslaan mislukt. Probeer het opnieuw.');
    } else {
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

        {/* Error banner */}
        <AnimatePresence>
          {saveError && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="flex items-center gap-3 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 font-body text-sm mb-6"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {saveError}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-8 xl:gap-12 items-start">

          {/* ── Left: Form ── */}
          <div className="space-y-6">

            {/* Template */}
            <div>
              <p className="text-xs font-medium text-white/42 font-body tracking-wide uppercase mb-3">Template</p>
              <div className="grid grid-cols-2 gap-2">
                {TEMPLATES.map(t => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => upd('template', t.key)}
                    className={`flex flex-col items-start gap-1 p-3 rounded-xl border text-left transition-all ${
                      form.template === t.key
                        ? 'border-help-500/40 bg-help-500/[0.06] text-white'
                        : 'border-white/[0.07] bg-white/[0.02] text-white/42 hover:text-white/68 hover:border-white/13'
                    }`}
                  >
                    <span className="text-lg">{t.icon}</span>
                    <span className="text-xs font-semibold font-body">{t.label}</span>
                    <span className="text-[10px] text-white/28 font-body leading-snug">{t.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Message */}
            <AdminField label="Boodschap" hint="Verplicht">
              <textarea
                value={form.message}
                onChange={e => upd('message', e.target.value)}
                rows={4}
                placeholder="Schrijf hier de boodschap of quote..."
                className={`w-full px-3 py-2.5 rounded-xl bg-white/[0.04] border text-white/85 placeholder-white/18 font-body text-sm outline-none focus:border-help-500/40 transition-all resize-none ${errors.message ? 'border-red-500/40' : 'border-white/[0.08]'}`}
              />
              {errors.message && <p className="text-red-400/70 text-xs font-body mt-1">{errors.message}</p>}
            </AdminField>

            {/* Highlight word */}
            <AdminField label="Highlight woord" hint="Optioneel — wordt oranje in preview + export">
              <input
                type="text"
                value={form.highlight_word}
                onChange={e => upd('highlight_word', e.target.value)}
                placeholder="Bijv. hoop, kracht, doorgaan..."
                className="w-full px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 placeholder-white/18 font-body text-sm outline-none focus:border-help-500/40 transition-all"
              />
            </AdminField>

            {/* Author + organization */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AdminField label="Naam" hint="Verplicht">
                <input
                  type="text"
                  value={form.author_name}
                  onChange={e => upd('author_name', e.target.value)}
                  placeholder="Naam of organisatie"
                  className={`w-full px-3 py-2.5 rounded-xl bg-white/[0.04] border text-white/85 placeholder-white/18 font-body text-sm outline-none focus:border-help-500/40 transition-all ${errors.author_name ? 'border-red-500/40' : 'border-white/[0.08]'}`}
                />
                {errors.author_name && <p className="text-red-400/70 text-xs font-body mt-1">{errors.author_name}</p>}
              </AdminField>
              <AdminField label="Organisatie" hint="Optioneel">
                <input
                  type="text"
                  value={form.organization}
                  onChange={e => upd('organization', e.target.value)}
                  placeholder="Bijv. Gemeente, School..."
                  className="w-full px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 placeholder-white/18 font-body text-sm outline-none focus:border-help-500/40 transition-all"
                />
              </AdminField>
            </div>

            {/* Category + Background */}
            <div className="grid grid-cols-1 gap-4">
              <AdminField label="Categorie">
                <select
                  value={form.category}
                  onChange={e => upd('category', e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 font-body text-sm outline-none focus:border-help-500/40 transition-all"
                >
                  {CATEGORIES.map(c => (
                    <option key={c.key} value={c.key} className="bg-[#0c0f18]">{c.icon} {c.label}</option>
                  ))}
                </select>
              </AdminField>
              <AdminField label="Achtergrond">
                <BackgroundPicker value={form.background_theme} onChange={v => upd('background_theme', v)} />
              </AdminField>
            </div>

            {/* Image upload */}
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
                    <button type="button" onClick={() => { upd('image_url', ''); setUploadError(''); }} className="w-8 h-8 rounded-lg bg-rose-500/20 flex items-center justify-center text-rose-400">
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

            {/* Status */}
            <AdminField label="Status">
              <div className="flex gap-2">
                {(['approved', 'pending'] as Status[]).map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => upd('status', s)}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-medium font-body border transition-all ${
                      form.status === s
                        ? s === 'approved'
                          ? 'bg-green-500/10 border-green-500/30 text-green-400'
                          : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                        : 'border-white/[0.07] text-white/32 hover:text-white/62'
                    }`}
                  >
                    {s === 'approved' ? 'Goedgekeurd' : 'In behandeling'}
                  </button>
                ))}
              </div>
            </AdminField>

            {/* Featured toggle */}
            <div className="flex items-center justify-between py-1 px-4 rounded-xl border border-white/[0.06] bg-white/[0.02]">
              <div>
                <p className="text-sm text-white/58 font-body font-medium">Quote van de Week</p>
                <p className="text-[11px] text-white/25 font-body mt-0.5">Markeer als uitgelichte boodschap bovenaan de Help Wall</p>
              </div>
              <button
                type="button"
                onClick={() => upd('is_featured', !form.is_featured)}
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

          {/* ── Right: Preview + Export ── */}
          <div className="lg:sticky lg:top-6 space-y-0">
            <PreviewCard form={form} />
            <ExportPanel form={form} />
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
