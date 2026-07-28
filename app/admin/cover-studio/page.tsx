'use client';

import { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { AdminField, AdminInput, AdminTextarea } from '@/components/admin/AdminField';
import { Upload, X, Image as ImageIcon, Frame, AlignLeft, AlignCenter, AlignRight, Sun, Palette, Type, Focus, RotateCcw, Maximize2, ZoomIn, FileSliders as Sliders } from 'lucide-react';
import {
  type CoverData, type LayoutPreset, type GradientDir, type AccentColor,
  type TitleSize, type TextAlign, type BadgeStyle, type PreviewZoom,
  EMPTY, DESIGN_DEFAULTS, ACCENTS, TITLE_SIZE_LABELS, LAYOUT_PRESETS,
  PLACEHOLDERS, clamp,
} from './types';
import CoverPreview from './CoverPreview';

// ─── Small UI helpers ────────────────────────────────────────────────────────

function OptionButton<T extends string>({
  value, current, onClick, children, title,
}: {
  value: T; current: T; onClick: (v: T) => void; children: React.ReactNode; title?: string;
}) {
  const active = value === current;
  return (
    <button
      type="button"
      title={title}
      onClick={() => onClick(value)}
      className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-body font-medium transition-all duration-200 ${
        active
          ? 'bg-ember-500/12 border-ember-500/30 text-ember-300'
          : 'bg-white/[0.03] border-white/8 text-white/35 hover:text-white/60 hover:border-white/15'
      }`}
    >
      {children}
    </button>
  );
}

function Slider({
  label, value, min, max, step = 1, unit = '', onChange,
}: {
  label: string; value: number; min: number; max: number; step?: number; unit?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-body text-white/40 uppercase tracking-wide">{label}</span>
        <span className="text-[10px] font-body text-white/30 tabular-nums">{value}{unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        className="w-full accent-ember-500 h-1.5 cursor-pointer"
      />
    </div>
  );
}

function LayoutThumb({ id, active }: { id: LayoutPreset; active: boolean }) {
  const bar = 'absolute h-1 rounded-full bg-current';
  return (
    <div className={`relative w-full aspect-video rounded-md border ${active ? 'border-ember-500/40 bg-ember-500/8 text-ember-400' : 'border-white/10 bg-white/[0.03] text-white/25'} overflow-hidden`}>
      {id === 'bottom-left' && (
        <div className="absolute bottom-1 left-1 right-1/2 space-y-0.5">
          <div className={`${bar} w-3/4`} /><div className={`${bar} w-1/2`} />
        </div>
      )}
      {id === 'bottom-center' && (
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 space-y-0.5 flex flex-col items-center">
          <div className={`${bar} w-3/4`} /><div className={`${bar} w-1/2`} />
        </div>
      )}
      {id === 'top-left' && (
        <div className="absolute top-1 left-1 right-1/2 space-y-0.5">
          <div className={`${bar} w-3/4`} /><div className={`${bar} w-1/2`} />
        </div>
      )}
      {id === 'center' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center space-y-0.5">
          <div className={`${bar} w-3/4`} /><div className={`${bar} w-1/2`} />
        </div>
      )}
      {id === 'split' && (
        <>
          <div className="absolute top-1 left-1 right-1/2 space-y-0.5">
            <div className={`${bar} w-3/4`} />
          </div>
          <div className="absolute bottom-1 right-1 left-1/2 space-y-0.5 flex flex-col items-end">
            <div className={`${bar} w-3/4`} /><div className={`${bar} w-1/2`} />
          </div>
        </>
      )}
    </div>
  );
}

// ─── Section header ───────────────────────────────────────────────────────────

function SectionLabel({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
  return (
    <div className="flex items-center gap-2 mb-1">
      <Icon className="w-3.5 h-3.5 text-ember-400/50" />
      <span className="text-[10px] font-medium tracking-[0.2em] uppercase text-white/25 font-body">{label}</span>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function CoverStudioPage() {
  const [data, setData] = useState<CoverData>(EMPTY);
  const [dragOver, setDragOver] = useState(false);
  const [showSafeGuides, setShowSafeGuides] = useState(false);
  const [previewZoom, setPreviewZoom] = useState<PreviewZoom>('fit');
  const [fullscreen, setFullscreen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const set = <K extends keyof CoverData>(key: K, value: CoverData[K]) => {
    setData(prev => ({ ...prev, [key]: value }));
  };

  const handleFile = useCallback((file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    setData(prev => {
      if (prev.photo) URL.revokeObjectURL(prev.photo);
      return { ...prev, photo: url };
    });
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files?.[0]);
  }, [handleFile]);

  const removePhoto = () => {
    if (data.photo) URL.revokeObjectURL(data.photo);
    set('photo', '');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const resetAll = () => {
    if (data.photo) URL.revokeObjectURL(data.photo);
    setData(EMPTY);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const resetDesign = () => {
    setData(prev => ({ ...prev, ...DESIGN_DEFAULTS }));
  };

  const resetPhoto = () => {
    setData(prev => ({ ...prev, photoZoom: 100, photoPosX: 0, photoPosY: 0, photoRotate: 0 }));
  };

  // Preview zoom transform
  const zoomScale = previewZoom === 'fit' ? 1 : parseInt(previewZoom) / 100;

  // ─── Editor content ─────────────────────────────────────────────────────────

  const editorContent = (
    <div className="space-y-5">
      {/* Content card */}
      <AdminCard>
        <div className="space-y-5">
          <SectionLabel icon={Type} label="Inhoud" />

          {/* Photo upload */}
          <AdminField label="Foto" hint="Lokaal alleen — niets wordt opgeslagen.">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={e => handleFile(e.target.files?.[0])}
            />
            {data.photo ? (
              <div className="relative aspect-video rounded-xl overflow-hidden border border-white/10 group">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={data.photo} alt="Preview" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-body font-medium transition-colors"
                  >
                    <Upload className="w-3 h-3" />
                    Vervangen
                  </button>
                  <button
                    type="button"
                    onClick={removePhoto}
                    className="w-8 h-8 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 flex items-center justify-center text-rose-400 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                className={`w-full aspect-video rounded-xl border-2 border-dashed transition-all duration-200 flex flex-col items-center justify-center gap-2.5 cursor-pointer ${
                  dragOver
                    ? 'border-ember-500/60 bg-ember-500/8'
                    : 'border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${dragOver ? 'bg-ember-500/15' : 'bg-white/[0.04]'}`}>
                  <ImageIcon className={`w-5 h-5 ${dragOver ? 'text-ember-400' : 'text-white/25'}`} />
                </div>
                <div className="text-center px-4">
                  <p className="text-white/50 text-xs font-body font-medium">
                    {dragOver ? 'Loslaten om te uploaden' : 'Klik of sleep een afbeelding'}
                  </p>
                  <p className="text-white/20 text-[10px] font-body mt-0.5">JPG, PNG, WebP · lokaal alleen</p>
                </div>
              </button>
            )}
          </AdminField>

          <AdminInput
            label="Naam"
            placeholder={PLACEHOLDERS.name}
            value={data.name}
            onChange={e => set('name', e.target.value)}
          />
          <AdminInput
            label="Titelregel 1"
            placeholder={PLACEHOLDERS.titleLine1}
            value={data.titleLine1}
            onChange={e => set('titleLine1', e.target.value)}
          />
          <AdminInput
            label="Titelregel 2"
            placeholder={PLACEHOLDERS.titleLine2}
            value={data.titleLine2}
            onChange={e => set('titleLine2', e.target.value)}
          />
          <AdminInput
            label="Subtitel"
            placeholder={PLACEHOLDERS.subtitle}
            value={data.subtitle}
            onChange={e => set('subtitle', e.target.value)}
          />
          <AdminTextarea
            label="Quote"
            placeholder={PLACEHOLDERS.quote}
            rows={3}
            value={data.quote}
            onChange={e => set('quote', e.target.value)}
          />
        </div>
      </AdminCard>

      {/* Photo editor card — Phase 3 */}
      <AdminCard>
        <div className="space-y-5">
          <SectionLabel icon={Focus} label="Foto editor" />
          <Slider label="Zoom" value={data.photoZoom} min={100} max={300} step={1} unit="%" onChange={v => set('photoZoom', v)} />
          <Slider label="Horizontale positie" value={data.photoPosX} min={-500} max={500} step={1} unit="px" onChange={v => set('photoPosX', v)} />
          <Slider label="Verticale positie" value={data.photoPosY} min={-500} max={500} step={1} unit="px" onChange={v => set('photoPosY', v)} />
          <Slider label="Rotatie" value={data.photoRotate} min={-45} max={45} step={1} unit="°" onChange={v => set('photoRotate', v)} />
          <button
            type="button"
            onClick={resetPhoto}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/10 text-white/40 hover:text-white/70 hover:border-white/20 text-xs font-body font-medium transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Foto resetten
          </button>
          <p className="text-white/20 text-[10px] font-body">Tip: sleep de foto direct in de preview om te verplaatsen.</p>
        </div>
      </AdminCard>

      {/* Style card — Phase 2 */}
      <AdminCard>
        <div className="space-y-5">
          <SectionLabel icon={Palette} label="Stijl" />

          {/* Layout preset */}
          <AdminField label="Layout" hint="Positie van de tekst op de cover.">
            <div className="grid grid-cols-5 gap-2">
              {LAYOUT_PRESETS.map(preset => (
                <button
                  key={preset.id}
                  type="button"
                  title={preset.label}
                  onClick={() => set('layout', preset.id)}
                  className={`group p-1.5 rounded-lg border transition-all duration-200 ${
                    data.layout === preset.id
                      ? 'border-ember-500/40 bg-ember-500/8'
                      : 'border-white/8 hover:border-white/15'
                  }`}
                >
                  <LayoutThumb id={preset.id} active={data.layout === preset.id} />
                </button>
              ))}
            </div>
          </AdminField>

          {/* Overlay controls */}
          <AdminField label="Overlay" hint="Donkere laag over de foto voor leesbaarheid.">
            <div className="space-y-3">
              <div className="flex gap-2 flex-wrap">
                {([
                  { v: 'bottom-up' as GradientDir, label: 'Vanaf onder' },
                  { v: 'top-down' as GradientDir, label: 'Vanaf boven' },
                  { v: 'radial' as GradientDir, label: 'Radiaal' },
                  { v: 'none' as GradientDir, label: 'Vlak' },
                ]).map(opt => (
                  <OptionButton key={opt.v} value={opt.v} current={data.gradientDir} onClick={v => set('gradientDir', v)}>
                    {opt.label}
                  </OptionButton>
                ))}
              </div>
              <Slider label="Intensiteit" value={data.overlayIntensity} min={0} max={100} step={1} unit="%" onChange={v => set('overlayIntensity', v)} />
            </div>
          </AdminField>

          {/* Accent color */}
          <AdminField label="Accentkleur" hint="Het accent voor badge, streep en highlights.">
            <div className="flex gap-2 flex-wrap">
              {(Object.keys(ACCENTS) as AccentColor[]).map(color => (
                <button
                  key={color}
                  type="button"
                  title={color}
                  onClick={() => set('accent', color)}
                  className={`w-9 h-9 rounded-xl border-2 transition-all duration-200 flex items-center justify-center ${
                    data.accent === color
                      ? 'border-white/40 scale-110 shadow-lg'
                      : 'border-white/10 hover:border-white/25'
                  }`}
                  style={{ backgroundColor: ACCENTS[color].hex }}
                >
                  {data.accent === color && <X className="w-3.5 h-3.5 text-black/60" strokeWidth={3} />}
                </button>
              ))}
            </div>
          </AdminField>

          {/* Title size (preset) */}
          <AdminField label="Titelgrootte (preset)">
            <div className="flex gap-2">
              {(['sm', 'md', 'lg', 'xl'] as TitleSize[]).map(size => (
                <OptionButton key={size} value={size} current={data.titleSize} onClick={v => {
                  set('titleSize', v);
                  // Also update fine-grained font size to match preset
                  const sizeMap: Record<TitleSize, number> = { sm: 18, md: 24, lg: 32, xl: 40 };
                  set('titleFontSize', sizeMap[v]);
                }}>
                  {TITLE_SIZE_LABELS[size]}
                </OptionButton>
              ))}
            </div>
          </AdminField>

          {/* Text alignment */}
          <AdminField label="Uitlijning">
            <div className="flex gap-2">
              <OptionButton value="left" current={data.textAlign} onClick={v => set('textAlign', v)}>
                <AlignLeft className="w-3.5 h-3.5" />
              </OptionButton>
              <OptionButton value="center" current={data.textAlign} onClick={v => set('textAlign', v)}>
                <AlignCenter className="w-3.5 h-3.5" />
              </OptionButton>
              <OptionButton value="right" current={data.textAlign} onClick={v => set('textAlign', v)}>
                <AlignRight className="w-3.5 h-3.5" />
              </OptionButton>
            </div>
          </AdminField>

          {/* Badge style */}
          <AdminField label="Naam-badge stijl">
            <div className="flex gap-2 flex-wrap">
              {([
                { v: 'pill' as BadgeStyle,     label: 'Pil' },
                { v: 'underline' as BadgeStyle, label: 'Streep' },
                { v: 'solid' as BadgeStyle,     label: 'Solid' },
                { v: 'none' as BadgeStyle,      label: 'Geen' },
              ]).map(opt => (
                <OptionButton key={opt.v} value={opt.v} current={data.badgeStyle} onClick={v => set('badgeStyle', v)}>
                  {opt.label}
                </OptionButton>
              ))}
            </div>
          </AdminField>
        </div>
      </AdminCard>

      {/* Typography card — Phase 3 */}
      <AdminCard>
        <div className="space-y-5">
          <SectionLabel icon={Type} label="Typografie" />

          {/* Title */}
          <div className="space-y-3">
            <span className="text-[10px] font-body text-white/40 uppercase tracking-wide">Titel</span>
            <Slider label="Font size" value={data.titleFontSize} min={12} max={64} step={1} unit="px" onChange={v => set('titleFontSize', v)} />
            <Slider label="Font weight" value={data.titleWeight} min={400} max={900} step={100} onChange={v => set('titleWeight', v)} />
            <Slider label="Line height" value={data.titleLineHeight} min={0.8} max={2} step={0.05} onChange={v => set('titleLineHeight', v)} />
            <Slider label="Letter spacing" value={data.titleLetterSpacing} min={-0.1} max={0.3} step={0.01} unit="em" onChange={v => set('titleLetterSpacing', v)} />
          </div>

          {/* Subtitle */}
          <div className="space-y-3 pt-2 border-t border-white/6">
            <span className="text-[10px] font-body text-white/40 uppercase tracking-wide">Subtitel</span>
            <Slider label="Font size" value={data.subtitleFontSize} min={8} max={32} step={1} unit="px" onChange={v => set('subtitleFontSize', v)} />
            <Slider label="Opacity" value={data.subtitleOpacity} min={10} max={100} step={5} unit="%" onChange={v => set('subtitleOpacity', v)} />
          </div>

          {/* Quote */}
          <div className="space-y-3 pt-2 border-t border-white/6">
            <span className="text-[10px] font-body text-white/40 uppercase tracking-wide">Quote</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => set('quoteItalic', !data.quoteItalic)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-body font-medium transition-all ${
                  data.quoteItalic
                    ? 'bg-ember-500/12 border-ember-500/30 text-ember-300'
                    : 'bg-white/[0.03] border-white/8 text-white/35 hover:text-white/60'
                }`}
              >
                <span className="italic">Italic</span>
                {data.quoteItalic ? ' Aan' : ' Uit'}
              </button>
            </div>
            <Slider label="Font size" value={data.quoteFontSize} min={8} max={28} step={1} unit="px" onChange={v => set('quoteFontSize', v)} />
            <Slider label="Accent dikte" value={data.quoteAccentThickness} min={1} max={12} step={1} unit="px" onChange={v => set('quoteAccentThickness', v)} />
          </div>

          {/* Name */}
          <div className="space-y-3 pt-2 border-t border-white/6">
            <span className="text-[10px] font-body text-white/40 uppercase tracking-wide">Naam</span>
            <Slider label="Font size" value={data.nameFontSize} min={8} max={24} step={1} unit="px" onChange={v => set('nameFontSize', v)} />
            <Slider label="Badge padding" value={data.badgePadding} min={2} max={16} step={1} unit="px" onChange={v => set('badgePadding', v)} />
            <Slider label="Badge radius" value={data.badgeRadius} min={0} max={999} step={1} unit="px" onChange={v => set('badgeRadius', v)} />
          </div>
        </div>
      </AdminCard>

      {/* Reset design */}
      <button
        onClick={resetDesign}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-white/10 text-white/40 hover:text-white/70 hover:border-white/20 text-xs font-body font-medium transition-all"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        Reset ontwerp (behoudt foto)
      </button>
    </div>
  );

  // ─── Preview section ───────────────────────────────────────────────────────

  const previewSection = (
    <div className={fullscreen ? 'lg:fixed lg:inset-0 lg:z-40 lg:flex lg:items-center lg:justify-center lg:bg-black/80 lg:p-8' : 'lg:sticky lg:top-8 lg:self-start'}>
      <div className={fullscreen ? 'w-full max-w-6xl' : 'w-full'}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Frame className="w-3.5 h-3.5 text-ember-400/60" />
            <span className="text-xs font-medium tracking-[0.18em] uppercase text-white/30 font-body">Live Preview</span>
          </div>
          <div className="flex items-center gap-1.5">
            {/* Safe guides toggle */}
            <button
              type="button"
              onClick={() => setShowSafeGuides(!showSafeGuides)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[10px] font-body font-medium transition-all ${
                showSafeGuides
                  ? 'bg-ember-500/12 border-ember-500/30 text-ember-300'
                  : 'border-white/10 text-white/35 hover:text-white/60 hover:border-white/20'
              }`}
            >
              <Sliders className="w-3 h-3" />
              Safe guides
            </button>
            {/* Fullscreen toggle */}
            <button
              type="button"
              onClick={() => setFullscreen(!fullscreen)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[10px] font-body font-medium transition-all ${
                fullscreen
                  ? 'bg-ember-500/12 border-ember-500/30 text-ember-300'
                  : 'border-white/10 text-white/35 hover:text-white/60 hover:border-white/20'
              }`}
            >
              <Maximize2 className="w-3 h-3" />
              {fullscreen ? 'Sluiten' : 'Vergroot'}
            </button>
          </div>
        </div>

        {/* Preview with zoom */}
        <div className={`flex items-center justify-center ${fullscreen ? 'overflow-auto' : ''}`}>
          <div
            className="origin-center transition-transform duration-300"
            style={{ width: '100%', transform: previewZoom === 'fit' ? 'none' : `scale(${zoomScale})`, transformOrigin: 'top center' }}
          >
            <CoverPreview
              data={data}
              showSafeGuides={showSafeGuides}
              onPhotoDrag={(posX, posY) => { set('photoPosX', posX); set('photoPosY', posY); }}
            />
          </div>
        </div>

        {/* Zoom controls */}
        <div className="flex items-center justify-center gap-1.5 mt-3">
          {(['50', '75', '100', 'fit'] as PreviewZoom[]).map(z => (
            <button
              key={z}
              type="button"
              onClick={() => setPreviewZoom(z)}
              className={`px-3 py-1.5 rounded-lg border text-[10px] font-body font-medium transition-all ${
                previewZoom === z
                  ? 'bg-ember-500/12 border-ember-500/30 text-ember-300'
                  : 'border-white/8 text-white/35 hover:text-white/60 hover:border-white/15'
              }`}
            >
              {z === 'fit' ? 'Fit' : `${z}%`}
            </button>
          ))}
        </div>

        <p className="text-white/20 text-[10px] font-body mt-2 text-center">
          16:9 · live preview · fase 3
        </p>
      </div>
    </div>
  );

  return (
    <AdminShell>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-6xl">
        <AdminPageHeader
          title="Cover Studio"
          description="Ontwerp Hidden Battle covers met foto-editor, typografie en safe guides. Fase 3 — lokaal alleen."
          action={
            <button
              onClick={resetAll}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/10 text-white/40 hover:text-white/70 hover:border-white/20 text-xs font-body font-medium transition-all"
            >
              <X className="w-3.5 h-3.5" />
              Alles wissen
            </button>
          }
        />

        {/* Mobile: preview first, editor below. Desktop: editor left, preview right sticky. */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Mobile preview (shown first on small screens) */}
          <div className="lg:hidden order-1">
            {previewSection}
          </div>

          {/* Editor */}
          <div className="order-2 lg:order-1">
            {editorContent}
          </div>

          {/* Desktop preview (sticky) */}
          <div className="hidden lg:block order-3">
            {previewSection}
          </div>
        </div>
      </div>

      {/* Fullscreen overlay backdrop for mobile too */}
      {fullscreen && (
        <div
          className="fixed inset-0 z-30 bg-black/80 flex items-center justify-center p-4 lg:hidden"
          onClick={() => setFullscreen(false)}
        >
          <div className="w-full max-w-4xl" onClick={e => e.stopPropagation()}>
            <CoverPreview
              data={data}
              showSafeGuides={showSafeGuides}
              onPhotoDrag={(posX, posY) => { set('photoPosX', posX); set('photoPosY', posY); }}
            />
            <button
              onClick={() => setFullscreen(false)}
              className="mt-3 mx-auto flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/15 text-white/60 hover:text-white text-xs font-body font-medium transition-all"
            >
              <X className="w-3.5 h-3.5" />
              Sluiten
            </button>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
