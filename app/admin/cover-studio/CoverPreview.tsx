'use client';

import { useRef, useCallback, useState, memo, useMemo } from 'react';
import { Image as ImageIcon, Frame } from 'lucide-react';
import {
  type CoverData, type LayerId, ACCENTS, PLACEHOLDERS, clamp, toCqw, hexToRgba, applyTransform,
} from './types';

interface PreviewProps {
  data: CoverData;
  showSafeGuides: boolean;
  onPhotoDrag: (posX: number, posY: number) => void;
}

// ─── Layer components (memoized for performance) ──────────────────────────────

const BackgroundLayer = memo(function BackgroundLayer({ data }: { data: CoverData }) {
  return (
    <div className="absolute inset-0 pointer-events-none" style={{ background: data.bgColor }} />
  );
});

const GlowLayer = memo(function GlowLayer({ data }: { data: CoverData }) {
  const glowStyle = useMemo(() => ({
    background: `radial-gradient(ellipse ${data.glowSize}% ${data.glowSize}% at ${data.glowPosX}% ${data.glowPosY}%, ${hexToRgba(data.glowColor, data.glowIntensity / 100)} 0%, transparent 70%)`,
  }), [data.glowSize, data.glowPosX, data.glowPosY, data.glowColor, data.glowIntensity]);

  const subjectGlowStyle = useMemo(() => ({
    background: `radial-gradient(ellipse ${data.subjectGlowSize}% ${data.subjectGlowSize}% at ${50 + data.photoPosX / 5}% ${50 + data.photoPosY / 5}%, ${hexToRgba(data.glowColor, data.subjectGlowOpacity / 100)} 0%, transparent 60%)`,
  }), [data.subjectGlowSize, data.photoPosX, data.photoPosY, data.glowColor, data.subjectGlowOpacity]);

  return (
    <>
      <div className="absolute inset-0 pointer-events-none" style={glowStyle} />
      {data.subjectGlowOpacity > 0 && (
        <div className="absolute inset-0 pointer-events-none" style={subjectGlowStyle} />
      )}
    </>
  );
});

const OverlayLayer = memo(function OverlayLayer({ data }: { data: CoverData }) {
  const overlayStyle = useMemo(() => {
    const alpha = data.overlayIntensity / 100;
    switch (data.gradientDir) {
      case 'bottom-up':  return { background: `linear-gradient(to top, rgba(0,0,0,${alpha}) 0%, rgba(0,0,0,${alpha * 0.4}) 50%, rgba(0,0,0,${alpha * 0.15}) 100%)` };
      case 'top-down':   return { background: `linear-gradient(to bottom, rgba(0,0,0,${alpha}) 0%, rgba(0,0,0,${alpha * 0.4}) 50%, rgba(0,0,0,${alpha * 0.15}) 100%)` };
      case 'radial':     return { background: `radial-gradient(ellipse at center, rgba(0,0,0,${alpha * 0.2}) 0%, rgba(0,0,0,${alpha}) 100%)` };
      case 'none':       return { background: `rgba(0,0,0,${alpha * 0.3})` };
    }
  }, [data.overlayIntensity, data.gradientDir]);

  return <div className="absolute inset-0 pointer-events-none" style={overlayStyle} />;
});

const VignetteLayer = memo(function VignetteLayer({ data }: { data: CoverData }) {
  if (data.vignetteIntensity <= 0) return null;
  const style = useMemo(() => ({
    background: `radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,${data.vignetteIntensity / 100}) 100%)`,
  }), [data.vignetteIntensity]);
  return <div className="absolute inset-0 pointer-events-none" style={style} />;
});

const GrainLayer = memo(function GrainLayer({ data }: { data: CoverData }) {
  if (data.grainIntensity <= 0) return null;
  const style = useMemo(() => ({
    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
    opacity: data.grainIntensity / 100,
  }), [data.grainIntensity]);
  return <div className="absolute inset-0 pointer-events-none mix-blend-overlay" style={style} />;
});

