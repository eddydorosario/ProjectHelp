'use client';

import { motion } from 'framer-motion';

/**
 * CinematicReveal — automatic layered image masking system.
 *
 * Upload a normal portrait → platform applies cinematic anonymity / reveal automatically.
 *
 * Four presets define the starting visual state:
 *   anonymous      – cinematic side-lit portrait; face structure senses through, identity protected by atmosphere
 *   partial_reveal – mid blur, partial shadow, some colour returns, silhouette visible
 *   open_reveal    – light blur, warm light, person recognisable but moody
 *   full_reveal    – sharp, full colour, warm cinematic grade
 *
 * A scrollProgress prop (0–1) drives a smooth transition FROM the preset state
 * toward the fully revealed state, so the person gradually "comes into the light"
 * as the reader scrolls through the story.
 *
 * All effects are pure CSS — zero canvas, zero server processing, zero Photoshop.
 */

import Image from 'next/image';
import { CSSProperties } from 'react';

// ─── Preset definitions ───────────────────────────────────────────────────────

export type RevealPreset = 'anonymous' | 'partial_reveal' | 'open_reveal' | 'full_reveal';

interface PresetConfig {
  /** Starting image filter values (at scrollProgress = 0) */
  blur: number;          // px
  brightness: number;    // 0–1
  saturation: number;    // 0–200 (%)
  contrast: number;      // 0.5–2
  /** How strongly each value animates toward "fully revealed" (multiplier 0–1) */
  revealStrength: number;
  /** Gradient overlays — applied in order, bottom to top */
  overlays: OverlayDef[];
  /** Radial warm glow that emerges on reveal */
  warmGlow: { opacity: number; revealOpacity: number };
  /** Scale to hide blur edge bleeding */
  scale: number;
}

interface OverlayDef {
  style: CSSProperties;
  /** If true, opacity reduces as scrollProgress increases */
  revealsAway?: boolean;
  revealFactor?: number; // how much opacity drops (0–1)
}

// Full-reveal baseline state (destination for all presets)
const FULL_REVEALED: Partial<PresetConfig> = {
  blur: 0,
  brightness: 1.0,
  saturation: 105,
  contrast: 1.0,
};

