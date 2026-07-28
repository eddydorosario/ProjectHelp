'use client';

import { useState, useRef, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { AdminField, AdminInput, AdminTextarea } from '@/components/admin/AdminField';
import { Upload, X, Image as ImageIcon, Frame, AlignLeft, AlignCenter, AlignRight, Palette, Type, Focus, RotateCcw, Maximize2, FileSliders as Sliders, ChevronDown, Layers, Sun, Sparkles, Wand as Wand2, Check, Lock } from 'lucide-react';
import {
  type CoverData, type LayoutPreset, type GradientDir, type AccentColor,
  type TitleSize, type BadgeStyle, type PreviewZoom, type SubjectMode,
  EMPTY, DESIGN_DEFAULTS, ACCENTS, TITLE_SIZE_LABELS, LAYOUT_PRESETS,
  PLACEHOLDERS, CONTENT_KEYS,
} from './types';
import { TEMPLATES, TEMPLATE_CATEGORIES, getTemplate, applyTemplate } from '@/lib/cover-studio/templates';
import CoverPreview from './CoverPreview';

// ─── UI helpers ──────────────────────────────────────────────────────────────

function OptionButton<T extends string>({
  value, current, onClick, children, title,
}: {
  value: T; current: T; onClick: (v: T) => void; children: React.ReactNode; title?: string;
}) {
  const active = value === current;
  return (
    <button type="button" title={title} onClick={() => onClick(value)}
      className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-body font-medium transition-all duration-200 ${
        active ? 'bg-ember-500/12 border-ember-500/30 text-ember-300'
        : 'bg-white/[0.03] border-white/8 text-white/35 hover:text-white/60 hover:border-white/15'
      }`}>
      {children}
    </button>
  );
}

function Slider({ label, value, min, max, step = 1, unit = '', onChange }: {
  label: string; value: number; min: number; max: number; step?: number; unit?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-body text-white/40 uppercase tracking-wide">{label}</span>
        <span className="text-[10px] font-body text-white/30 tabular-nums">{value}{unit}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        className="w-full accent-ember-500 h-1.5 cursor-pointer" />
    </div>
  );
}

function LayoutThumb({ id, active }: { id: LayoutPreset; active: boolean }) {
  const bar = 'absolute h-1 rounded-full bg-current';
  return (
    <div className={`relative w-full aspect-video rounded-md border ${active ? 'border-ember-500/40 bg-ember-500/8 text-ember-400' : 'border-white/10 bg-white/[0.03] text-white/25'} overflow-hidden`}>
      {id === 'bottom-left' && <div className="absolute bottom-1 left-1 right-1/2 space-y-0.5"><div className={`${bar} w-3/4`} /><div className={`${bar} w-1/2`} /></div>}
      {id === 'bottom-center' && <div className="absolute bottom-1 left-1/2 -translate-x-1/2 space-y-0.5 flex flex-col items-center"><div className={`${bar} w-3/4`} /><div className={`${bar} w-1/2`} /></div>}
      {id === 'top-left' && <div className="absolute top-1 left-1 right-1/2 space-y-0.5"><div className={`${bar} w-3/4`} /><div className={`${bar} w-1/2`} /></div>}
      {id === 'center' && <div className="absolute inset-0 flex flex-col items-center justify-center space-y-0.5"><div className={`${bar} w-3/4`} /><div className={`${bar} w-1/2`} /></div>}
      {id === 'split' && (<>
        <div className="absolute top-1 left-1 right-1/2 space-y-0.5"><div className={`${bar} w-3/4`} /></div>
        <div className="absolute bottom-1 right-1 left-1/2 space-y-0.5 flex flex-col items-end"><div className={`${bar} w-3/4`} /><div className={`${bar} w-1/2`} /></div>
      </>)}
    </div>
  );
}

// ─── Accordion section ────────────────────────────────────────────────────────

type SectionId = 'content' | 'photo' | 'style' | 'typography' | 'background' | 'subject' | 'guides' | 'templates';

function AccordionSection({
  id, icon: Icon, label, isOpen, onToggle, children,
}: {
  id: SectionId; icon: React.ElementType; label: string; isOpen: boolean; onToggle: (id: SectionId) => void; children: React.ReactNode;
}) {
  return (
    <div className="border-b border-white/6 last:border-b-0">
      <button
        type="button"
        onClick={() => onToggle(id)}
        className={`w-full flex items-center justify-between px-4 py-3.5 text-left transition-colors ${
          isOpen ? 'bg-white/[0.03]' : 'hover:bg-white/[0.02]'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <Icon className={`w-4 h-4 ${isOpen ? 'text-ember-400' : 'text-white/30'}`} />
          <span className={`text-sm font-body font-medium ${isOpen ? 'text-white/80' : 'text-white/50'}`}>{label}</span>
        </div>
        <ChevronDown className={`w-4 h-4 text-white/30 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="px-4 py-4 space-y-4">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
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
  const [activeSection, setActiveSection] = useState<SectionId>('content');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Mark as modified when a design key changes (not content)
  const set = <K extends keyof CoverData>(key: K, value: CoverData[K]) => {
    setData(prev => {
      const isContent = CONTENT_KEYS.has(key as string);
      return { ...prev, [key]: value, isModified: isContent ? prev.isModified : true };
    });
  };

  const handleFile = useCallback((file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    setData(prev => {
      if (prev.photo) URL.revokeObjectURL(prev.photo);
      return { ...prev, photo: url };
    });
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files?.[0]);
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
    setData(prev => ({ ...prev, ...DESIGN_DEFAULTS, isModified: false }));
  };

  const resetPhoto = () => {
    setData(prev => ({ ...prev, photoZoom: 100, photoPosX: 0, photoPosY: 0, photoRotate: 0, isModified: true }));
  };

  // ─── Template actions ──────────────────────────────────────────────────────

  const applyPreset = (templateId: string) => {
    const template = getTemplate(templateId);
    if (!template) return;
    const designDefaults = applyTemplate(template);
    setData(prev => ({
      ...prev,
      ...designDefaults,
      templateId,
      isModified: false,
    }));
  };

  const restorePreset = () => {
    if (!data.templateId) return;
    applyPreset(data.templateId);
  };

  const toggleSection = (id: SectionId) => {
    setActiveSection(prev => prev === id ? id : id);
  };

  const zoomScale = previewZoom === 'fit' ? 1 : parseInt(previewZoom) / 100;
  const currentTemplate = data.templateId ? getTemplate(data.templateId) : undefined;

  // ─── Editor sections ────────────────────────────────────────────────────────

  const sections: { id: SectionId; icon: React.ElementType; label: string; content: React.ReactNode }[] = [
    {
      id: 'content',
      icon: Type,
      label: 'Inhoud',
      content: (
        <>
          <AdminField label="Foto" hint="Lokaal alleen — niets wordt opgeslagen.">
            <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e => handleFile(e.target.files?.[0])} />
            {data.photo ? (
              <div className="relative aspect-video rounded-xl overflow-hidden border border-white/10 group">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={data.photo} alt="Preview" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <button type="button" onClick={() => fileInputRef.current?.click()} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-body font-medium transition-colors">
                    <Upload className="w-3 h-3" /> Vervangen
                  </button>
                  <button type="button" onClick={removePhoto} className="w-8 h-8 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 flex items-center justify-center text-rose-400 transition-colors">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" onClick={() => fileInputRef.current?.click()} onDrop={handleDrop}
                onDragOver={e => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)}
                className={`w-full aspect-video rounded-xl border-2 border-dashed transition-all duration-200 flex flex-col items-center justify-center gap-2.5 cursor-pointer ${
                  dragOver ? 'border-ember-500/60 bg-ember-500/8' : 'border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]'
                }`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${dragOver ? 'bg-ember-500/15' : 'bg-white/[0.04]'}`}>
                  <ImageIcon className={`w-5 h-5 ${dragOver ? 'text-ember-400' : 'text-white/25'}`} />
                </div>
                <div className="text-center px-4">
                  <p className="text-white/50 text-xs font-body font-medium">{dragOver ? 'Loslaten om te uploaden' : 'Klik of sleep een afbeelding'}</p>
                  <p className="text-white/20 text-[10px] font-body mt-0.5">JPG, PNG, WebP · lokaal alleen</p>
                </div>
              </button>
            )}
          </AdminField>
          <AdminInput label="Naam" placeholder={PLACEHOLDERS.name} value={data.name} onChange={e => set('name', e.target.value)} />
          <AdminInput label="Titelregel 1" placeholder={PLACEHOLDERS.titleLine1} value={data.titleLine1} onChange={e => set('titleLine1', e.target.value)} />
          <AdminInput label="Titelregel 2" placeholder={PLACEHOLDERS.titleLine2} value={data.titleLine2} onChange={e => set('titleLine2', e.target.value)} />
          <AdminInput label="Subtitel" placeholder={PLACEHOLDERS.subtitle} value={data.subtitle} onChange={e => set('subtitle', e.target.value)} />
          <AdminTextarea label="Quote" placeholder={PLACEHOLDERS.quote} rows={3} value={data.quote} onChange={e => set('quote', e.target.value)} />
        </>
      ),
    },
    {
      id: 'photo',
      icon: Focus,
      label: 'Foto',
      content: (
        <>
          <Slider label="Zoom" value={data.photoZoom} min={100} max={300} step={1} unit="%" onChange={v => set('photoZoom', v)} />
          <Slider label="Horizontale positie" value={data.photoPosX} min={-500} max={500} step={1} unit="px" onChange={v => set('photoPosX', v)} />
          <Slider label="Verticale positie" value={data.photoPosY} min={-500} max={500} step={1} unit="px" onChange={v => set('photoPosY', v)} />
          <Slider label="Rotatie" value={data.photoRotate} min={-45} max={45} step={1} unit="°" onChange={v => set('photoRotate', v)} />
          <button type="button" onClick={resetPhoto} className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/10 text-white/40 hover:text-white/70 hover:border-white/20 text-xs font-body font-medium transition-all">
            <RotateCcw className="w-3.5 h-3.5" /> Foto resetten
          </button>
          <p className="text-white/20 text-[10px] font-body">Tip: sleep de foto direct in de preview om te verplaatsen.</p>
        </>
      ),
    },
    {
      id: 'style',
      icon: Palette,
      label: 'Stijl',
      content: (
        <>
          <AdminField label="Layout" hint="Positie van de tekst op de cover.">
            <div className="grid grid-cols-5 gap-2">
              {LAYOUT_PRESETS.map(preset => (
                <button key={preset.id} type="button" title={preset.label} onClick={() => set('layout', preset.id)}
                  className={`group p-1.5 rounded-lg border transition-all duration-200 ${data.layout === preset.id ? 'border-ember-500/40 bg-ember-500/8' : 'border-white/8 hover:border-white/15'}`}>
                  <LayoutThumb id={preset.id} active={data.layout === preset.id} />
                </button>
              ))}
            </div>
          </AdminField>
          <AdminField label="Overlay" hint="Donkere laag over de foto voor leesbaarheid.">
            <div className="space-y-3">
              <div className="flex gap-2 flex-wrap">
                {([{ v: 'bottom-up' as GradientDir, l: 'Vanaf onder' }, { v: 'top-down' as GradientDir, l: 'Vanaf boven' }, { v: 'radial' as GradientDir, l: 'Radiaal' }, { v: 'none' as GradientDir, l: 'Vlak' }]).map(o => (
                  <OptionButton key={o.v} value={o.v} current={data.gradientDir} onClick={v => set('gradientDir', v)}>{o.l}</OptionButton>
                ))}
              </div>
              <Slider label="Intensiteit" value={data.overlayIntensity} min={0} max={100} step={1} unit="%" onChange={v => set('overlayIntensity', v)} />
            </div>
          </AdminField>
          <AdminField label="Accentkleur" hint="Het accent voor badge, streep en highlights.">
            <div className="flex gap-2 flex-wrap">
              {(Object.keys(ACCENTS) as AccentColor[]).map(color => (
                <button key={color} type="button" title={color} onClick={() => set('accent', color)}
                  className={`w-9 h-9 rounded-xl border-2 transition-all duration-200 flex items-center justify-center ${data.accent === color ? 'border-white/40 scale-110 shadow-lg' : 'border-white/10 hover:border-white/25'}`}
                  style={{ backgroundColor: ACCENTS[color].hex }}>
                  {data.accent === color && <X className="w-3.5 h-3.5 text-black/60" strokeWidth={3} />}
                </button>
              ))}
            </div>
          </AdminField>
          <AdminField label="Titelgrootte (preset)">
            <div className="flex gap-2">
              {(['sm', 'md', 'lg', 'xl'] as TitleSize[]).map(size => (
                <OptionButton key={size} value={size} current={data.titleSize} onClick={v => {
                  set('titleSize', v);
                  const sizeMap: Record<TitleSize, number> = { sm: 18, md: 24, lg: 32, xl: 40 };
                  set('titleFontSize', sizeMap[v]);
                }}>{TITLE_SIZE_LABELS[size]}</OptionButton>
              ))}
            </div>
          </AdminField>
          <AdminField label="Uitlijning">
            <div className="flex gap-2">
              <OptionButton value="left" current={data.textAlign} onClick={v => set('textAlign', v)}><AlignLeft className="w-3.5 h-3.5" /></OptionButton>
              <OptionButton value="center" current={data.textAlign} onClick={v => set('textAlign', v)}><AlignCenter className="w-3.5 h-3.5" /></OptionButton>
              <OptionButton value="right" current={data.textAlign} onClick={v => set('textAlign', v)}><AlignRight className="w-3.5 h-3.5" /></OptionButton>
            </div>
          </AdminField>
          <AdminField label="Naam-badge stijl">
            <div className="flex gap-2 flex-wrap">
              {([{ v: 'pill' as BadgeStyle, l: 'Pil' }, { v: 'underline' as BadgeStyle, l: 'Streep' }, { v: 'solid' as BadgeStyle, l: 'Solid' }, { v: 'none' as BadgeStyle, l: 'Geen' }]).map(o => (
                <OptionButton key={o.v} value={o.v} current={data.badgeStyle} onClick={v => set('badgeStyle', v)}>{o.l}</OptionButton>
              ))}
            </div>
          </AdminField>
        </>
      ),
    },
    {
      id: 'typography',
      icon: Type,
      label: 'Typografie',
      content: (
        <>
          <div className="space-y-3">
            <span className="text-[10px] font-body text-white/40 uppercase tracking-wide">Titel</span>
            <Slider label="Font size" value={data.titleFontSize} min={12} max={64} step={1} unit="px" onChange={v => set('titleFontSize', v)} />
            <Slider label="Font weight" value={data.titleWeight} min={400} max={900} step={100} onChange={v => set('titleWeight', v)} />
            <Slider label="Line height" value={data.titleLineHeight} min={0.8} max={2} step={0.05} onChange={v => set('titleLineHeight', v)} />
            <Slider label="Letter spacing" value={data.titleLetterSpacing} min={-0.1} max={0.3} step={0.01} unit="em" onChange={v => set('titleLetterSpacing', v)} />
          </div>
          <div className="space-y-3 pt-2 border-t border-white/6">
            <span className="text-[10px] font-body text-white/40 uppercase tracking-wide">Subtitel</span>
            <Slider label="Font size" value={data.subtitleFontSize} min={8} max={32} step={1} unit="px" onChange={v => set('subtitleFontSize', v)} />
            <Slider label="Opacity" value={data.subtitleOpacity} min={10} max={100} step={5} unit="%" onChange={v => set('subtitleOpacity', v)} />
          </div>
          <div className="space-y-3 pt-2 border-t border-white/6">
            <span className="text-[10px] font-body text-white/40 uppercase tracking-wide">Quote</span>
            <button type="button" onClick={() => set('quoteItalic', !data.quoteItalic)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-body font-medium transition-all ${data.quoteItalic ? 'bg-ember-500/12 border-ember-500/30 text-ember-300' : 'bg-white/[0.03] border-white/8 text-white/35 hover:text-white/60'}`}>
              <span className="italic">Italic</span> {data.quoteItalic ? 'Aan' : 'Uit'}
            </button>
            <Slider label="Font size" value={data.quoteFontSize} min={8} max={28} step={1} unit="px" onChange={v => set('quoteFontSize', v)} />
            <Slider label="Accent dikte" value={data.quoteAccentThickness} min={1} max={12} step={1} unit="px" onChange={v => set('quoteAccentThickness', v)} />
          </div>
          <div className="space-y-3 pt-2 border-t border-white/6">
            <span className="text-[10px] font-body text-white/40 uppercase tracking-wide">Naam</span>
            <Slider label="Font size" value={data.nameFontSize} min={8} max={24} step={1} unit="px" onChange={v => set('nameFontSize', v)} />
            <Slider label="Badge padding" value={data.badgePadding} min={2} max={16} step={1} unit="px" onChange={v => set('badgePadding', v)} />
            <Slider label="Badge radius" value={data.badgeRadius} min={0} max={999} step={1} unit="px" onChange={v => set('badgeRadius', v)} />
          </div>
        </>
      ),
    },
    {
      id: 'background',
      icon: Layers,
      label: 'Achtergrond',
      content: (
        <>
          <AdminField label="Achtergrondkleur">
            <div className="flex items-center gap-2">
              <input type="color" value={data.bgColor} onChange={e => set('bgColor', e.target.value)}
                className="w-10 h-10 rounded-lg border border-white/10 cursor-pointer bg-transparent" />
              <input type="text" value={data.bgColor} onChange={e => set('bgColor', e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg bg-white/[0.03] border border-white/8 text-xs font-body text-white/70 focus:outline-none focus:border-ember-500/30" />
            </div>
          </AdminField>
          <AdminField label="Gloed" hint="Oranje radiale gloed achter het onderwerp.">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <input type="color" value={data.glowColor} onChange={e => set('glowColor', e.target.value)}
                  className="w-10 h-10 rounded-lg border border-white/10 cursor-pointer bg-transparent" />
                <input type="text" value={data.glowColor} onChange={e => set('glowColor', e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg bg-white/[0.03] border border-white/8 text-xs font-body text-white/70 focus:outline-none focus:border-ember-500/30" />
              </div>
              <Slider label="Gloed X-positie" value={data.glowPosX} min={0} max={100} step={1} unit="%" onChange={v => set('glowPosX', v)} />
              <Slider label="Gloed Y-positie" value={data.glowPosY} min={0} max={100} step={1} unit="%" onChange={v => set('glowPosY', v)} />
              <Slider label="Gloed grootte" value={data.glowSize} min={10} max={100} step={1} unit="%" onChange={v => set('glowSize', v)} />
              <Slider label="Gloed intensiteit" value={data.glowIntensity} min={0} max={100} step={1} unit="%" onChange={v => set('glowIntensity', v)} />
            </div>
          </AdminField>
          <AdminField label="Vignette" hint="Donkere randen rondom de cover.">
            <Slider label="Vignette intensiteit" value={data.vignetteIntensity} min={0} max={100} step={1} unit="%" onChange={v => set('vignetteIntensity', v)} />
          </AdminField>
          <AdminField label="Grain" hint="Subtiele filmkorrel textuur.">
            <Slider label="Grain intensiteit" value={data.grainIntensity} min={0} max={50} step={1} unit="%" onChange={v => set('grainIntensity', v)} />
          </AdminField>
          <AdminField label="Rook / textuur" hint="Optionele CSS textuur laag.">
            <button type="button" onClick={() => set('smokeToggle', !data.smokeToggle)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-body font-medium transition-all ${data.smokeToggle ? 'bg-ember-500/12 border-ember-500/30 text-ember-300' : 'bg-white/[0.03] border-white/8 text-white/35 hover:text-white/60'}`}>
              {data.smokeToggle ? 'Aan' : 'Uit'}
            </button>
          </AdminField>
        </>
      ),
    },
    {
      id: 'subject',
      icon: Wand2,
      label: 'Onderwerp',
      content: (
        <>
          <AdminField label="Onderwerp modus" hint="Hoe de foto wordt getoond.">
            <div className="space-y-2">
              {([
                { v: 'original' as SubjectMode, l: 'Originele foto', d: 'Volledige afbeelding als achtergrond' },
                { v: 'transparent' as SubjectMode, l: 'Transparante PNG', d: 'Alpha behouden, achtergrond zichtbaar' },
                { v: 'remove' as SubjectMode, l: 'Achtergrond verwijderen — binnenkort', d: 'Lokale browser-side verwijdering (coming soon)' },
              ]).map(o => (
                <button key={o.v} type="button" disabled={o.v === 'remove'}
                  onClick={() => o.v !== 'remove' && set('subjectMode', o.v)}
                  className={`w-full text-left p-3 rounded-lg border transition-all ${o.v === 'remove' ? 'border-white/5 opacity-40 cursor-not-allowed' : data.subjectMode === o.v ? 'border-ember-500/30 bg-ember-500/8' : 'border-white/8 hover:border-white/15'}`}>
                  <div className="flex items-center gap-2">
                    {o.v === 'remove' && <Lock className="w-3 h-3 text-white/30" />}
                    <span className="text-xs font-body font-medium text-white/70">{o.l}</span>
                    {data.subjectMode === o.v && o.v !== 'remove' && <Check className="w-3.5 h-3.5 text-ember-400 ml-auto" />}
                  </div>
                  <p className="text-[10px] font-body text-white/30 mt-1">{o.d}</p>
                </button>
              ))}
            </div>
          </AdminField>
          <div className="space-y-3 pt-2 border-t border-white/6">
            <span className="text-[10px] font-body text-white/40 uppercase tracking-wide">Onderwerp laag</span>
            <Slider label="Schaduw" value={data.subjectShadow} min={0} max={80} step={1} unit="px" onChange={v => set('subjectShadow', v)} />
            <Slider label="Rim light intensiteit" value={data.rimLightIntensity} min={0} max={100} step={1} unit="%" onChange={v => set('rimLightIntensity', v)} />
            <AdminField label="Rim light kleur">
              <div className="flex items-center gap-2">
                <input type="color" value={data.rimLightColor} onChange={e => set('rimLightColor', e.target.value)}
                  className="w-10 h-10 rounded-lg border border-white/10 cursor-pointer bg-transparent" />
                <input type="text" value={data.rimLightColor} onChange={e => set('rimLightColor', e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg bg-white/[0.03] border border-white/8 text-xs font-body text-white/70 focus:outline-none focus:border-ember-500/30" />
              </div>
            </AdminField>
            <Slider label="Gloed grootte (achter onderwerp)" value={data.subjectGlowSize} min={10} max={100} step={1} unit="%" onChange={v => set('subjectGlowSize', v)} />
            <Slider label="Gloed opacity" value={data.subjectGlowOpacity} min={0} max={100} step={1} unit="%" onChange={v => set('subjectGlowOpacity', v)} />
          </div>
        </>
      ),
    },
    {
      id: 'guides',
      icon: Sliders,
      label: 'Guides',
      content: (
        <AdminField label="Safe guides" hint="Toon hulplijnen in de preview alleen.">
          <button type="button" onClick={() => setShowSafeGuides(!showSafeGuides)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-body font-medium transition-all ${showSafeGuides ? 'bg-ember-500/12 border-ember-500/30 text-ember-300' : 'bg-white/[0.03] border-white/8 text-white/35 hover:text-white/60'}`}>
            {showSafeGuides ? 'Aan' : 'Uit'}
          </button>
        </AdminField>
      ),
    },
    {
      id: 'templates',
      icon: Sparkles,
      label: 'Templates',
      content: (
        <>
          <AdminField label="Template" hint="Kies een preset. Behoudt foto en tekst.">
            <div className="space-y-2">
              {TEMPLATE_CATEGORIES.map(cat => (
                <div key={cat.id} className="space-y-2">
                  <span className="text-[10px] font-body text-white/30 uppercase tracking-wide">{cat.label}</span>
                  {cat.active ? (
                    TEMPLATES.filter(t => t.category === cat.id).map(tpl => (
                      <button key={tpl.id} type="button" onClick={() => applyPreset(tpl.id)}
                        className={`w-full text-left p-3 rounded-lg border transition-all ${data.templateId === tpl.id ? 'border-ember-500/30 bg-ember-500/8' : 'border-white/8 hover:border-white/15'}`}>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-body font-medium text-white/70">{tpl.name}</span>
                          {data.templateId === tpl.id && !data.isModified && <Check className="w-3.5 h-3.5 text-ember-400 ml-auto" />}
                          {data.templateId === tpl.id && data.isModified && <span className="text-[9px] text-white/40 ml-auto">Aangepast</span>}
                        </div>
                        <p className="text-[10px] font-body text-white/30 mt-1">{tpl.description}</p>
                      </button>
                    ))
                  ) : (
                    <div className="p-3 rounded-lg border border-white/5 bg-white/[0.01] flex items-center gap-2">
                      <Lock className="w-3 h-3 text-white/20" />
                      <span className="text-[10px] font-body text-white/20">Coming soon</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </AdminField>
          {data.templateId && data.isModified && (
            <button type="button" onClick={restorePreset}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-ember-500/20 bg-ember-500/8 text-ember-300 hover:bg-ember-500/12 text-xs font-body font-medium transition-all">
              <RotateCcw className="w-3.5 h-3.5" /> Herstel preset defaults
            </button>
          )}
        </>
      ),
    },
  ];

  // ─── Preview section ───────────────────────────────────────────────────────

  const previewSection = (
    <div className={fullscreen ? 'lg:fixed lg:inset-0 lg:z-40 lg:flex lg:items-center lg:justify-center lg:bg-black/80 lg:p-8' : 'lg:sticky lg:top-8 lg:self-start'}>
      <div className={fullscreen ? 'w-full max-w-6xl' : 'w-full'}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Frame className="w-3.5 h-3.5 text-ember-400/60" />
            <span className="text-xs font-medium tracking-[0.18em] uppercase text-white/30 font-body">Live Preview</span>
            {currentTemplate && (
              <span className="text-[10px] font-body text-white/20 ml-2">{currentTemplate.name}{data.isModified ? ' · Aangepast' : ''}</span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => setShowSafeGuides(!showSafeGuides)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[10px] font-body font-medium transition-all ${showSafeGuides ? 'bg-ember-500/12 border-ember-500/30 text-ember-300' : 'border-white/10 text-white/35 hover:text-white/60 hover:border-white/20'}`}>
              <Sliders className="w-3 h-3" /> Safe guides
            </button>
            <button type="button" onClick={() => setFullscreen(!fullscreen)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[10px] font-body font-medium transition-all ${fullscreen ? 'bg-ember-500/12 border-ember-500/30 text-ember-300' : 'border-white/10 text-white/35 hover:text-white/60 hover:border-white/20'}`}>
              <Maximize2 className="w-3 h-3" /> {fullscreen ? 'Sluiten' : 'Vergroot'}
            </button>
          </div>
        </div>
        <div className={`flex items-center justify-center ${fullscreen ? 'overflow-auto' : ''}`}>
          <div className="origin-center transition-transform duration-300"
            style={{ width: '100%', transform: previewZoom === 'fit' ? 'none' : `scale(${zoomScale})`, transformOrigin: 'top center' }}>
            <CoverPreview data={data} showSafeGuides={showSafeGuides}
              onPhotoDrag={(posX, posY) => { set('photoPosX', posX); set('photoPosY', posY); }} />
          </div>
        </div>
        <div className="flex items-center justify-center gap-1.5 mt-3">
          {(['50', '75', '100', 'fit'] as PreviewZoom[]).map(z => (
            <button key={z} type="button" onClick={() => setPreviewZoom(z)}
              className={`px-3 py-1.5 rounded-lg border text-[10px] font-body font-medium transition-all ${previewZoom === z ? 'bg-ember-500/12 border-ember-500/30 text-ember-300' : 'border-white/8 text-white/35 hover:text-white/60 hover:border-white/15'}`}>
              {z === 'fit' ? 'Fit' : `${z}%`}
            </button>
          ))}
        </div>
        <p className="text-white/20 text-[10px] font-body mt-2 text-center">16:9 · live preview · fase 4</p>
      </div>
    </div>
  );

  return (
    <AdminShell>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-6xl">
        <AdminPageHeader
          title="Cover Studio"
          description="Ontwerp Hidden Battle covers met lagen, templates en achtergrond-editor. Fase 4 — lokaal alleen."
          action={
            <button onClick={resetAll} className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/10 text-white/40 hover:text-white/70 hover:border-white/20 text-xs font-body font-medium transition-all">
              <X className="w-3.5 h-3.5" /> Alles wissen
            </button>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Mobile: preview first */}
          <div className="lg:hidden order-1">{previewSection}</div>

          {/* Editor panel — internal scroll on desktop */}
          <div className="order-2 lg:order-1">
            <div
              className="rounded-2xl border border-white/8 bg-white/[0.015] overflow-y-auto"
              style={{ maxHeight: 'calc(100dvh - 220px)', minHeight: '320px' }}
            >
              {sections.map(s => (
                <AccordionSection key={s.id} id={s.id} icon={s.icon} label={s.label}
                  isOpen={activeSection === s.id} onToggle={toggleSection}>
                  {s.content}
                </AccordionSection>
              ))}
            </div>

            {/* Action buttons — always visible below the accordion */}
            <div className="flex gap-2 mt-4">
              <button onClick={resetDesign}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-white/10 text-white/40 hover:text-white/70 hover:border-white/20 text-xs font-body font-medium transition-all">
                <RotateCcw className="w-3.5 h-3.5" /> Reset ontwerp
              </button>
              {data.templateId && (
                <button onClick={restorePreset}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-ember-500/20 bg-ember-500/8 text-ember-300 hover:bg-ember-500/12 text-xs font-body font-medium transition-all">
                  <RotateCcw className="w-3.5 h-3.5" /> Herstel preset
                </button>
              )}
            </div>
          </div>

          {/* Desktop: sticky preview */}
          <div className="hidden lg:block order-3">{previewSection}</div>
        </div>

        {/* Mobile fullscreen overlay */}
        {fullscreen && (
          <div className="fixed inset-0 z-30 bg-black/80 flex items-center justify-center p-4 lg:hidden" onClick={() => setFullscreen(false)}>
            <div className="w-full max-w-4xl" onClick={e => e.stopPropagation()}>
              <CoverPreview data={data} showSafeGuides={showSafeGuides}
                onPhotoDrag={(posX, posY) => { set('photoPosX', posX); set('photoPosY', posY); }} />
              <button onClick={() => setFullscreen(false)}
                className="mt-3 mx-auto flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/15 text-white/60 hover:text-white text-xs font-body font-medium transition-all">
                <X className="w-3.5 h-3.5" /> Sluiten
              </button>
            </div>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