const HeadlineLayer = memo(function HeadlineLayer({ data, line1, line2, placeholder, alignClass }: {
  data: CoverData; line1: string; line2: string; placeholder: boolean; alignClass: string;
}) {
  const style = useMemo(() => ({
    fontSize: toCqw(data.titleFontSize),
    fontWeight: data.titleWeight,
    lineHeight: data.titleLineHeight,
    letterSpacing: `${data.titleLetterSpacing}em`,
    color: data.headlineColor,
    textShadow: data.headlineTextShadow > 0 ? `0 ${data.headlineTextShadow / 8}px ${data.headlineTextShadow / 4}px rgba(0,0,0,0.6)` : 'none',
    opacity: placeholder ? 0.35 : 1,
  }), [data.titleFontSize, data.titleWeight, data.titleLineHeight, data.titleLetterSpacing, data.headlineColor, data.headlineTextShadow, placeholder]);

  return (
    <div className={`mb-[1cqw] ${alignClass} overflow-hidden`}>
      {line1 && (
        <h2 className="font-heading tracking-tight break-words" style={style}>
          {applyTransform(line1, data.headlineTransform)}
        </h2>
      )}
      {line2 && (
        <h2 className="font-heading tracking-tight break-words" style={style}>
          {applyTransform(line2, data.headlineTransform)}
        </h2>
      )}
    </div>
  );
});

const SubheadlineLayer = memo(function SubheadlineLayer({ data, text, placeholder, alignClass }: {
  data: CoverData; text: string; placeholder: boolean; alignClass: string;
}) {
  if (!text) return null;
  const style = useMemo(() => ({
    fontSize: toCqw(data.subtitleFontSize),
    opacity: placeholder ? 0.25 : data.subtitleOpacity / 100,
    textTransform: data.subheadlineTransform as 'none' | 'uppercase' | 'lowercase' | 'capitalize',
    color: 'rgba(255,255,255,0.85)',
    textShadow: '0 1px 3px rgba(0,0,0,0.5)',
    wordBreak: 'break-word' as const,
    overflowWrap: 'break-word' as const,
    hyphens: 'auto' as const,
    maxWidth: '90%',
    maxHeight: '3em',
    overflow: 'hidden',
  }), [data.subtitleFontSize, data.subtitleOpacity, data.subheadlineTransform, placeholder]);

  return <p className={`font-body mb-[1.5cqw] ${alignClass}`} style={style}>{applyTransform(text, data.subheadlineTransform)}</p>;
});

const QuoteLayer = memo(function QuoteLayer({ data, text, accent, placeholder, alignClass }: {
  data: CoverData; text: string; accent: typeof ACCENTS[keyof typeof ACCENTS]; placeholder: boolean; alignClass: string;
}) {
  const justify = data.textAlign === 'center' ? 'justify-center' : data.textAlign === 'right' ? 'justify-end' : '';
  if (!text) return null;
  return (
    <div className={`flex items-start gap-[1cqw] mt-[0.5cqw] ${justify}`}>
      <span className={`rounded-full ${accent.bar} flex-shrink-0`} style={{ width: toCqw(data.quoteAccentThickness), minHeight: toCqw(data.quoteFontSize * 1.5) }} />
      <p className={`font-body leading-relaxed line-clamp-3 ${data.quoteItalic ? 'italic' : ''} ${data.quoteTransform !== 'none' ? `text-${data.quoteTransform}` : ''}`} style={{
        fontSize: toCqw(data.quoteFontSize), color: 'rgba(255,255,255,0.8)', opacity: placeholder ? 0.25 : 1,
        wordBreak: 'break-word', overflowWrap: 'break-word', hyphens: 'auto', maxWidth: '85%',
      }}>{applyTransform(text, data.quoteTransform)}</p>
    </div>
  );
});