export const REVEAL_PRESETS: Record<RevealPreset, PresetConfig> = {
  // ── Anonymous: cinematic portrait — real human sensed behind the shadow
  // Brightness high enough to show facial structure and eyes, but desaturated
  // and directionally lit so identity is protected through atmosphere, not blackness.
  anonymous: {
    blur: 7,
    brightness: 0.48,
    saturation: 8,
    contrast: 1.15,
    revealStrength: 1,
    scale: 1.04,
    warmGlow: { opacity: 0.04, revealOpacity: 0.42 },
    overlays: [
      // Primary directional shadow: heavy from edges, open at centre
      // Creates a spotlight-like window so facial contours read through
      {
        style: { background: 'radial-gradient(ellipse at 50% 38%, transparent 18%, rgba(4,6,10,0.72) 55%, rgba(4,6,10,0.95) 100%)' },
        revealsAway: true, revealFactor: 0.65,
      },
      // Bottom lift — keeps lower face shadowed so jaw/chin remain mysterious
      {
        style: { background: 'linear-gradient(to top, rgba(4,6,10,0.92) 0%, rgba(4,6,10,0.45) 35%, transparent 65%)' },
        revealsAway: true, revealFactor: 0.55,
      },
      // Directional side light: cool blue-grey from top-left — cinematic rim effect
      // Makes one side of the face glow faintly while the other stays dark
      {
        style: { background: 'linear-gradient(125deg, rgba(80,110,180,0.22) 0%, rgba(40,60,120,0.10) 40%, transparent 65%)', mixBlendMode: 'screen' as const },
        revealsAway: true, revealFactor: 0.7,
      },
      // Atmospheric fog layer — soft haze that sits in front of the face
      // Not fully opaque so eyes/structure still sense through it
      {
        style: { background: 'radial-gradient(ellipse at 50% 42%, rgba(14,20,38,0.38) 0%, transparent 60%)' },
        revealsAway: true, revealFactor: 0.8,
      },
      // Subtle cool top-light — catches forehead/brow ridge
      {
        style: { background: 'linear-gradient(to bottom, rgba(100,140,220,0.10) 0%, transparent 40%)' },
        revealsAway: true, revealFactor: 0.6,
      },
    ],
  },

  // ── Partial reveal: blur and shadow remain, colour starts returning
  partial_reveal: {
    blur: 12,
    brightness: 0.32,
    saturation: 25,
    contrast: 1.3,
    revealStrength: 0.85,
    scale: 1.04,
    warmGlow: { opacity: 0.05, revealOpacity: 0.35 },
    overlays: [
      {
        style: { background: 'linear-gradient(to top, rgba(4,6,10,0.88) 0%, rgba(4,6,10,0.4) 55%, rgba(4,6,10,0.08) 100%)' },
        revealsAway: true, revealFactor: 0.6,
      },
      {
        style: { background: 'radial-gradient(ellipse at center, transparent 30%, rgba(4,6,10,0.75) 100%)' },
        revealsAway: true, revealFactor: 0.55,
      },
      // Subtle warm edge seeping in
      {
        style: { background: 'radial-gradient(ellipse at 60% 80%, rgba(249,115,22,0.12) 0%, transparent 55%)' },
        revealsAway: false,
      },
    ],
  },

  // ── Open reveal: person visible, warm moody light
  open_reveal: {
    blur: 4,
    brightness: 0.58,
    saturation: 65,
    contrast: 1.1,
    revealStrength: 0.6,
    scale: 1.02,
    warmGlow: { opacity: 0.15, revealOpacity: 0.28 },
    overlays: [
      {
        style: { background: 'linear-gradient(to top, rgba(4,6,10,0.7) 0%, rgba(4,6,10,0.2) 60%, transparent 100%)' },
        revealsAway: true, revealFactor: 0.4,
      },
      {
        style: { background: 'radial-gradient(ellipse at center, transparent 40%, rgba(4,6,10,0.5) 100%)' },
        revealsAway: true, revealFactor: 0.4,
      },
      // Warm amber wash on lower half
      {
        style: { background: 'radial-gradient(ellipse at 50% 90%, rgba(251,146,60,0.18) 0%, transparent 60%)' },
        revealsAway: false,
      },
    ],
  },

  // ── Full reveal: crisp, warm, documentary grade
  full_reveal: {
    blur: 0,
    brightness: 0.85,
    saturation: 95,
    contrast: 1.05,
    revealStrength: 0.3,
    scale: 1.02,
    warmGlow: { opacity: 0.2, revealOpacity: 0.22 },
    overlays: [
      // Light cinematic vignette — always present
      {
        style: { background: 'linear-gradient(to top, rgba(4,6,10,0.45) 0%, transparent 55%)' },
        revealsAway: false,
      },
      {
        style: { background: 'radial-gradient(ellipse at center, transparent 50%, rgba(4,6,10,0.35) 100%)' },
        revealsAway: false,
      },
      // Warm golden hour wash
      {
        style: { background: 'radial-gradient(ellipse at 55% 70%, rgba(251,191,36,0.12) 0%, transparent 55%)' },
        revealsAway: false,
      },
    ],
  },
};

// ─── Interpolation helper ─────────────────────────────────────────────────────

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * Math.min(1, Math.max(0, t));
}

// ─── Main component ───────────────────────────────────────────────────────────

interface CinematicRevealProps {
  src: string;
  alt: string;
  preset?: RevealPreset;
  /** 0–1 scroll-driven reveal progress */
  scrollProgress?: number;
  /** Additional image class */
  className?: string;
  /** Priority loading for hero images */
  priority?: boolean;
  /** Image sizes hint */
  sizes?: string;
  /** Fill parent container */
  fill?: boolean;
  objectPosition?: string;
}

