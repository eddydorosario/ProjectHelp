'use client';

import { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { AdminField, AdminInput, AdminTextarea } from '@/components/admin/AdminField';
import {
  Upload, X, Image as ImageIcon, Frame, AlignLeft, AlignCenter, AlignRight,
  AlignVerticalJustifyStart, AlignVerticalJustifyCenter, AlignVerticalJustifyEnd,
  Sun, Layers, Palette, Type, Focus, BadgeCheck,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

type LayoutPreset = 'bottom-left' | 'bottom-center' | 'top-left' | 'center' | 'split';
type GradientDir = 'bottom-up' | 'top-down' | 'radial' | 'none';
type AccentColor = 'ember' | 'yellow' | 'blue' | 'green' | 'rose' | 'white';
type TitleSize = 'sm' | 'md' | 'lg' | 'xl';
type TextAlign = 'left' | 'center' | 'right';
type FocalPoint = 'left-top' | 'center-top' | 'right-top' | 'left-center' | 'center-center' | 'right-center' | 'left-bottom' | 'center-bottom' | 'right-bottom';
type BadgeStyle = 'pill' | 'underline' | 'solid' | 'none';

interface CoverData {
  photo: string;
  name: string;
  titleLine1: string;
  titleLine2: string;
  subtitle: string;
  quote: string;
  // Phase 2 style controls
  layout: LayoutPreset;
  gradientDir: GradientDir;
  overlayIntensity: number; // 0–100
  accent: AccentColor;
  titleSize: TitleSize;
  textAlign: TextAlign;
  focalPoint: FocalPoint;
  badgeStyle: BadgeStyle;
}

const EMPTY: CoverData = {
  photo: '',
  name: '',
  titleLine1: '',
  titleLine2: '',
  subtitle: '',
  quote: '',
  // Phase 2 defaults
  layout: 'bottom-left',
  gradientDir: 'bottom-up',
  overlayIntensity: 70,
  accent: 'ember',
  titleSize: 'lg',
  textAlign: 'left',
  focalPoint: 'center-center',
  badgeStyle: 'pill',
};

// ─── Style maps ───────────────────────────────────────────────────────────────

const ACCENTS: Record<AccentColor, { hex: string; bg: string; border: string; text: string; dot: string; bar: string }> = {
  ember:  { hex: '#f97316', bg: 'bg-ember-500/20',  border: 'border-ember-500/30',  text: 'text-ember-300',  dot: 'bg-ember-400',  bar: 'bg-ember-500/60' },
  yellow: { hex: '#facc15', bg: 'bg-yellow-500/20', border: 'border-yellow-500/30', text: 'text-yellow-300', dot: 'bg-yellow-400', bar: 'bg-yellow-500/60' },
  blue:   { hex: '#3b82f6', bg: 'bg-blue-500/20',   border: 'border-blue-500/30',   text: 'text-blue-300',   dot: 'bg-blue-400',   bar: 'bg-blue-500/60' },
  green:  { hex: '#22c55e', bg: 'bg-emerald-500/20',border: 'border-emerald-500/30',text: 'text-emerald-300',dot: 'bg-emerald-400',bar: 'bg-emerald-500/60' },
  rose:   { hex: '#f43f5e', bg: 'bg-rose-500/20',   border: 'border-rose-500/30',   text: 'text-rose-300',   dot: 'bg-rose-400',   bar: 'bg-rose-500/60' },
  white:  { hex: '#ffffff', bg: 'bg-white/20',      border: 'border-white/30',      text: 'text-white',      dot: 'bg-white',      bar: 'bg-white/60' },
};

const TITLE_SIZES: Record<TitleSize, { text: string; preview: string }> = {
  sm: { text: 'Klein',   preview: 'text-sm sm:text-base lg:text-lg' },
  md: { text: 'Normaal', preview: 'text-base sm:text-lg lg:text-xl' },
  lg: { text: 'Groot',   preview: 'text-lg sm:text-2xl lg:text-3xl' },
  xl: { text: 'Extra',   preview: 'text-xl sm:text-3xl lg:text-4xl' },
};

const FOCAL_MAP: Record<FocalPoint, string> = {
  'left-top':      'object-left top',
  'center-top':    'object-center top',
  'right-top':     'object-right top',
  'left-center':   'object-left center',
  'center-center': 'object-center center',
  'right-center':  'object-right center',
  'left-bottom':   'object-left bottom',
  'center-bottom': 'object-center bottom',
  'right-bottom':  'object-right bottom',
};

// ─── Layout preset visual ─────────────────────────────────────────────────────

const LAYOUT_PRESETS: { id: LayoutPreset; label: string }[] = [
  { id: 'bottom-left',  label: 'Onder links' },
  { id: 'bottom-center',label: 'Onder midden' },
  { id: 'top-left',     label: 'Boven links' },
  { id: 'center',       label: 'Gecentreerd' },
  { id: 'split',        label: 'Split' },
];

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

// ─── Small option button ──────────────────────────────────────────────────────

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

// ─── Main page ────────────────────────────────────────────────────────────────

export default function CoverStudioPage() {
  const [data, setData] = useState<CoverData>(EMPTY);
  const [dragOver, setDragOver] = useState(false);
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

  const reset = () => {
    if (data.photo) URL.revokeObjectURL(data.photo);
    setData(EMPTY);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const hasContent = data.photo || data.name || data.titleLine1 || data.titleLine2 || data.subtitle || data.quote;
  const accent = ACCENTS[data.accent];

  // Overlay style based on gradient direction + intensity
  const overlayStyle = (() => {
    const alpha = data.overlayIntensity / 100;
    switch (data.gradientDir) {
      case 'bottom-up':  return { background: `linear-gradient(to top, rgba(0,0,0,${alpha}) 0%, rgba(0,0,0,${alpha * 0.4}) 50%, rgba(0,0,0,${alpha * 0.15}) 100%)` };
      case 'top-down':   return { background: `linear-gradient(to bottom, rgba(0,0,0,${alpha}) 0%, rgba(0,0,0,${alpha * 0.4}) 50%, rgba(0,0,0,${alpha * 0.15}) 100%)` };
      case 'radial':     return { background: `radial-gradient(ellipse at center, rgba(0,0,0,${alpha * 0.2}) 0%, rgba(0,0,0,${alpha}) 100%)` };
      case 'none':       return { background: `rgba(0,0,0,${alpha * 0.3})` };
    }
  })();

  // Layout-based content positioning
  const contentPosition = (() => {
    switch (data.layout) {
      case 'bottom-left':   return 'items-start justify-end text-left';
      case 'bottom-center': return 'items-center justify-end text-center';
      case 'top-left':      return 'items-start justify-start text-left';
      case 'center':        return 'items-center justify-center text-center';
      case 'split':         return 'items-start justify-between text-left';
    }
  })();

  const alignClass = data.textAlign === 'center' ? 'text-center' : data.textAlign === 'right' ? 'text-right' : 'text-left';
  const titleSizeClass = TITLE_SIZES[data.titleSize].preview;

  return (
    <AdminShell>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-6xl">
        <AdminPageHeader
          title="Cover Studio"
          description="Ontwerp Hidden Battle covers met live preview en stijlcontroles. Fase 2 — lokaal alleen."
          action={
            <button
              onClick={reset}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/10 text-white/40 hover:text-white/70 hover:border-white/20 text-xs font-body font-medium transition-all"
            >
              <X className="w-3.5 h-3.5" />
              Wissen
            </button>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* ─── Form ─── */}
          <div className="space-y-5">
            {/* Content card */}
            <AdminCard>
              <div className="space-y-5">
                <div className="flex items-center gap-2 mb-1">
                  <Type className="w-3.5 h-3.5 text-ember-400/50" />
                  <span className="text-[10px] font-medium tracking-[0.2em] uppercase text-white/25 font-body">Inhoud</span>
                </div>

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
                  placeholder="Bijv. Project HELP Portugal"
                  value={data.name}
                  onChange={e => set('name', e.target.value)}
                />

                <AdminInput
                  label="Titelregel 1"
                  placeholder="Bijv. Verborgen Gevechten"
                  value={data.titleLine1}
                  onChange={e => set('titleLine1', e.target.value)}
                />

                <AdminInput
                  label="Titelregel 2"
                  placeholder="Bijv. Een verhaal van hoop"
                  value={data.titleLine2}
                  onChange={e => set('titleLine2', e.target.value)}
                />

                <AdminInput
                  label="Subtitel"
                  placeholder="Bijv. Première · 15 maart 2026"
                  value={data.subtitle}
                  onChange={e => set('subtitle', e.target.value)}
                />

                <AdminTextarea
                  label="Quote"
                  placeholder="Bijv. Je bent niet alleen in dit gevecht."
                  rows={3}
                  value={data.quote}
                  onChange={e => set('quote', e.target.value)}
                />
              </div>
            </AdminCard>

            {/* Style card — Phase 2 */}
            <AdminCard>
              <div className="space-y-5">
                <div className="flex items-center gap-2 mb-1">
                  <Palette className="w-3.5 h-3.5 text-ember-400/50" />
                  <span className="text-[10px] font-medium tracking-[0.2em] uppercase text-white/25 font-body">Stijl</span>
                </div>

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
                    {/* Gradient direction */}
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
                    {/* Intensity slider */}
                    <div className="flex items-center gap-3">
                      <Sun className="w-3.5 h-3.5 text-white/25 flex-shrink-0" />
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={data.overlayIntensity}
                        onChange={e => set('overlayIntensity', parseInt(e.target.value))}
                        className="flex-1 accent-ember-500 h-1.5 cursor-pointer"
                      />
                      <span className="text-xs font-body text-white/40 w-8 text-right tabular-nums">{data.overlayIntensity}%</span>
                    </div>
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

                {/* Title size */}
                <AdminField label="Titelgrootte">
                  <div className="flex gap-2">
                    {(['sm', 'md', 'lg', 'xl'] as TitleSize[]).map(size => (
                      <OptionButton key={size} value={size} current={data.titleSize} onClick={v => set('titleSize', v)}>
                        {TITLE_SIZES[size].text}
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

                {/* Photo focal point */}
                <AdminField label="Focuspunt foto" hint="Waar de foto op scherp staat.">
                  <div className="flex items-start gap-3">
                    <Focus className="w-3.5 h-3.5 text-white/25 flex-shrink-0 mt-0.5" />
                    <div className="grid grid-cols-3 gap-1.5 w-24">
                      {([
                        'left-top','center-top','right-top',
                        'left-center','center-center','right-center',
                        'left-bottom','center-bottom','right-bottom',
                      ] as FocalPoint[]).map(fp => (
                        <button
                          key={fp}
                          type="button"
                          onClick={() => set('focalPoint', fp)}
                          className={`aspect-square rounded-md border transition-all duration-150 ${
                            data.focalPoint === fp
                              ? 'border-ember-500/50 bg-ember-500/20'
                              : 'border-white/10 bg-white/[0.03] hover:border-white/20'
                          }`}
                        />
                      ))}
                    </div>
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
          </div>

          {/* ─── Live Preview ─── */}
          <div className="lg:sticky lg:top-8 lg:self-start">
            <div className="flex items-center gap-2 mb-3">
              <Frame className="w-3.5 h-3.5 text-ember-400/60" />
              <span className="text-xs font-medium tracking-[0.18em] uppercase text-white/30 font-body">Live Preview</span>
            </div>

            {/* 16:9 preview — never distorts */}
            <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-white/10 bg-[#060810] shadow-2xl">
              {/* Background photo with focal point */}
              {data.photo ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={data.photo}
                  alt=""
                  className={`absolute inset-0 w-full h-full object-cover ${FOCAL_MAP[data.focalPoint]}`}
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <ImageIcon className="w-12 h-12 text-white/8" />
                </div>
              )}

              {/* Gradient overlay */}
              <div className="absolute inset-0" style={overlayStyle} />

              {/* Content */}
              <div className={`absolute inset-0 flex flex-col ${contentPosition} p-5 sm:p-7`}>
                {/* Split layout: name top-left, rest bottom */}
                {data.layout === 'split' ? (
                  <>
                    <div className={alignClass}>
                      {data.name && data.badgeStyle !== 'none' && (
                        <NameBadge name={data.name} accent={accent} style={data.badgeStyle} />
                      )}
                    </div>
                    <div className={alignClass}>
                      {(data.titleLine1 || data.titleLine2) && (
                        <div className="mb-2">
                          {data.titleLine1 && (
                            <h2 className={`font-heading font-bold text-white ${titleSizeClass} tracking-tight leading-[1.1] drop-shadow-lg`}>
                              {data.titleLine1}
                            </h2>
                          )}
                          {data.titleLine2 && (
                            <h2 className={`font-heading font-bold text-white ${titleSizeClass} tracking-tight leading-[1.1] drop-shadow-lg`}>
                              {data.titleLine2}
                            </h2>
                          )}
                        </div>
                      )}
                      {data.subtitle && (
                        <p className="text-white/60 font-body text-xs sm:text-sm mb-3">{data.subtitle}</p>
                      )}
                      {data.quote && (
                        <div className="flex items-start gap-2 mt-1">
                          <span className={`w-1 h-full min-h-[1.5rem] rounded-full ${accent.bar} flex-shrink-0`} />
                          <p className="font-body text-white/80 text-xs sm:text-sm italic leading-relaxed line-clamp-3">
                            {data.quote}
                          </p>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    {/* Name badge */}
                    {data.name && data.badgeStyle !== 'none' && (
                      <div className="mb-3">
                        <NameBadge name={data.name} accent={accent} style={data.badgeStyle} />
                      </div>
                    )}

                    {/* Title lines */}
                    {(data.titleLine1 || data.titleLine2) && (
                      <div className={`mb-2 ${alignClass}`}>
                        {data.titleLine1 && (
                          <h2 className={`font-heading font-bold text-white ${titleSizeClass} tracking-tight leading-[1.1] drop-shadow-lg`}>
                            {data.titleLine1}
                          </h2>
                        )}
                        {data.titleLine2 && (
                          <h2 className={`font-heading font-bold text-white ${titleSizeClass} tracking-tight leading-[1.1] drop-shadow-lg`}>
                            {data.titleLine2}
                          </h2>
                        )}
                      </div>
                    )}

                    {/* Subtitle */}
                    {data.subtitle && (
                      <p className={`text-white/60 font-body text-xs sm:text-sm mb-3 ${alignClass}`}>{data.subtitle}</p>
                    )}

                    {/* Quote */}
                    {data.quote && (
                      <div className={`flex items-start gap-2 mt-1 ${data.textAlign === 'center' ? 'justify-center' : data.textAlign === 'right' ? 'justify-end' : ''}`}>
                        <span className={`w-1 h-full min-h-[1.5rem] rounded-full ${accent.bar} flex-shrink-0`} />
                        <p className="font-body text-white/80 text-xs sm:text-sm italic leading-relaxed line-clamp-3">
                          {data.quote}
                        </p>
                      </div>
                    )}
                  </>
                )}

                {/* Empty state hint */}
                {!hasContent && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <Frame className="w-8 h-8 text-white/10 mb-2" />
                    <p className="text-white/15 text-xs font-body">Vul het formulier in om de preview te zien</p>
                  </div>
                )}
              </div>
            </div>

            {/* Preview info */}
            <p className="text-white/20 text-[10px] font-body mt-2 text-center">
              16:9 verhouding · live preview · fase 2
            </p>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

// ─── Name badge component ─────────────────────────────────────────────────────

function NameBadge({ name, accent, style }: { name: string; accent: typeof ACCENTS[AccentColor]; style: BadgeStyle }) {
  if (style === 'none') return null;

  if (style === 'pill') {
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${accent.bg} ${accent.border} border backdrop-blur-sm`}>
        <span className={`w-1.5 h-1.5 rounded-full ${accent.dot}`} />
        <span className={`text-[10px] sm:text-xs font-body font-semibold ${accent.text} tracking-wide`}>{name}</span>
      </span>
    );
  }

  if (style === 'underline') {
    return (
      <span className={`inline-flex flex-col gap-1`}>
        <span className={`text-[10px] sm:text-xs font-body font-semibold ${accent.text} tracking-wide`}>{name}</span>
        <span className={`h-0.5 w-full rounded-full ${accent.bar}`} />
      </span>
    );
  }

  // solid
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/70 backdrop-blur-sm border border-white/15">
      <span className={`w-1.5 h-1.5 rounded-full ${accent.dot}`} />
      <span className="text-[10px] sm:text-xs font-body font-semibold text-white tracking-wide">{name}</span>
    </span>
  );
}
