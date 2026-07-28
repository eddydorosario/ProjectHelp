'use client';

import { useRef, useCallback, useState } from 'react';
import { Image as ImageIcon, Frame } from 'lucide-react';
import {
  type CoverData, ACCENTS, PLACEHOLDERS, clamp, toCqw, hexToRgba,
} from './types';

interface PreviewProps {
  data: CoverData;
  showSafeGuides: boolean;
  onPhotoDrag: (posX: number, posY: number) => void;
}

export default function CoverPreview({ data, showSafeGuides, onPhotoDrag }: PreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef(false);
  const dragStart = useRef({ x: 0, y: 0, posX: 0, posY: 0 });
  const [dragging, setDragging] = useState(false);

  const accent = ACCENTS[data.accent];

  // ─── Layer styles ────────────────────────────────────────────────────────────

  // Layer 1: Background color
  const bgStyle = { background: data.bgColor };

  // Layer 2: Orange radial glow
  const glowStyle = {
    background: `radial-gradient(ellipse ${data.glowSize}% ${data.glowSize}% at ${data.glowPosX}% ${data.glowPosY}%, ${hexToRgba(data.glowColor, data.glowIntensity / 100)} 0%, transparent 70%)`,
  };

  // Layer 2b: Subject glow (behind subject)
  const subjectGlowStyle = {
    background: `radial-gradient(ellipse ${data.subjectGlowSize}% ${data.subjectGlowSize}% at ${50 + data.photoPosX / 5}% ${50 + data.photoPosY / 5}%, ${hexToRgba(data.glowColor, data.subjectGlowOpacity / 100)} 0%, transparent 60%)`,
  };

  // Layer 3: Subject/photo transform
  const photoTransform = `scale(${data.photoZoom / 100}) translate(${data.photoPosX}px, ${data.photoPosY}px) rotate(${data.photoRotate}deg)`;

  // Layer 4: Rim light (overlay on subject edges — simulated with drop-shadow)
  const rimLightFilter = data.rimLightIntensity > 0
    ? `drop-shadow(0 0 ${data.rimLightIntensity / 2}px ${hexToRgba(data.rimLightColor, 0.6)})`
    : 'none';

  // Layer 4b: Subject shadow
  const subjectShadowFilter = data.subjectShadow > 0
    ? `drop-shadow(0 ${data.subjectShadow / 4}px ${data.subjectShadow / 2}px rgba(0,0,0,0.5))`
    : 'none';

  // Layer 6a: Vignette
  const vignetteStyle = {
    background: `radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,${data.vignetteIntensity / 100}) 100%)`,
  };

  // Layer 6b: Grain (CSS-only noise via SVG data URI)
  const grainOpacity = data.grainIntensity / 100;
  const grainStyle = {
    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
    opacity: grainOpacity,
  };

  // Overlay (gradient) — Phase 2 compatibility
  const overlayStyle = (() => {
    const alpha = data.overlayIntensity / 100;
    switch (data.gradientDir) {
      case 'bottom-up':  return { background: `linear-gradient(to top, rgba(0,0,0,${alpha}) 0%, rgba(0,0,0,${alpha * 0.4}) 50%, rgba(0,0,0,${alpha * 0.15}) 100%)` };
      case 'top-down':   return { background: `linear-gradient(to bottom, rgba(0,0,0,${alpha}) 0%, rgba(0,0,0,${alpha * 0.4}) 50%, rgba(0,0,0,${alpha * 0.15}) 100%)` };
      case 'radial':     return { background: `radial-gradient(ellipse at center, rgba(0,0,0,${alpha * 0.2}) 0%, rgba(0,0,0,${alpha}) 100%)` };
      case 'none':       return { background: `rgba(0,0,0,${alpha * 0.3})` };
    }
  })();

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

  // ─── Drag handlers ──────────────────────────────────────────────────────────

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    if (!data.photo) return;
    dragRef.current = true;
    setDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, posX: data.photoPosX, posY: data.photoPosY };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  }, [data.photo, data.photoPosX, data.photoPosY]);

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

  // Display value or placeholder
  const v = {
    name: data.name || PLACEHOLDERS.name,
    titleLine1: data.titleLine1 || PLACEHOLDERS.titleLine1,
    titleLine2: data.titleLine2 || PLACEHOLDERS.titleLine2,
    subtitle: data.subtitle || PLACEHOLDERS.subtitle,
    quote: data.quote || PLACEHOLDERS.quote,
  };
  const isEmpty = !data.name && !data.titleLine1 && !data.titleLine2 && !data.subtitle && !data.quote;

  // Subject mode: transparent means object-contain (preserve alpha), original means object-cover
  const isTransparent = data.subjectMode === 'transparent';
  const objectClass = isTransparent ? 'object-contain' : 'object-cover';

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-video rounded-2xl overflow-hidden border border-white/10 shadow-2xl select-none"
      style={{ containerType: 'inline-size', ...bgStyle }}
    >
      {/* Layer 2: Orange radial glow */}
      <div className="absolute inset-0 pointer-events-none" style={glowStyle} />

      {/* Layer 2b: Subject glow (behind subject) */}
      {data.subjectGlowOpacity > 0 && (
        <div className="absolute inset-0 pointer-events-none" style={subjectGlowStyle} />
      )}

      {/* Layer 3: Subject/photo */}
      {data.photo ? (
        <div
          className={`absolute inset-0 ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={data.photo}
            alt=""
            draggable={false}
            className={`absolute inset-0 w-full h-full ${objectClass} pointer-events-none`}
            style={{
              transform: photoTransform,
              transformOrigin: 'center center',
              transition: dragging ? 'none' : 'transform 0.15s ease-out',
              filter: `${subjectShadowFilter} ${rimLightFilter}`,
            }}
          />
        </div>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <ImageIcon className="w-12 h-12 text-white/8" />
        </div>
      )}

      {/* Layer 5: Gradient overlay (Phase 2 compatibility) */}
      <div className="absolute inset-0 pointer-events-none" style={overlayStyle} />

      {/* Layer 6a: Vignette */}
      {data.vignetteIntensity > 0 && (
        <div className="absolute inset-0 pointer-events-none" style={vignetteStyle} />
      )}

      {/* Layer 6b: Grain */}
      {data.grainIntensity > 0 && (
        <div className="absolute inset-0 pointer-events-none mix-blend-overlay" style={grainStyle} />
      )}

      {/* Layer 5: Text content */}
      <div className={`absolute inset-0 flex flex-col ${contentPosition} p-[5cqw] pointer-events-none`}>
        {data.layout === 'split' ? (
          <>
            <div className={alignClass}>
              {data.badgeStyle !== 'none' && (
                <NameBadge data={data} name={v.name} accent={accent} placeholder={isEmpty} />
              )}
            </div>
            <div className={alignClass}>
              <TitleBlock data={data} line1={v.titleLine1} line2={v.titleLine2} placeholder={isEmpty} alignClass={alignClass} />
              <SubtitleBlock data={data} text={v.subtitle} placeholder={isEmpty} alignClass={alignClass} />
              <QuoteBlock data={data} text={v.quote} accent={accent} placeholder={isEmpty} alignClass={alignClass} />
            </div>
          </>
        ) : (
          <>
            {data.badgeStyle !== 'none' && (
              <div className="mb-[1.5cqw]">
                <NameBadge data={data} name={v.name} accent={accent} placeholder={isEmpty} />
              </div>
            )}
            <TitleBlock data={data} line1={v.titleLine1} line2={v.titleLine2} placeholder={isEmpty} alignClass={alignClass} />
            <SubtitleBlock data={data} text={v.subtitle} placeholder={isEmpty} alignClass={alignClass} />
            <QuoteBlock data={data} text={v.quote} accent={accent} placeholder={isEmpty} alignClass={alignClass} />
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

      {/* Safe guides overlay — preview only, never exported */}
      {showSafeGuides && <SafeGuides />}
    </div>
  );
}

// ─── Safe guides ──────────────────────────────────────────────────────────────

function SafeGuides() {
  return (
    <div className="absolute inset-0 pointer-events-none z-20">
      <div className="absolute inset-[5%] border border-ember-400/30 border-dashed rounded-sm" />
      <div className="absolute left-[5%] right-[5%] bottom-[5%] h-[40%] border border-blue-400/25 border-dashed rounded-sm" />
      <div className="absolute left-[5%] right-[5%] bottom-[5%] h-[12%] border border-rose-400/25 border-dashed rounded-sm" />
      <div className="absolute left-1/2 top-[5%] bottom-[5%] w-px bg-ember-400/20" />
      <div className="absolute top-1/2 left-[5%] right-[5%] h-px bg-ember-400/20" />
      <div className="absolute left-[33.33%] top-[5%] bottom-[5%] w-px bg-white/15" />
      <div className="absolute left-[66.66%] top-[5%] bottom-[5%] w-px bg-white/15" />
      <div className="absolute top-[33.33%] left-[5%] right-[5%] h-px bg-white/15" />
      <div className="absolute top-[66.66%] left-[5%] right-[5%] h-px bg-white/15" />
    </div>
  );
}

// ─── Text blocks ──────────────────────────────────────────────────────────────

function TitleBlock({ data, line1, line2, placeholder, alignClass }: {
  data: CoverData; line1: string; line2: string; placeholder: boolean; alignClass: string;
}) {
  return (
    <div className={`mb-[1cqw] ${alignClass}`}>
      {line1 && (
        <h2 className="font-heading text-white tracking-tight drop-shadow-lg" style={{
          fontSize: toCqw(data.titleFontSize), fontWeight: data.titleWeight,
          lineHeight: data.titleLineHeight, letterSpacing: `${data.titleLetterSpacing}em`,
          opacity: placeholder ? 0.35 : 1,
        }}>{line1}</h2>
      )}
      {line2 && (
        <h2 className="font-heading text-white tracking-tight drop-shadow-lg" style={{
          fontSize: toCqw(data.titleFontSize), fontWeight: data.titleWeight,
          lineHeight: data.titleLineHeight, letterSpacing: `${data.titleLetterSpacing}em`,
          opacity: placeholder ? 0.35 : 1,
        }}>{line2}</h2>
      )}
    </div>
  );
}

function SubtitleBlock({ data, text, placeholder, alignClass }: {
  data: CoverData; text: string; placeholder: boolean; alignClass: string;
}) {
  if (!text) return null;
  return (
    <p className={`font-body mb-[1.5cqw] ${alignClass}`} style={{
      fontSize: toCqw(data.subtitleFontSize), opacity: placeholder ? 0.25 : data.subtitleOpacity / 100,
    }}>{text}</p>
  );
}

function QuoteBlock({ data, text, accent, placeholder, alignClass }: {
  data: CoverData; text: string; accent: typeof ACCENTS[keyof typeof ACCENTS]; placeholder: boolean; alignClass: string;
}) {
  if (!text) return null;
  return (
    <div className={`flex items-start gap-[1cqw] mt-[0.5cqw] ${data.textAlign === 'center' ? 'justify-center' : data.textAlign === 'right' ? 'justify-end' : ''}`}>
      <span className={`rounded-full ${accent.bar} flex-shrink-0`} style={{ width: toCqw(data.quoteAccentThickness), minHeight: toCqw(data.quoteFontSize * 1.5) }} />
      <p className={`font-body leading-relaxed line-clamp-3 ${data.quoteItalic ? 'italic' : ''}`} style={{
        fontSize: toCqw(data.quoteFontSize), color: 'rgba(255,255,255,0.8)', opacity: placeholder ? 0.25 : 1,
      }}>{text}</p>
    </div>
  );
}

function NameBadge({ data, name, accent, placeholder }: {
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
}