export default function CinematicReveal({
  src,
  alt,
  preset = 'anonymous',
  scrollProgress = 0,
  className = '',
  priority = false,
  sizes = '100vw',
  fill = true,
  objectPosition = 'center',
}: CinematicRevealProps) {
  const cfg = REVEAL_PRESETS[preset];
  const p   = scrollProgress * cfg.revealStrength; // effective progress for this preset

  // ── Compute animated filter values ──────────────────────────────────────────
  const blur       = lerp(cfg.blur,       FULL_REVEALED.blur!,       p);
  const brightness = lerp(cfg.brightness, FULL_REVEALED.brightness!, p);
  const saturation = lerp(cfg.saturation, FULL_REVEALED.saturation!, p);
  const contrast   = lerp(cfg.contrast,   FULL_REVEALED.contrast!,   p);

  const imageFilter = [
    blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : '',
    `brightness(${brightness.toFixed(3)})`,
    `saturate(${saturation.toFixed(1)}%)`,
    `contrast(${contrast.toFixed(3)})`,
  ].filter(Boolean).join(' ');

  // ── Warm glow opacity ────────────────────────────────────────────────────────
  const warmGlowOpacity = lerp(cfg.warmGlow.opacity, cfg.warmGlow.revealOpacity, p);

  // How much anonymous atmosphere remains (fades as p increases)
  const anonAtmosphere = preset === 'anonymous' ? Math.max(0, 1 - p * 1.4) : 0;

  return (
    <div className="absolute inset-0 overflow-hidden">

      {/* ── Base image with animated filter ─── */}
      <div
        className="absolute inset-0 will-change-transform"
        style={{
          filter: imageFilter,
          /*
           * Scale creates breathing room so blur edges never show.
           * Keep it modest — excessive scale is the main cause of mobile
           * over-zoom. The CSS scale is uniform; no separate mobile value
           * needed because the objectPosition anchors the face.
           */
          transform: `scale(${cfg.scale})`,
          transformOrigin: 'center 25%',
          transition: 'filter 0.35s ease-out',
        }}
      >
        <Image
          src={src}
          alt={alt}
          fill={fill}
          sizes={sizes}
          /*
           * Always honour the passed objectPosition. Default "center 20%"
           * from StoryHero keeps face/head area in frame on portrait images
           * without cropping the chin on wide landscape crops.
           */
          className={`object-cover ${className}`}
          style={{ objectPosition }}
          priority={priority}
          loading={priority ? 'eager' : 'lazy'}
        />
      </div>

      {/* ── Layered cinematic overlays ─── */}
      {cfg.overlays.map((overlay, i) => {
        const opacity = overlay.revealsAway
          ? lerp(1, 1 - (overlay.revealFactor ?? 0.5), p)
          : 1;
        return (
          <div
            key={i}
            className="absolute inset-0 pointer-events-none"
            style={{ ...overlay.style, opacity, transition: 'opacity 0.4s ease-out' }}
          />
        );
      })}

      {/* ── Warm amber glow — emerges as person is revealed ─── */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at 52% 48%, rgba(249,115,22,${warmGlowOpacity.toFixed(3)}) 0%, rgba(251,146,60,${(warmGlowOpacity * 0.5).toFixed(3)}) 35%, transparent 65%)`,
          transition: 'background 0.5s ease-out',
        }}
      />

      {/* ── Film grain — heavier when anonymous, softens on reveal ─── */}
      <div
        className="absolute inset-0 pointer-events-none mix-blend-overlay"
        style={{
          opacity: lerp(0.09, 0.022, p),
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E")`,
          backgroundSize: '160px',
          transition: 'opacity 0.5s ease-out',
        }}
      />

      {/* ═══════════════════════════════════════════════════════════════════════
          ANONYMOUS-ONLY ATMOSPHERIC LAYERS
          These make the anonymous state feel like a cinematic documentary portrait
          rather than a hidden/blacked-out image.
          ═══════════════════════════════════════════════════════════════════════ */}

      {preset === 'anonymous' && anonAtmosphere > 0.01 && (
        <>
          {/* Breathing centre glow — gives impression of a real presence */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            animate={{ opacity: [0.55, 0.85, 0.55] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              background: 'radial-gradient(ellipse at 50% 40%, rgba(180,200,255,0.07) 0%, transparent 45%)',
              opacity: anonAtmosphere,
            }}
          />

          {/* Cinematic rim light — cool blue-silver from top-left, as if a window is nearby */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            animate={{ opacity: [0.5, 0.75, 0.5] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
            style={{
              background: 'linear-gradient(118deg, rgba(140,170,240,0.16) 0%, rgba(80,110,200,0.06) 38%, transparent 60%)',
              opacity: anonAtmosphere * 0.9,
            }}
          />

          {/* Soft atmospheric fog — drifts slightly, adds depth in front of face */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            animate={{
              x: ['0%', '1.5%', '-1%', '0%'],
              opacity: [0.6, 0.85, 0.65, 0.6],
            }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              background: 'radial-gradient(ellipse at 48% 45%, rgba(12,18,40,0.42) 0%, rgba(12,18,40,0.15) 40%, transparent 65%)',
              opacity: anonAtmosphere,
            }}
          />

          {/* Subtle warm ember at the very edge of anonymity — hints at warmth to come */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            animate={{ opacity: [0.2, 0.45, 0.2] }}
            transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
            style={{
              background: 'radial-gradient(ellipse at 60% 75%, rgba(249,115,22,0.12) 0%, transparent 45%)',
              opacity: anonAtmosphere * 0.6,
            }}
          />
        </>
      )}
    </div>
  );
}

// ─── Preset label helper (for future admin UI) ────────────────────────────────

export const PRESET_LABELS: Record<RevealPreset, { nl: string; description: string }> = {
  anonymous:      { nl: 'Anoniem',          description: 'Persoon volledig verborgen in schaduw' },
  partial_reveal: { nl: 'Gedeeltelijk',     description: 'Silhouet zichtbaar, identiteit beschermd' },
  open_reveal:    { nl: 'Open',             description: 'Herkenbaar maar sfeervol verborgen' },
  full_reveal:    { nl: 'Volledig zichtbaar', description: 'Warme cinematic grade, volledig zichtbaar' },
};
