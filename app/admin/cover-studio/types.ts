// ─── Types ────────────────────────────────────────────────────────────────────

export type LayoutPreset = 'bottom-left' | 'bottom-center' | 'top-left' | 'center' | 'split';
export type GradientDir = 'bottom-up' | 'top-down' | 'radial' | 'none';
export type AccentColor = 'ember' | 'yellow' | 'blue' | 'green' | 'rose' | 'white';
export type TitleSize = 'sm' | 'md' | 'lg' | 'xl';
export type TextAlign = 'left' | 'center' | 'right';
export type BadgeStyle = 'pill' | 'underline' | 'solid' | 'none';
export type PreviewZoom = '50' | '75' | '100' | 'fit';

export interface CoverData {
  // Content (Phase 1)
  photo: string;
  name: string;
  titleLine1: string;
  titleLine2: string;
  subtitle: string;
  quote: string;
  // Style (Phase 2)
  layout: LayoutPreset;
  gradientDir: GradientDir;
  overlayIntensity: number;
  accent: AccentColor;
  titleSize: TitleSize;
  textAlign: TextAlign;
  badgeStyle: BadgeStyle;
  // Photo editor (Phase 3) — replaces focalPoint
  photoZoom: number;
  photoPosX: number;
  photoPosY: number;
  photoRotate: number;
  // Typography (Phase 3)
  titleFontSize: number;
  titleWeight: number;
  titleLineHeight: number;
  titleLetterSpacing: number;
  subtitleFontSize: number;
  subtitleOpacity: number;
  quoteItalic: boolean;
  quoteFontSize: number;
  quoteAccentThickness: number;
  nameFontSize: number;
  badgePadding: number;
  badgeRadius: number;
}

// ─── Constants ───────────────────────────────────────────────────────────────

export const DESIGN_DEFAULTS: Omit<CoverData, 'photo'> = {
  name: '', titleLine1: '', titleLine2: '', subtitle: '', quote: '',
  layout: 'bottom-left',
  gradientDir: 'bottom-up',
  overlayIntensity: 70,
  accent: 'ember',
  titleSize: 'lg',
  textAlign: 'left',
  badgeStyle: 'pill',
  photoZoom: 100,
  photoPosX: 0,
  photoPosY: 0,
  photoRotate: 0,
  titleFontSize: 32,
  titleWeight: 700,
  titleLineHeight: 1.1,
  titleLetterSpacing: -0.02,
  subtitleFontSize: 14,
  subtitleOpacity: 60,
  quoteItalic: true,
  quoteFontSize: 13,
  quoteAccentThickness: 3,
  nameFontSize: 12,
  badgePadding: 6,
  badgeRadius: 999,
};

export const EMPTY: CoverData = { ...DESIGN_DEFAULTS, photo: '' };

export const ACCENTS: Record<AccentColor, { hex: string; bg: string; border: string; text: string; dot: string; bar: string }> = {
  ember:  { hex: '#f97316', bg: 'bg-ember-500/20',  border: 'border-ember-500/30',  text: 'text-ember-300',  dot: 'bg-ember-400',  bar: 'bg-ember-500/60' },
  yellow: { hex: '#facc15', bg: 'bg-yellow-500/20', border: 'border-yellow-500/30', text: 'text-yellow-300', dot: 'bg-yellow-400', bar: 'bg-yellow-500/60' },
  blue:   { hex: '#3b82f6', bg: 'bg-blue-500/20',   border: 'border-blue-500/30',   text: 'text-blue-300',   dot: 'bg-blue-400',   bar: 'bg-blue-500/60' },
  green:  { hex: '#22c55e', bg: 'bg-emerald-500/20',border: 'border-emerald-500/30',text: 'text-emerald-300',dot: 'bg-emerald-400',bar: 'bg-emerald-500/60' },
  rose:   { hex: '#f43f5e', bg: 'bg-rose-500/20',   border: 'border-rose-500/30',   text: 'text-rose-300',   dot: 'bg-rose-400',   bar: 'bg-rose-500/60' },
  white:  { hex: '#ffffff', bg: 'bg-white/20',      border: 'border-white/30',      text: 'text-white',      dot: 'bg-white',      bar: 'bg-white/60' },
};

export const TITLE_SIZE_VALUES: Record<TitleSize, number> = {
  sm: 18, md: 24, lg: 32, xl: 40,
};

export const TITLE_SIZE_LABELS: Record<TitleSize, string> = {
  sm: 'Klein', md: 'Normaal', lg: 'Groot', xl: 'Extra',
};

export const LAYOUT_PRESETS: { id: LayoutPreset; label: string }[] = [
  { id: 'bottom-left',  label: 'Onder links' },
  { id: 'bottom-center',label: 'Onder midden' },
  { id: 'top-left',     label: 'Boven links' },
  { id: 'center',       label: 'Gecentreerd' },
  { id: 'split',        label: 'Split' },
];

export const PLACEHOLDERS = {
  name: 'Project HELP Portugal',
  titleLine1: 'Verborgen Gevechten',
  titleLine2: 'Een verhaal van hoop',
  subtitle: 'Première · 15 maart 2026',
  quote: 'Je bent niet alleen in dit gevecht.',
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

export const clamp = (v: number, min: number, max: number): number => Math.max(min, Math.min(max, v));

// Convert design px (at 1920px width) to container query width units
export const toCqw = (px: number): string => `${(px / 19.2).toFixed(4)}cqw`;