const NameBadgeLayer = memo(function NameBadgeLayer({ data, name, accent, placeholder }: {
  data: CoverData; name: string; accent: typeof ACCENTS[keyof typeof ACCENTS]; placeholder: boolean;
}) {
  const badgeStyle = data.badgeStyle;
  if (badgeStyle === 'none') return null;
  const padding = `${toCqw(data.badgePadding)} ${toCqw(data.badgePadding * 1.5)}`;
  const radius = `${toCqw(data.badgeRadius)}`;
  const fontSize = toCqw(data.nameFontSize);
  const opacity = placeholder ? 0.35 : 1;

  if (badgeStyle === 'pill') {
    return (
      <span className={`inline-flex items-center gap-1.5 border backdrop-blur-sm ${accent.bg} ${accent.border}`} style={{ padding, borderRadius: radius, opacity }}>
        <span className={`w-1.5 h-1.5 rounded-full ${accent.dot}`} />
        <span className={`font-body font-semibold ${accent.text} tracking-wide`} style={{ fontSize }}>{name}</span>
      </span>
    );
  }
  if (badgeStyle === 'underline') {
    return (
      <span className="inline-flex flex-col gap-1" style={{ opacity }}>
        <span className={`font-body font-semibold ${accent.text} tracking-wide`} style={{ fontSize }}>{name}</span>
        <span className={`h-0.5 w-full rounded-full ${accent.bar}`} />
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 bg-black/70 backdrop-blur-sm border border-white/15" style={{ padding, borderRadius: radius, opacity }}>
      <span className={`w-1.5 h-1.5 rounded-full ${accent.dot}`} />
      <span className="font-body font-semibold text-white tracking-wide" style={{ fontSize }}>{name}</span>
    </span>
  );
});

const DecorativeLayer = memo(function DecorativeLayer({ data }: { data: CoverData }) {
  const { decorativeStyle, decorativeColor, decorativeOpacity, decorativeThickness } = data;
  const opacity = decorativeOpacity / 100;
  const thickness = toCqw(decorativeThickness);
  const color = decorativeColor;

  if (decorativeStyle === 'horizontal') {
    return <div className="absolute left-[5cqw] right-[5cqw] bottom-[18cqw] pointer-events-none" style={{ height: thickness, background: color, opacity }} />;
  }
  if (decorativeStyle === 'vertical') {
    return <div className="absolute left-[5cqw] top-[10cqw] bottom-[10cqw] pointer-events-none" style={{ width: thickness, background: color, opacity }} />;
  }
  if (decorativeStyle === 'quote-marks') {
    return (
      <div className="absolute left-[5cqw] top-[8cqw] pointer-events-none font-heading" style={{ fontSize: toCqw(40), color, opacity, lineHeight: 1 }}>&ldquo;</div>
    );
  }
  // divider
  return <div className="absolute left-[15cqw] right-[15cqw] bottom-[16cqw] pointer-events-none" style={{ height: thickness, background: color, opacity }} />;
});

const LogoLayer = memo(function LogoLayer({ data }: { data: CoverData }) {
  const size = toCqw(data.logoSize);
  const align = data.logoAlign === 'center' ? 'center' : data.logoAlign === 'right' ? 'flex-end' : 'flex-start';
  const position = data.logoBottom ? 'bottom-[3cqw]' : 'top-[3cqw]';

  return (
    <div className={`absolute left-[5cqw] right-[5cqw] ${position} flex pointer-events-none`} style={{ justifyContent: align, opacity: data.logoOpacity / 100 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/HELP_LOGO_geel.png" alt="Project HELP" className="h-auto" style={{ width: size }} draggable={false} />
    </div>
  );
});

// ─── Safe guides ──────────────────────────────────────────────────────────────

const SafeGuides = memo(function SafeGuides() {
  return (
    <div className="absolute inset-0 pointer-events-none z-20">
      <div className="absolute inset-[5%] border border-ember-400/30 border-dashed rounded-sm" />
      <div className="absolute left-[5%] right-[5%] bottom-[5%] h-[40%] border border-blue-400/25 border-dashed rounded-sm" />
      <div className="absolute left-[5%] right-[5%] bottom-[5%] h-[12%] border border-rose-400/25 border-dashed rounded-sm" />
      <div className="absolute left-[5%] right-[5%] bottom-[3%] h-[8%] border border-emerald-400/25 border-dashed rounded-sm" />
      <div className="absolute left-[5%] right-[5%] top-[10%] h-[60%] border border-purple-400/20 border-dashed rounded-sm" />
      <div className="absolute left-1/2 top-[5%] bottom-[5%] w-px bg-ember-400/20" />
      <div className="absolute top-1/2 left-[5%] right-[5%] h-px bg-ember-400/20" />
      <div className="absolute left-[33.33%] top-[5%] bottom-[5%] w-px bg-white/15" />
      <div className="absolute left-[66.66%] top-[5%] bottom-[5%] w-px bg-white/15" />
      <div className="absolute top-[33.33%] left-[5%] right-[5%] h-px bg-white/15" />
      <div className="absolute top-[66.66%] left-[5%] right-[5%] h-px bg-white/15" />
    </div>
  );
});

// ─── Main preview ─────────────────────────────────────────────────────────────

function CoverPreviewInner({ data, showSafeGuides, onPhotoDrag }: PreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef(false);
  const dragStart = useRef({ x: 0, y: 0, posX: 0, posY: 0 });
  const [dragging, setDragging] = useState(false);

  const accent = ACCENTS[data.accent];
  const layers = data.layers;

  // Content position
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

  // Subject transform
  const photoTransform = `scale(${data.photoZoom / 100}) translate(${data.photoPosX}px, ${data.photoPosY}px) rotate(${data.photoRotate}deg)`;
  const rimLightFilter = data.rimLightIntensity > 0
    ? `drop-shadow(0 0 ${data.rimLightIntensity / 2}px ${hexToRgba(data.rimLightColor, 0.6)})`
    : 'none';
  const subjectShadowFilter = data.subjectShadow > 0
    ? `drop-shadow(0 ${data.subjectShadow / 4}px ${data.subjectShadow / 2}px rgba(0,0,0,0.5))`
    : 'none';

  // Drag handlers
  const onPointerDown = useCallback((e: React.PointerEvent) => {
    if (!data.photo || !layers.subject.visible || layers.subject.locked) return;
    dragRef.current = true;
    setDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, posX: data.photoPosX, posY: data.photoPosY };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  }, [data.photo, data.photoPosX, data.photoPosY, layers.subject.visible, layers.subject.locked]);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    const scale = data.photoZoom / 100;
    const containerW = containerRef.current?.clientWidth ?? 1280;
    const containerH = containerRef.current?.clientHeight ?? 720;
    const maxX = ((scale - 1) * containerW) / 2;
    const maxY = ((scale - 1) * containerH) / 2;
    const newX = clamp(dragStart.current.posX + dx, -maxX, maxX);
    const newY = clamp(dragStart.current.posY + dy, -maxY, maxY);
    onPhotoDrag(newX, newY);
  }, [data.photoZoom, onPhotoDrag]);

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    dragRef.current = false;
    setDragging(false);
    (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
  }, []);

  // Display values
  const v = {
    name: data.name || PLACEHOLDERS.name,
    titleLine1: data.titleLine1 || PLACEHOLDERS.titleLine1,
    titleLine2: data.titleLine2 || PLACEHOLDERS.titleLine2,
    subtitle: data.subtitle || PLACEHOLDERS.subtitle,
    quote: data.quote || PLACEHOLDERS.quote,
  };
  const isEmpty = !data.name && !data.titleLine1 && !data.titleLine2 && !data.subtitle && !data.quote;
  const isTransparent = data.subjectMode === 'transparent' || data.subjectMode === 'removed';
  const objectClass = isTransparent ? 'object-contain' : 'object-cover';

  // Select the image source based on subjectMode — never fall back to another source
  const subjectImage = data.subjectMode === 'transparent'
    ? data.transparentUploadUrl
    : data.subjectMode === 'removed'
    ? data.backgroundRemovedUrl
    : data.photo;

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-video rounded-2xl overflow-hidden border border-white/10 shadow-2xl select-none"
      style={{ containerType: 'inline-size', background: data.bgColor }}
    >
      {/* Layer 1: Background */}
      {layers.background.visible && <BackgroundLayer data={data} />}

      {/* Layer 2: Glow */}
      {layers.glow.visible && <GlowLayer data={data} />}

      {/* Layer 3: Subject */}
      {layers.subject.visible && (
        subjectImage ? (
          <div
            className={`absolute inset-0 ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={subjectImage}
              alt=""
              draggable={false}
              className={`absolute inset-0 w-full h-full ${objectClass} pointer-events-none`}
              style={{
                transform: photoTransform,
                transformOrigin: 'center center',
                transition: dragging ? 'none' : 'transform 0.15s ease-out',
                filter: `${subjectShadowFilter} ${rimLightFilter}`,
                opacity: data.subjectOpacity / 100,
              }}
            />
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <ImageIcon className="w-12 h-12 text-white/8" />
          </div>
        )
      )}

      {/* Gradient overlay (between subject and text) */}
      <OverlayLayer data={data} />

      {/* Layer 9: Decorative elements (rendered before text) */}
      {layers.decorative.visible && <DecorativeLayer data={data} />}

      {/* Vignette + Grain (between decorative and text) */}
      <VignetteLayer data={data} />
      <GrainLayer data={data} />

      {/* Text layers */}
      <div className={`absolute inset-0 flex flex-col ${contentPosition} p-[5cqw] pointer-events-none`}>
        {data.layout === 'split' ? (
          <>
            <div className={alignClass}>
              {layers.name.visible && data.badgeStyle !== 'none' && (
                <NameBadgeLayer data={data} name={v.name} accent={accent} placeholder={isEmpty} />
              )}
            </div>
            <div className={alignClass}>
              {layers.headline.visible && (
                <HeadlineLayer data={data} line1={v.titleLine1} line2={v.titleLine2} placeholder={isEmpty} alignClass={alignClass} />
              )}
              {layers.subheadline.visible && (
                <SubheadlineLayer data={data} text={v.subtitle} placeholder={isEmpty} alignClass={alignClass} />
              )}
              {layers.quote.visible && (
                <QuoteLayer data={data} text={v.quote} accent={accent} placeholder={isEmpty} alignClass={alignClass} />
              )}
            </div>
          </>
        ) : (
          <>
            {layers.name.visible && data.badgeStyle !== 'none' && (
              <div className="mb-[1.5cqw]">
                <NameBadgeLayer data={data} name={v.name} accent={accent} placeholder={isEmpty} />
              </div>
            )}
            {layers.headline.visible && (
              <HeadlineLayer data={data} line1={v.titleLine1} line2={v.titleLine2} placeholder={isEmpty} alignClass={alignClass} />
            )}
            {layers.subheadline.visible && (
              <SubheadlineLayer data={data} text={v.subtitle} placeholder={isEmpty} alignClass={alignClass} />
            )}
            {layers.quote.visible && (
              <QuoteLayer data={data} text={v.quote} accent={accent} placeholder={isEmpty} alignClass={alignClass} />
            )}
          </>
        )}

        {/* Empty state hint */}
        {!data.photo && isEmpty && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <Frame className="w-8 h-8 text-white/10 mb-2" />
            <p className="text-white/15 text-xs font-body">Vul het formulier in om de preview te zien</p>
          </div>
        )}
      </div>

      {/* Layer 10: Logo */}
      {layers.logo.visible && <LogoLayer data={data} />}

      {/* Safe guides overlay — preview only, never exported */}
      {showSafeGuides && <SafeGuides />}
    </div>
  );
}

const CoverPreview = memo(CoverPreviewInner);
export default CoverPreview;
