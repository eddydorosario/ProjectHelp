'use client';

import { useState, useRef, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import { AdminField, AdminInput, AdminTextarea } from '@/components/admin/AdminField';
import { Upload, X, Image as ImageIcon, Frame, AlignLeft, AlignCenter, AlignRight, Palette, Type, Focus, RotateCcw, Maximize2, FileSliders as SlidersIcon, ChevronDown, Layers as LayersIcon, Sun, Sparkles, Wand as Wand2, Check, Lock, Eye, EyeOff, User, Tag, Minus, Quote, Loader as Loader2, TriangleAlert as AlertTriangle, ShieldCheck, RefreshCw, Scissors } from 'lucide-react';
import { useBackgroundRemoval } from '@/hooks/useBackgroundRemoval';
import { useLanguage } from '@/hooks/useLanguage';
import {
  type CoverData, type LayoutPreset, type GradientDir, type AccentColor,
  type TitleSize, type BadgeStyle, type PreviewZoom, type SubjectMode,
  type LayerId, type TextTransform, type LogoAlign, type DecorativeStyle,
  EMPTY, DESIGN_DEFAULTS, ACCENTS, TITLE_SIZE_LABELS, LAYOUT_PRESETS,
  PLACEHOLDERS, CONTENT_KEYS, LAYER_ORDER, LAYER_META,
} from './types';
import { EDGE_PRESETS, type EdgePreset } from '@/lib/cover-studio/background-removal';
import { TEMPLATES, TEMPLATE_CATEGORIES, getTemplate, applyTemplate } from '@/lib/cover-studio/templates';
import CoverPreview from './CoverPreview';

// ─── UI helpers ──────────────────────────────────────────────────────────────

function OptionButton<T extends string>({
  value, current, onClick, children, title, disabled,
}: {
  value: T; current: T; onClick: (v: T) => void; children: React.ReactNode; title?: string; disabled?: boolean;
}) {
  const active = value === current;
  return (
    <button type="button" title={title} disabled={disabled} onClick={() => !disabled && onClick(value)}
      className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-body font-medium transition-all duration-200 ${
        disabled ? 'border-white/5 opacity-40 cursor-not-allowed'
        : active ? 'bg-ember-500/12 border-ember-500/30 text-ember-300'
        : 'bg-white/[0.03] border-white/8 text-white/35 hover:text-white/60 hover:border-white/15'
      }`}>
      {children}
    </button>
  );
}

function Slider({ label, value, min, max, step = 1, unit = '', onChange, disabled }: {
  label: string; value: number; min: number; max: number; step?: number; unit?: string;
  onChange: (v: number) => void; disabled?: boolean;
}) {
  return (
    <div className={`space-y-1.5 ${disabled ? 'opacity-40' : ''}`}>
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-body text-white/40 uppercase tracking-wide">{label}</span>
        <span className="text-[10px] font-body text-white/30 tabular-nums">{value}{unit}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} disabled={disabled}
        onChange={e => onChange(parseFloat(e.target.value))}
        className="w-full accent-ember-500 h-1.5 cursor-pointer" />
    </div>
  );
}

function ColorField({ label, value, onChange, disabled }: {
  label: string; value: string; onChange: (v: string) => void; disabled?: boolean;
}) {
  return (
    <div className={`space-y-1.5 ${disabled ? 'opacity-40' : ''}`}>
      <span className="text-[10px] font-body text-white/40 uppercase tracking-wide">{label}</span>
      <div className="flex items-center gap-2">
        <input type="color" value={value} onChange={e => onChange(e.target.value)} disabled={disabled}
          className="w-10 h-10 rounded-lg border border-white/10 cursor-pointer bg-transparent" />
        <input type="text" value={value} onChange={e => onChange(e.target.value)} disabled={disabled}
          className="flex-1 px-3 py-2 rounded-lg bg-white/[0.03] border border-white/8 text-xs font-body text-white/70 focus:outline-none focus:border-ember-500/30" />
      </div>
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

type SectionId = 'content' | 'layers' | 'photo' | 'style' | 'typography' | 'background' | 'subject' | 'guides' | 'templates';

function AccordionSection({
  id, icon: Icon, label, isOpen, onToggle, children, badge,
}: {
  id: SectionId; icon: React.ElementType; label: string; isOpen: boolean; onToggle: (id: SectionId) => void; children: React.ReactNode; badge?: string;
}) {
  return (
    <div className="border-b border-white/6 last:border-b-0">
      <button type="button" onClick={() => onToggle(id)}
        className={`w-full flex items-center justify-between px-4 py-3.5 text-left transition-colors ${isOpen ? 'bg-white/[0.03]' : 'hover:bg-white/[0.02]'}`}>
        <div className="flex items-center gap-2.5">
          <Icon className={`w-4 h-4 ${isOpen ? 'text-ember-400' : 'text-white/30'}`} />
          <span className={`text-sm font-body font-medium ${isOpen ? 'text-white/80' : 'text-white/50'}`}>{label}</span>
          {badge && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-ember-500/15 text-ember-300 font-body">{badge}</span>}
        </div>
        <ChevronDown className={`w-4 h-4 text-white/30 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }} className="overflow-hidden">
            <div className="px-4 py-4 space-y-4">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Layer icon mapping ──────────────────────────────────────────────────────

const LAYER_ICONS: Record<LayerId, React.ElementType> = {
  background: LayersIcon,
  glow: Sun,
  subject: Focus,
  headline: Type,
  subheadline: Type,
  quote: Quote,
  name: User,
  category: Tag,
  decorative: Minus,
  logo: ImageIcon,
};

// ─── Main page ────────────────────────────────────────────────────────────────

export default function CoverStudioPage() {
  const [data, setData] = useState<CoverData>(EMPTY);
  const [dragOver, setDragOver] = useState(false);
  const [showSafeGuides, setShowSafeGuides] = useState(false);
  const [previewZoom, setPreviewZoom] = useState<PreviewZoom>('fit');
  const [fullscreen, setFullscreen] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>('content');
  const [activeLayer, setActiveLayer] = useState<LayerId | null>(null);
  const [previewMode, setPreviewMode] = useState<'removed' | 'original'>('removed');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const transparentInputRef = useRef<HTMLInputElement>(null);
  // Keep the original uploaded File so we can pass it directly to the worker
  // instead of re-fetching a blob URL string.
  const originalImageFile = useRef<File | Blob | null>(null);
  const { state: bgRemovalState, removedUrl, startRemoval, cancelRemoval, reprocess, reset: resetBgRemoval } = useBackgroundRemoval();
  const { t } = useLanguage();
  const isProcessing = bgRemovalState.stage !== 'idle' && bgRemovalState.stage !== 'complete' && bgRemovalState.stage !== 'error';

  const set = <K extends keyof CoverData>(key: K, value: CoverData[K]) => {
    setData(prev => {
      const isContent = CONTENT_KEYS.has(key as string);
      // Track manual subject adjustments
      const isSubjectAdjust = ['photoZoom', 'photoPosX', 'photoPosY', 'photoRotate'].includes(key as string);
      return {
        ...prev,
        [key]: value,
        isModified: isContent ? prev.isModified : true,
        hasUserAdjustedSubject: isSubjectAdjust ? true : prev.hasUserAdjustedSubject,
      };
    });
  };

  const setLayer = (layerId: LayerId, patch: Partial<{ visible: boolean; locked: boolean }>) => {
    setData(prev => ({
      ...prev,
      layers: { ...prev.layers, [layerId]: { ...prev.layers[layerId], ...patch } },
      isModified: true,
    }));
  };

  const handleFile = useCallback((file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    originalImageFile.current = file;
    setData(prev => {
      if (prev.photo) URL.revokeObjectURL(prev.photo);
      return { ...prev, photo: url, subjectMode: 'original', isModified: true };
    });
    resetBgRemoval();
  }, [resetBgRemoval]);

  const handleTransparentFile = useCallback((file: File | undefined) => {
    if (!file) return;
    if (file.type !== 'image/png' && file.type !== 'image/webp') return;
    const url = URL.createObjectURL(file);
    setData(prev => {
      if (prev.transparentUploadUrl) URL.revokeObjectURL(prev.transparentUploadUrl);
      return { ...prev, transparentUploadUrl: url, subjectMode: 'transparent', isModified: true };
    });
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files?.[0]);
  }, [handleFile]);

  const removePhoto = () => {
    if (isProcessing) return;
    if (data.photo) URL.revokeObjectURL(data.photo);
    if (data.transparentUploadUrl) URL.revokeObjectURL(data.transparentUploadUrl);
    if (data.backgroundRemovedUrl) URL.revokeObjectURL(data.backgroundRemovedUrl);
    originalImageFile.current = null;
    resetBgRemoval();
    setData(prev => ({ ...prev, photo: '', transparentUploadUrl: '', backgroundRemovedUrl: '', subjectMode: 'original', isModified: true }));
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (transparentInputRef.current) transparentInputRef.current.value = '';
  };

  // When background removal completes, store the result separately, switch mode,
  // and auto-compose the subject position if the user hasn't manually adjusted it yet.
  const prevRemovedUrl = useRef<string | null>(null);
  if (removedUrl && removedUrl !== prevRemovedUrl.current) {
    prevRemovedUrl.current = removedUrl;
    setData(prev => {
      if (prev.backgroundRemovedUrl) URL.revokeObjectURL(prev.backgroundRemovedUrl);
      const shouldAutoCompose = !prev.hasUserAdjustedSubject;
      const composed = shouldAutoCompose ? autoComposeSubject(prev) : {};
      return {
        ...prev,
        backgroundRemovedUrl: removedUrl,
        subjectMode: 'removed',
        isModified: true,
        ...composed,
      };
    });
  }
  if (!removedUrl && prevRemovedUrl.current) {
    prevRemovedUrl.current = null;
  }

  const resetAll = () => {
    if (data.photo) URL.revokeObjectURL(data.photo);
    if (data.transparentUploadUrl) URL.revokeObjectURL(data.transparentUploadUrl);
    if (data.backgroundRemovedUrl) URL.revokeObjectURL(data.backgroundRemovedUrl);
    originalImageFile.current = null;
    resetBgRemoval();
    prevRemovedUrl.current = null;
    setData(EMPTY);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (transparentInputRef.current) transparentInputRef.current.value = '';
  };

  const resetDesign = () => {
    setData(prev => ({ ...prev, ...DESIGN_DEFAULTS, layers: { ...prev.layers }, isModified: false }));
  };

  const resetPhoto = () => {
    setData(prev => ({ ...prev, photoZoom: 100, photoPosX: 0, photoPosY: 0, photoRotate: 0, hasUserAdjustedSubject: false, isModified: true }));
  };

  // ── Auto-compose: position subject right, fit 105-125%, keep left free for text ──
  function autoComposeSubject(d: CoverData): Partial<CoverData> {
    // For Hidden Battle / portrait layouts: subject on right, text on left
    // Scale to ~115% (not 185%), shift right so left side stays free for text
    const isHiddenBattle = d.templateId?.includes('hidden') || d.templateId?.includes('verborgen');
    if (isHiddenBattle) {
      return {
        photoZoom: 115,
        photoPosX: 80,   // shift right — left side stays free for text
        photoPosY: -10,  // slight upward shift to keep head in top safe margin
        glowPosX: 68,    // glow follows head/shoulders on the right
        glowPosY: 35,
        glowSize: 45,    // tighter glow behind head/shoulders
        subjectGlowOpacity: 35,
        subjectGlowSize: 35,
        gradientDir: 'bottom-up' as const,
        overlayIntensity: Math.max(d.overlayIntensity, 55),
      };
    }
    // Generic portrait default
    return {
      photoZoom: 110,
      photoPosX: 50,
      photoPosY: 0,
      glowPosX: 60,
      glowPosY: 40,
      glowSize: 50,
    };
  }

  // ── Align glow to current subject position ──
  function alignGlowToSubject() {
    setData(prev => ({
      ...prev,
      glowPosX: Math.min(85, Math.max(50, 50 + prev.photoPosX / 8)),
      glowPosY: Math.min(50, Math.max(20, 35 + prev.photoPosY / 12)),
      glowSize: 42,
      subjectGlowOpacity: 35,
      subjectGlowSize: 35,
      isModified: true,
    }));
  }

  // ── Apply edge preset ──
  function applyEdgePreset(preset: EdgePreset) {
    const config = EDGE_PRESETS[preset];
    setData(prev => ({
      ...prev,
      edgeExpand: config.edgeExpand,
      edgeSoftness: config.edgeSoftness,
      edgeFeather: config.edgeFeather,
      edgeCleanup: config.edgeCleanup,
      edgePreset: preset,
      isModified: true,
    }));
  }

  const applyPreset = (templateId: string) => {
    const template = getTemplate(templateId);
    if (!template) return;
    const designDefaults = applyTemplate(template);
    setData(prev => ({ ...prev, ...designDefaults, templateId, isModified: false }));
  };

  const restorePreset = () => {
    if (!data.templateId) return;
    applyPreset(data.templateId);
  };

  const toggleSection = (id: SectionId) => setActiveSection(id);

  const zoomScale = previewZoom === 'fit' ? 1 : parseInt(previewZoom) / 100;
  const currentTemplate = data.templateId ? getTemplate(data.templateId) : undefined;

  // ─── Active layer controls ──────────────────────────────────────────────────

  const activeLayerLocked = activeLayer ? data.layers[activeLayer].locked : false;

  const renderActiveLayerControls = (): React.ReactNode => {
    if (!activeLayer) return null;
    const locked = activeLayerLocked;

    switch (activeLayer) {
      case 'background':
        return (
          <>
            <ColorField label="Achtergrondkleur" value={data.bgColor} onChange={v => set('bgColor', v)} disabled={locked} />
            <Slider label="Vignette intensiteit" value={data.vignetteIntensity} min={0} max={100} step={1} unit="%" onChange={v => set('vignetteIntensity', v)} disabled={locked} />
            <AdminField label="Gradient richting">
              <div className="flex gap-2 flex-wrap">
                {([{ v: 'bottom-up' as GradientDir, l: 'Vanaf onder' }, { v: 'top-down' as GradientDir, l: 'Vanaf boven' }, { v: 'radial' as GradientDir, l: 'Radiaal' }, { v: 'none' as GradientDir, l: 'Vlak' }]).map(o => (
                  <OptionButton key={o.v} value={o.v} current={data.gradientDir} onClick={v => set('gradientDir', v)} disabled={locked}>{o.l}</OptionButton>
                ))}
              </div>
            </AdminField>
            <Slider label="Overlay intensiteit" value={data.overlayIntensity} min={0} max={100} step={1} unit="%" onChange={v => set('overlayIntensity', v)} disabled={locked} />
            <Slider label="Grain intensiteit" value={data.grainIntensity} min={0} max={50} step={1} unit="%" onChange={v => set('grainIntensity', v)} disabled={locked} />
            <AdminField label="Rook / textuur">
              <button type="button" disabled={locked} onClick={() => set('smokeToggle', !data.smokeToggle)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-body font-medium transition-all ${disabled(locked, data.smokeToggle)}`}>
                {data.smokeToggle ? 'Aan' : 'Uit'}
              </button>
            </AdminField>
          </>
        );
      case 'glow':
        return (
          <>
            <ColorField label="Gloed kleur" value={data.glowColor} onChange={v => set('glowColor', v)} disabled={locked} />
            <Slider label="Gloed X-positie" value={data.glowPosX} min={0} max={100} step={1} unit="%" onChange={v => set('glowPosX', v)} disabled={locked} />
            <Slider label="Gloed Y-positie" value={data.glowPosY} min={0} max={100} step={1} unit="%" onChange={v => set('glowPosY', v)} disabled={locked} />
            <Slider label="Gloed grootte" value={data.glowSize} min={10} max={100} step={1} unit="%" onChange={v => set('glowSize', v)} disabled={locked} />
            <Slider label="Gloed intensiteit" value={data.glowIntensity} min={0} max={100} step={1} unit="%" onChange={v => set('glowIntensity', v)} disabled={locked} />
            <Slider label="Subject glow opacity" value={data.subjectGlowOpacity} min={0} max={100} step={1} unit="%" onChange={v => set('subjectGlowOpacity', v)} disabled={locked} />
            <Slider label="Subject glow grootte" value={data.subjectGlowSize} min={10} max={100} step={1} unit="%" onChange={v => set('subjectGlowSize', v)} disabled={locked} />
          </>
        );
      case 'subject':
        return (
          <>
            <AdminField label={t('coverStudio.subjectLabel')}>
              <div className="space-y-2">
                {([
                  { v: 'original' as SubjectMode, l: t('coverStudio.subjectModeOriginal'), d: t('coverStudio.subjectModeOriginalDesc') },
                  { v: 'transparent' as SubjectMode, l: t('coverStudio.subjectModeTransparent'), d: t('coverStudio.subjectModeTransparentDesc') },
                  { v: 'removed' as SubjectMode, l: t('coverStudio.subjectModeRemoved'), d: t('coverStudio.subjectModeRemovedDesc') },
                ]).map(o => {
                  const isAvailable = o.v === 'original' ? !!data.photo
                    : o.v === 'transparent' ? !!data.transparentUploadUrl
                    : !!data.backgroundRemovedUrl;
                  return (
                    <button key={o.v} type="button" disabled={locked || !isAvailable}
                      onClick={() => set('subjectMode', o.v)}
                      className={`w-full text-left p-3 rounded-lg border transition-all ${!isAvailable ? 'border-white/5 opacity-40 cursor-not-allowed' : data.subjectMode === o.v ? 'border-ember-500/30 bg-ember-500/8' : 'border-white/8 hover:border-white/15'}`}>
                      <div className="flex items-center gap-2">
                        {!isAvailable && <Lock className="w-3 h-3 text-white/30" />}
                        <span className="text-xs font-body font-medium text-white/70">{o.l}</span>
                        {data.subjectMode === o.v && isAvailable && <Check className="w-3.5 h-3.5 text-ember-400 ml-auto" />}
                      </div>
                      <p className="text-[10px] font-body text-white/30 mt-1">{o.d}</p>
                    </button>
                  );
                })}
              </div>
            </AdminField>

            {/* Transparent PNG upload — shown when transparent mode is selected but no transparent PNG exists */}
            {data.subjectMode === 'transparent' && !data.transparentUploadUrl && (
              <div className="space-y-3 p-3 rounded-lg border border-white/8 bg-white/[0.02]">
                <div className="flex items-start gap-2">
                  <Upload className="w-3.5 h-3.5 text-ember-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-body font-medium text-white/70">{t('coverStudio.uploadTransparent')}</p>
                    <p className="text-[10px] font-body text-white/30 mt-1 leading-relaxed">{t('coverStudio.transparentHint')}</p>
                  </div>
                </div>
                <button type="button" onClick={() => transparentInputRef.current?.click()}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-ember-500/20 bg-ember-500/8 text-ember-300 hover:bg-ember-500/12 text-xs font-body font-medium transition-all">
                  <Upload className="w-3.5 h-3.5" /> {t('coverStudio.uploadTransparent')}
                </button>
              </div>
            )}

            {/* Transparent PNG uploaded — show replace option */}
            {data.subjectMode === 'transparent' && data.transparentUploadUrl && (
              <div className="flex items-center gap-2 p-2 rounded-lg border border-emerald-500/15 bg-emerald-500/8">
                <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                <span className="text-[10px] font-body text-emerald-300/70 flex-1">{t('coverStudio.transparentReady')}</span>
                <button type="button" onClick={() => transparentInputRef.current?.click()}
                  className="flex items-center gap-1 px-2 py-1 rounded-lg border border-white/10 text-white/40 hover:text-white/70 text-[10px] font-body font-medium transition-all">
                  <Upload className="w-3 h-3" />
                </button>
              </div>
            )}

            {/* Background removal controls — shown when original photo exists */}
            {data.photo && (
              <div className="space-y-3 p-3 rounded-lg border border-white/8 bg-white/[0.02]">
                {/* Privacy notice */}
                <div className="flex items-start gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <p className="text-[10px] font-body text-white/40 leading-relaxed">{t('coverStudio.privacy')}</p>
                </div>

                {/* First-use notice */}
                {bgRemovalState.caps && !bgRemovalState.modelCached && bgRemovalState.stage === 'idle' && (
                  <div className="flex items-start gap-2 p-2 rounded-lg bg-yellow-500/8 border border-yellow-500/15">
                    <AlertTriangle className="w-3.5 h-3.5 text-yellow-400 flex-shrink-0 mt-0.5" />
                    <p className="text-[10px] font-body text-yellow-300/70 leading-relaxed">{t('coverStudio.firstUseNotice')}</p>
                  </div>
                )}

                {/* Processing progress */}
                {isProcessing && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-3.5 h-3.5 text-ember-400 animate-spin" />
                      <span className="text-[10px] font-body text-white/60">
                        {bgRemovalState.stage === 'preparing' && t('coverStudio.stagePreparing')}
                        {bgRemovalState.stage === 'loading-model' && t('coverStudio.stageLoadingModel')}
                        {bgRemovalState.stage === 'processing' && t('coverStudio.stageProcessing')}
                        {bgRemovalState.stage === 'refining' && t('coverStudio.stageRefining')}
                        {bgRemovalState.stage === 'creating' && t('coverStudio.stageCreating')}
                      </span>
                      <span className="text-[10px] font-body text-white/30 ml-auto">{bgRemovalState.progress}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/8 overflow-hidden">
                      <div className="h-full bg-ember-500 rounded-full transition-all duration-300" style={{ width: `${bgRemovalState.progress}%` }} />
                    </div>
                    {bgRemovalState.canCancel && (
                      <button type="button" onClick={cancelRemoval}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 text-white/40 hover:text-white/70 text-[10px] font-body font-medium transition-all">
                        <X className="w-3 h-3" /> {t('coverStudio.cancel')}
                      </button>
                    )}
                  </div>
                )}

                {/* Error state */}
                {bgRemovalState.stage === 'error' && (
                  <div className="space-y-2">
                    <div className="flex items-start gap-2 p-2 rounded-lg bg-rose-500/8 border border-rose-500/15">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-400 flex-shrink-0 mt-0.5" />
                      <p className="text-[10px] font-body text-rose-300/70 leading-relaxed">
                        {bgRemovalState.error === 'unsupported' && t('coverStudio.errorUnsupported')}
                        {bgRemovalState.error === 'unsupported-device' && t('coverStudio.errorUnsupported')}
                        {bgRemovalState.error === 'model-load' && t('coverStudio.errorModelLoad')}
                        {bgRemovalState.error === 'model-download-failed' && t('coverStudio.errorModelDownloadFailed')}
                        {bgRemovalState.error === 'model-session-failed' && t('coverStudio.errorModelSessionFailed')}
                        {bgRemovalState.error === 'worker' && t('coverStudio.errorWorker')}
                        {bgRemovalState.error === 'worker-start-failed' && t('coverStudio.errorWorkerStartFailed')}
                        {bgRemovalState.error === 'timeout' && t('coverStudio.errorTimeout')}
                        {bgRemovalState.error === 'image' && t('coverStudio.errorImage')}
                        {bgRemovalState.error === 'no-source-file' && t('coverStudio.errorNoSource')}
                        {bgRemovalState.error === 'unsupported-format' && t('coverStudio.errorUnsupportedFormat')}
                        {bgRemovalState.error === 'decode-failed' && t('coverStudio.errorDecodeFailed')}
                        {bgRemovalState.error === 'invalid-dimensions' && t('coverStudio.errorInvalidDimensions')}
                        {bgRemovalState.error === 'canvas-unavailable' && t('coverStudio.errorCanvasUnavailable')}
                        {bgRemovalState.error === 'canvas-read-failed' && t('coverStudio.errorCanvasReadFailed')}
                        {bgRemovalState.error === 'inference-failed' && t('coverStudio.errorInferenceFailed')}
                        {bgRemovalState.error === 'output-invalid' && t('coverStudio.errorOutputInvalid')}
                        {bgRemovalState.error === 'png-creation-failed' && t('coverStudio.errorPngCreationFailed')}
                        {bgRemovalState.error === 'memory-error' && t('coverStudio.errorMemory')}
                        {bgRemovalState.error === 'generic' && t('coverStudio.errorGeneric')}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => startRemoval(originalImageFile.current ?? data.photo)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-ember-500/20 bg-ember-500/8 text-ember-300 hover:bg-ember-500/12 text-[10px] font-body font-medium transition-all">
                        <RefreshCw className="w-3 h-3" /> {t('coverStudio.tryAgain')}
                      </button>
                      <button type="button" onClick={() => set('subjectMode', 'original')}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 text-white/40 hover:text-white/70 text-[10px] font-body font-medium transition-all">
                        {t('coverStudio.useOriginal')}
                      </button>
                      <button type="button" onClick={() => transparentInputRef.current?.click()}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 text-white/40 hover:text-white/70 text-[10px] font-body font-medium transition-all">
                        <Upload className="w-3 h-3" /> {t('coverStudio.uploadTransparent')}
                      </button>
                    </div>
                  </div>
                )}

                {/* Remove background button — idle state */}
                {bgRemovalState.stage === 'idle' && !data.backgroundRemovedUrl && (
                  <button type="button" disabled={locked || !data.photo}
                    onClick={() => startRemoval(originalImageFile.current ?? data.photo)}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-ember-500/20 bg-ember-500/8 text-ember-300 hover:bg-ember-500/12 text-xs font-body font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed">
                    <Scissors className="w-3.5 h-3.5" /> {t('coverStudio.removeBg')}
                  </button>
                )}

                {/* Background removed — success + reprocess */}
                {bgRemovalState.stage === 'complete' && data.backgroundRemovedUrl && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-emerald-500/8 border border-emerald-500/15">
                      <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                      <span className="text-[10px] font-body text-emerald-300/70">{t('coverStudio.bgRemoved')}</span>
                    </div>
                    <button type="button" disabled={locked}
                      onClick={() => reprocess(originalImageFile.current ?? data.photo)}
                      className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-white/10 text-white/40 hover:text-white/70 hover:border-white/20 text-xs font-body font-medium transition-all disabled:opacity-40">
                      <RefreshCw className="w-3.5 h-3.5" /> {t('coverStudio.reprocess')}
                    </button>
                  </div>
                )}

                {/* Model cached indicator */}
                {bgRemovalState.modelCached && bgRemovalState.stage === 'idle' && (
                  <div className="flex items-center gap-1.5">
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span className="text-[9px] font-body text-white/30">{t('coverStudio.modelCached')}</span>
                  </div>
                )}
              </div>
            )}

            {/* No photo at all — upload prompt */}
            {!data.photo && (
              <div className="space-y-3 p-3 rounded-lg border border-white/8 bg-white/[0.02]">
                <div className="flex items-start gap-2">
                  <ImageIcon className="w-3.5 h-3.5 text-white/40 flex-shrink-0 mt-0.5" />
                  <p className="text-[10px] font-body text-white/40 leading-relaxed">{t('coverStudio.noPhotoHint')}</p>
                </div>
                <button type="button" onClick={() => fileInputRef.current?.click()}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-ember-500/20 bg-ember-500/8 text-ember-300 hover:bg-ember-500/12 text-xs font-body font-medium transition-all">
                  <Upload className="w-3.5 h-3.5" /> {t('coverStudio.uploadPhoto')}
                </button>
              </div>
            )}

            {/* Hidden transparent PNG upload */}
            <input ref={transparentInputRef} type="file" accept="image/png,image/webp" className="hidden" onChange={e => handleTransparentFile(e.target.files?.[0])} />

            {/* Edge refinement controls (only when removed or transparent) */}
            {(data.subjectMode === 'removed' || data.subjectMode === 'transparent') && (
              <div className="space-y-3 pt-2 border-t border-white/6">
                <span className="text-[10px] font-body text-white/40 uppercase tracking-wide">{t('coverStudio.edgePresets')}</span>
                <div className="flex gap-2 flex-wrap">
                  {(['clean', 'hair-soft', 'dark-clothing'] as EdgePreset[]).map(preset => (
                    <button key={preset} type="button" disabled={locked}
                      onClick={() => applyEdgePreset(preset)}
                      className={`px-3 py-2 rounded-lg border text-xs font-body font-medium transition-all ${
                        data.edgePreset === preset
                          ? 'bg-ember-500/12 border-ember-500/30 text-ember-300'
                          : 'bg-white/[0.03] border-white/8 text-white/35 hover:text-white/60 hover:border-white/15'
                      }`}>
                      {t(`coverStudio.preset_${preset.replace('-', '_')}`)}
                    </button>
                  ))}
                </div>

                {/* Before/After preview toggle */}
                {data.subjectMode === 'removed' && data.photo && (
                  <div className="flex gap-2">
                    <button type="button"
                      onClick={() => setPreviewMode('original')}
                      className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-body font-medium transition-all ${
                        previewMode === 'original' ? 'bg-white/10 text-white' : 'bg-white/[0.03] text-white/40 hover:text-white/60'
                      }`}>
                      {t('coverStudio.previewOriginal')}
                    </button>
                    <button type="button"
                      onClick={() => setPreviewMode('removed')}
                      className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-body font-medium transition-all ${
                        previewMode === 'removed' ? 'bg-white/10 text-white' : 'bg-white/[0.03] text-white/40 hover:text-white/60'
                      }`}>
                      {t('coverStudio.previewRemoved')}
                    </button>
                  </div>
                )}

                {/* Advanced edge controls */}
                <details className="group">
                  <summary className="cursor-pointer text-[10px] font-body text-white/40 uppercase tracking-wide hover:text-white/60 transition-colors flex items-center gap-1">
                    <ChevronDown className="w-3 h-3 group-open:rotate-180 transition-transform" />
                    {t('coverStudio.advancedEdges')}
                  </summary>
                  <div className="space-y-3 pt-2">
                    <Slider label={t('coverStudio.edgeSoftness')} value={data.edgeSoftness} min={0} max={10} step={1} onChange={v => { set('edgeSoftness', v); set('edgePreset', 'custom'); }} disabled={locked} />
                    <Slider label={t('coverStudio.edgeFeather')} value={data.edgeFeather} min={0} max={10} step={1} onChange={v => { set('edgeFeather', v); set('edgePreset', 'custom'); }} disabled={locked} />
                    <Slider label={t('coverStudio.edgeExpand')} value={data.edgeExpand} min={-5} max={5} step={1} onChange={v => { set('edgeExpand', v); set('edgePreset', 'custom'); }} disabled={locked} />
                    <Slider label={t('coverStudio.edgeCleanup')} value={data.edgeCleanup} min={0} max={5} step={1} onChange={v => { set('edgeCleanup', v); set('edgePreset', 'custom'); }} disabled={locked} />
                  </div>
                </details>
              </div>
            )}

            <Slider label="Scale (zoom)" value={data.photoZoom} min={100} max={300} step={1} unit="%" onChange={v => set('photoZoom', v)} disabled={locked} />
            <Slider label="X positie" value={data.photoPosX} min={-500} max={500} step={1} unit="px" onChange={v => set('photoPosX', v)} disabled={locked} />
            <Slider label="Y positie" value={data.photoPosY} min={-500} max={500} step={1} unit="px" onChange={v => set('photoPosY', v)} disabled={locked} />
            <Slider label="Rotatie" value={data.photoRotate} min={-45} max={45} step={1} unit="°" onChange={v => set('photoRotate', v)} disabled={locked} />
            <Slider label="Opacity" value={data.subjectOpacity} min={0} max={100} step={1} unit="%" onChange={v => set('subjectOpacity', v)} disabled={locked} />
            <Slider label="Schaduw" value={data.subjectShadow} min={0} max={80} step={1} unit="px" onChange={v => set('subjectShadow', v)} disabled={locked} />
            <Slider label="Rim light intensiteit" value={data.rimLightIntensity} min={0} max={100} step={1} unit="%" onChange={v => set('rimLightIntensity', v)} disabled={locked} />
            <ColorField label="Rim light kleur" value={data.rimLightColor} onChange={v => set('rimLightColor', v)} disabled={locked} />
            {/* Align glow to person */}
            <button type="button" disabled={locked} onClick={alignGlowToSubject}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/10 text-white/40 hover:text-white/70 hover:border-white/20 text-xs font-body font-medium transition-all">
              <Sparkles className="w-3.5 h-3.5" /> {t('coverStudio.alignGlow')}
            </button>
            <button type="button" disabled={locked} onClick={resetPhoto} className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/10 text-white/40 hover:text-white/70 hover:border-white/20 text-xs font-body font-medium transition-all">
              <RotateCcw className="w-3.5 h-3.5" /> Foto resetten
            </button>
          </>
        );
      case 'headline':
        return (
          <>
            <Slider label="Font size" value={data.titleFontSize} min={12} max={64} step={1} unit="px" onChange={v => set('titleFontSize', v)} disabled={locked} />
            <Slider label="Font weight" value={data.titleWeight} min={400} max={900} step={100} onChange={v => set('titleWeight', v)} disabled={locked} />
            <ColorField label="Kleur" value={data.headlineColor} onChange={v => set('headlineColor', v)} disabled={locked} />
            <AdminField label="Text transform">
              <div className="flex gap-2 flex-wrap">
                {(['none', 'uppercase', 'lowercase', 'capitalize'] as TextTransform[]).map(t => (
                  <OptionButton key={t} value={t} current={data.headlineTransform} onClick={v => set('headlineTransform', v)} disabled={locked}>
                    {t === 'none' ? 'Normaal' : t === 'uppercase' ? 'HOOFD' : t === 'lowercase' ? 'klein' : 'Titel'}
                  </OptionButton>
                ))}
              </div>
            </AdminField>
            <Slider label="Line height" value={data.titleLineHeight} min={0.8} max={2} step={0.05} onChange={v => set('titleLineHeight', v)} disabled={locked} />
            <Slider label="Letter spacing" value={data.titleLetterSpacing} min={-0.1} max={0.3} step={0.01} unit="em" onChange={v => set('titleLetterSpacing', v)} disabled={locked} />
            <Slider label="Text shadow" value={data.headlineTextShadow} min={0} max={60} step={1} unit="px" onChange={v => set('headlineTextShadow', v)} disabled={locked} />
            <AdminField label="Uitlijning">
              <div className="flex gap-2">
                <OptionButton value="left" current={data.textAlign} onClick={v => set('textAlign', v)} disabled={locked}><AlignLeft className="w-3.5 h-3.5" /></OptionButton>
                <OptionButton value="center" current={data.textAlign} onClick={v => set('textAlign', v)} disabled={locked}><AlignCenter className="w-3.5 h-3.5" /></OptionButton>
                <OptionButton value="right" current={data.textAlign} onClick={v => set('textAlign', v)} disabled={locked}><AlignRight className="w-3.5 h-3.5" /></OptionButton>
              </div>
            </AdminField>
            <AdminField label="Gradient text (binnenkort)">
              <button type="button" disabled className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/5 text-white/20 text-xs font-body font-medium cursor-not-allowed">
                <Lock className="w-3 h-3" /> Binnenkort
              </button>
            </AdminField>
            <AdminField label="Outline (binnenkort)">
              <button type="button" disabled className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/5 text-white/20 text-xs font-body font-medium cursor-not-allowed">
                <Lock className="w-3 h-3" /> Binnenkort
              </button>
            </AdminField>
          </>
        );
      case 'subheadline':
        return (
          <>
            <Slider label="Font size" value={data.subtitleFontSize} min={8} max={32} step={1} unit="px" onChange={v => set('subtitleFontSize', v)} disabled={locked} />
            <Slider label="Opacity" value={data.subtitleOpacity} min={10} max={100} step={5} unit="%" onChange={v => set('subtitleOpacity', v)} disabled={locked} />
            <AdminField label="Text transform">
              <div className="flex gap-2 flex-wrap">
                {(['none', 'uppercase', 'lowercase', 'capitalize'] as TextTransform[]).map(t => (
                  <OptionButton key={t} value={t} current={data.subheadlineTransform} onClick={v => set('subheadlineTransform', v)} disabled={locked}>
                    {t === 'none' ? 'Normaal' : t === 'uppercase' ? 'HOOFD' : t === 'lowercase' ? 'klein' : 'Titel'}
                  </OptionButton>
                ))}
              </div>
            </AdminField>
          </>
        );
      case 'quote':
        return (
          <>
            <button type="button" disabled={locked} onClick={() => set('quoteItalic', !data.quoteItalic)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-body font-medium transition-all ${disabled(locked, data.quoteItalic)}`}>
              <span className="italic">Italic</span> {data.quoteItalic ? 'Aan' : 'Uit'}
            </button>
            <Slider label="Font size" value={data.quoteFontSize} min={8} max={28} step={1} unit="px" onChange={v => set('quoteFontSize', v)} disabled={locked} />
            <Slider label="Accent dikte" value={data.quoteAccentThickness} min={1} max={12} step={1} unit="px" onChange={v => set('quoteAccentThickness', v)} disabled={locked} />
            <AdminField label="Text transform">
              <div className="flex gap-2 flex-wrap">
                {(['none', 'uppercase', 'lowercase', 'capitalize'] as TextTransform[]).map(t => (
                  <OptionButton key={t} value={t} current={data.quoteTransform} onClick={v => set('quoteTransform', v)} disabled={locked}>
                    {t === 'none' ? 'Normaal' : t === 'uppercase' ? 'HOOFD' : t === 'lowercase' ? 'klein' : 'Titel'}
                  </OptionButton>
                ))}
              </div>
            </AdminField>
          </>
        );
      case 'name':
        return (
          <>
            <Slider label="Font size" value={data.nameFontSize} min={8} max={24} step={1} unit="px" onChange={v => set('nameFontSize', v)} disabled={locked} />
            <AdminField label="Badge stijl">
              <div className="flex gap-2 flex-wrap">
                {([{ v: 'pill' as BadgeStyle, l: 'Pil' }, { v: 'underline' as BadgeStyle, l: 'Streep' }, { v: 'solid' as BadgeStyle, l: 'Solid' }, { v: 'none' as BadgeStyle, l: 'Geen' }]).map(o => (
                  <OptionButton key={o.v} value={o.v} current={data.badgeStyle} onClick={v => set('badgeStyle', v)} disabled={locked}>{o.l}</OptionButton>
                ))}
              </div>
            </AdminField>
            <Slider label="Badge padding" value={data.badgePadding} min={2} max={16} step={1} unit="px" onChange={v => set('badgePadding', v)} disabled={locked} />
            <Slider label="Badge radius" value={data.badgeRadius} min={0} max={999} step={1} unit="px" onChange={v => set('badgeRadius', v)} disabled={locked} />
          </>
        );
      case 'category':
        return (
          <AdminField label="Accentkleur">
            <div className="flex gap-2 flex-wrap">
              {(Object.keys(ACCENTS) as AccentColor[]).map(color => (
                <button key={color} type="button" disabled={locked} title={color} onClick={() => set('accent', color)}
                  className={`w-9 h-9 rounded-xl border-2 transition-all duration-200 flex items-center justify-center ${data.accent === color ? 'border-white/40 scale-110 shadow-lg' : 'border-white/10 hover:border-white/25'}`}
                  style={{ backgroundColor: ACCENTS[color].hex }}>
                  {data.accent === color && <X className="w-3.5 h-3.5 text-black/60" strokeWidth={3} />}
                </button>
              ))}
            </div>
          </AdminField>
        );
      case 'decorative':
        return (
          <>
            <AdminField label="Decoratie stijl">
              <div className="flex gap-2 flex-wrap">
                {([{ v: 'horizontal' as DecorativeStyle, l: 'Horizontaal' }, { v: 'vertical' as DecorativeStyle, l: 'Verticaal' }, { v: 'quote-marks' as DecorativeStyle, l: 'Quote marks' }, { v: 'divider' as DecorativeStyle, l: 'Divider' }]).map(o => (
                  <OptionButton key={o.v} value={o.v} current={data.decorativeStyle} onClick={v => set('decorativeStyle', v)} disabled={locked}>{o.l}</OptionButton>
                ))}
              </div>
            </AdminField>
            <ColorField label="Kleur" value={data.decorativeColor} onChange={v => set('decorativeColor', v)} disabled={locked} />
            <Slider label="Opacity" value={data.decorativeOpacity} min={0} max={100} step={1} unit="%" onChange={v => set('decorativeOpacity', v)} disabled={locked} />
            <Slider label="Dikte" value={data.decorativeThickness} min={1} max={12} step={1} unit="px" onChange={v => set('decorativeThickness', v)} disabled={locked} />
          </>
        );
      case 'logo':
        return (
          <>
            <Slider label="Grootte" value={data.logoSize} min={4} max={20} step={0.5} unit="cqw" onChange={v => set('logoSize', v)} disabled={locked} />
            <Slider label="Opacity" value={data.logoOpacity} min={0} max={100} step={5} unit="%" onChange={v => set('logoOpacity', v)} disabled={locked} />
            <AdminField label="Uitlijning">
              <div className="flex gap-2">
                <OptionButton value="left" current={data.logoAlign} onClick={v => set('logoAlign', v)} disabled={locked}><AlignLeft className="w-3.5 h-3.5" /></OptionButton>
                <OptionButton value="center" current={data.logoAlign} onClick={v => set('logoAlign', v)} disabled={locked}><AlignCenter className="w-3.5 h-3.5" /></OptionButton>
                <OptionButton value="right" current={data.logoAlign} onClick={v => set('logoAlign', v)} disabled={locked}><AlignRight className="w-3.5 h-3.5" /></OptionButton>
              </div>
            </AdminField>
            <AdminField label="Positie">
              <button type="button" disabled={locked} onClick={() => set('logoBottom', !data.logoBottom)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-body font-medium transition-all ${disabled(locked, data.logoBottom)}`}>
                {data.logoBottom ? 'Onder' : 'Boven'}
              </button>
            </AdminField>
          </>
        );
      default:
        return null;
    }
  };

  // helper for disabled toggle button classes
  function disabled(locked: boolean, active: boolean): string {
    if (locked) return 'border-white/5 opacity-40 cursor-not-allowed';
    return active ? 'bg-ember-500/12 border-ember-500/30 text-ember-300' : 'bg-white/[0.03] border-white/8 text-white/35 hover:text-white/60';
  }

  // ─── Editor sections ────────────────────────────────────────────────────────

  const sections: { id: SectionId; icon: React.ElementType; label: string; content: React.ReactNode; badge?: string }[] = [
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
      id: 'layers',
      icon: LayersIcon,
      label: 'Lagen',
      badge: '10',
      content: (
        <>
          <p className="text-white/30 text-[10px] font-body">Klik op een laag om de bijbehorende instellingen te tonen.</p>
          <div className="space-y-1">
            {LAYER_ORDER.map(layerId => {
              const meta = LAYER_META[layerId];
              const Icon = LAYER_ICONS[layerId];
              const state = data.layers[layerId];
              const isActive = activeLayer === layerId;
              return (
                <div key={layerId}
                  className={`flex items-center gap-2 p-2.5 rounded-lg border transition-all cursor-pointer ${
                    isActive ? 'border-ember-500/30 bg-ember-500/8' : 'border-white/8 hover:border-white/15 bg-white/[0.02]'
                  } ${!state.visible ? 'opacity-40' : ''}`}
                  onClick={() => setActiveLayer(isActive ? null : layerId)}>
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-ember-400' : 'text-white/30'}`} />
                  <span className={`text-xs font-body font-medium flex-1 ${isActive ? 'text-white/80' : 'text-white/50'}`}>{meta.label}</span>
                  <button type="button" title={state.visible ? 'Verberg' : 'Toon'}
                    onClick={e => { e.stopPropagation(); setLayer(layerId, { visible: !state.visible }); }}
                    className="w-6 h-6 flex items-center justify-center rounded text-white/30 hover:text-white/70 transition-colors">
                    {state.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button type="button" title={state.locked ? 'Ontgrendel' : 'Vergrendel'}
                    onClick={e => { e.stopPropagation(); setLayer(layerId, { locked: !state.locked }); }}
                    className={`w-6 h-6 flex items-center justify-center rounded transition-colors ${state.locked ? 'text-ember-400' : 'text-white/20 hover:text-white/50'}`}>
                    <Lock className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
          {activeLayer && (
            <div className="mt-4 pt-4 border-t border-white/6">
              <div className="flex items-center gap-2 mb-3">
                {(() => { const Icon = LAYER_ICONS[activeLayer]; return <Icon className="w-3.5 h-3.5 text-ember-400" />; })()}
                <span className="text-[10px] font-body text-white/40 uppercase tracking-wide">{LAYER_META[activeLayer].label} instellingen</span>
                {activeLayerLocked && <span className="text-[9px] text-ember-400/60">Vergrendeld</span>}
              </div>
              {renderActiveLayerControls()}
            </div>
          )}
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
        </>
      ),
    },
    {
      id: 'guides',
      icon: SlidersIcon,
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
              <SlidersIcon className="w-3 h-3" /> Safe guides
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
        <p className="text-white/20 text-[10px] font-body mt-2 text-center">16:9 · 10 lagen · live preview · fase 5</p>
      </div>
    </div>
  );

  return (
    <AdminShell>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-6xl">
        <AdminPageHeader
          title="Cover Studio"
          description="Ontwerp met onafhankelijke lagen, templates en een slimme tekst-engine. Fase 5 — lokaal alleen."
          action={
            <button onClick={resetAll} className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/10 text-white/40 hover:text-white/70 hover:border-white/20 text-xs font-body font-medium transition-all">
              <X className="w-3.5 h-3.5" /> Alles wissen
            </button>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          <div className="lg:hidden order-1">{previewSection}</div>

          <div className="order-2 lg:order-1">
            <div className="rounded-2xl border border-white/8 bg-white/[0.015] overflow-y-auto"
              style={{ maxHeight: 'calc(100dvh - 220px)', minHeight: '320px' }}>
              {sections.map(s => (
                <AccordionSection key={s.id} id={s.id} icon={s.icon} label={s.label} badge={s.badge}
                  isOpen={activeSection === s.id} onToggle={toggleSection}>
                  {s.content}
                </AccordionSection>
              ))}
            </div>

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

          <div className="hidden lg:block order-3">{previewSection}</div>
        </div>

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
