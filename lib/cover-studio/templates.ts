import type {
  LayoutPreset, GradientDir, AccentColor, BadgeStyle,
  TemplateCategory, SubjectMode, DesignFields,
} from '@/app/admin/cover-studio/types';

// ─── Template type ───────────────────────────────────────────────────────────

export interface CoverTemplate {
  id: string;
  category: TemplateCategory;
  name: string;
  description: string;
  aspectRatio: string;
  active: boolean;
  defaults: Partial<DesignFields>;
  safeAreaSettings: {
    outerMargin: number;
    titleSafeZone: number;
    quoteSafeZone: number;
  };
  supportedFields: string[];
  backgroundStyle: {
    bgColor: string;
    glowColor: string;
    glowPosX: number;
    glowPosY: number;
    glowSize: number;
    glowIntensity: number;
    vignetteIntensity: number;
    grainIntensity: number;
    smokeToggle: boolean;
  };
  subjectStyle: {
    subjectMode: SubjectMode;
    subjectShadow: number;
    rimLightIntensity: number;
    rimLightColor: string;
    subjectGlowSize: number;
    subjectGlowOpacity: number;
  };
}

// ─── Template categories ─────────────────────────────────────────────────────

export const TEMPLATE_CATEGORIES: { id: TemplateCategory; label: string; active: boolean }[] = [
  { id: 'hidden-battle', label: 'Hidden Battle', active: true },
  { id: 'video-story',   label: 'Video Story',   active: false },
  { id: 'workshop',      label: 'Workshop',       active: false },
  { id: 'event',         label: 'Event',          active: false },
  { id: 'podcast',       label: 'Podcast',        active: false },
  { id: 'social',         label: 'Social',          active: false },
];

// ─── Active Hidden Battle presets ────────────────────────────────────────────

export const TEMPLATES: CoverTemplate[] = [
  {
    id: 'hidden-battle-classic',
    category: 'hidden-battle',
    name: 'Hidden Battle Classic',
    description: 'Cinematische zwarte achtergrond met oranje gloed achter het onderwerp. Tekst links, onderwerp rechts.',
    aspectRatio: '16:9',
    active: true,
    defaults: {
      layout: 'bottom-left',
      gradientDir: 'bottom-up',
      overlayIntensity: 75,
      accent: 'ember',
      titleSize: 'lg',
      textAlign: 'left',
      badgeStyle: 'pill',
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
      photoZoom: 110,
      photoPosX: 80,
      photoPosY: 0,
      photoRotate: 0,
    },
    safeAreaSettings: { outerMargin: 5, titleSafeZone: 40, quoteSafeZone: 12 },
    supportedFields: ['name', 'titleLine1', 'titleLine2', 'subtitle', 'quote'],
    backgroundStyle: {
      bgColor: '#060810',
      glowColor: '#f97316',
      glowPosX: 70,
      glowPosY: 50,
      glowSize: 55,
      glowIntensity: 60,
      vignetteIntensity: 40,
      grainIntensity: 12,
      smokeToggle: false,
    },
    subjectStyle: {
      subjectMode: 'original',
      subjectShadow: 25,
      rimLightIntensity: 30,
      rimLightColor: '#f97316',
      subjectGlowSize: 45,
      subjectGlowOpacity: 40,
    },
  },
  {
    id: 'hidden-battle-dark',
    category: 'hidden-battle',
    name: 'Hidden Battle Dark',
    description: 'Dieper zwart, sterkere vignette, dramatische rode/oranje gloed. Hoge contrast typografie.',
    aspectRatio: '16:9',
    active: true,
    defaults: {
      layout: 'bottom-left',
      gradientDir: 'bottom-up',
      overlayIntensity: 90,
      accent: 'rose',
      titleSize: 'lg',
      textAlign: 'left',
      badgeStyle: 'solid',
      titleFontSize: 34,
      titleWeight: 800,
      titleLineHeight: 1.05,
      titleLetterSpacing: -0.03,
      subtitleFontSize: 13,
      subtitleOpacity: 50,
      quoteItalic: true,
      quoteFontSize: 12,
      quoteAccentThickness: 4,
      nameFontSize: 11,
      badgePadding: 5,
      badgeRadius: 6,
      photoZoom: 115,
      photoPosX: 60,
      photoPosY: 0,
      photoRotate: 0,
    },
    safeAreaSettings: { outerMargin: 5, titleSafeZone: 40, quoteSafeZone: 12 },
    supportedFields: ['name', 'titleLine1', 'titleLine2', 'subtitle', 'quote'],
    backgroundStyle: {
      bgColor: '#030406',
      glowColor: '#dc2626',
      glowPosX: 65,
      glowPosY: 45,
      glowSize: 45,
      glowIntensity: 50,
      vignetteIntensity: 65,
      grainIntensity: 18,
      smokeToggle: false,
    },
    subjectStyle: {
      subjectMode: 'original',
      subjectShadow: 35,
      rimLightIntensity: 45,
      rimLightColor: '#dc2626',
      subjectGlowSize: 35,
      subjectGlowOpacity: 30,
    },
  },
  {
    id: 'hidden-battle-hope',
    category: 'hidden-battle',
    name: 'Hidden Battle Hope',
    description: 'Warmer en helderder. Geel/gouden gloed, zachtere gradient, hoopvolle toon.',
    aspectRatio: '16:9',
    active: true,
    defaults: {
      layout: 'bottom-center',
      gradientDir: 'bottom-up',
      overlayIntensity: 55,
      accent: 'yellow',
      titleSize: 'xl',
      textAlign: 'center',
      badgeStyle: 'underline',
      titleFontSize: 38,
      titleWeight: 600,
      titleLineHeight: 1.15,
      titleLetterSpacing: -0.01,
      subtitleFontSize: 15,
      subtitleOpacity: 70,
      quoteItalic: true,
      quoteFontSize: 14,
      quoteAccentThickness: 3,
      nameFontSize: 13,
      badgePadding: 6,
      badgeRadius: 999,
      photoZoom: 105,
      photoPosX: 0,
      photoPosY: 0,
      photoRotate: 0,
    },
    safeAreaSettings: { outerMargin: 5, titleSafeZone: 40, quoteSafeZone: 12 },
    supportedFields: ['name', 'titleLine1', 'titleLine2', 'subtitle', 'quote'],
    backgroundStyle: {
      bgColor: '#0a0a0f',
      glowColor: '#facc15',
      glowPosX: 50,
      glowPosY: 40,
      glowSize: 65,
      glowIntensity: 55,
      vignetteIntensity: 20,
      grainIntensity: 8,
      smokeToggle: false,
    },
    subjectStyle: {
      subjectMode: 'original',
      subjectShadow: 15,
      rimLightIntensity: 20,
      rimLightColor: '#facc15',
      subjectGlowSize: 55,
      subjectGlowOpacity: 50,
    },
  },
];

// ─── Helper: get template by id ──────────────────────────────────────────────

export function getTemplate(id: string): CoverTemplate | undefined {
  return TEMPLATES.find(t => t.id === id);
}

// ─── Helper: apply template defaults to design ────────────────────────────────

export function applyTemplate(template: CoverTemplate): Partial<DesignFields> {
  return {
    ...template.defaults,
    ...template.backgroundStyle,
    ...template.subjectStyle,
  };
}
