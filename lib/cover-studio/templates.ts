import type {
  LayoutPreset, GradientDir, AccentColor, BadgeStyle,
  TemplateCategory, SubjectMode, DesignFields, LayerId, LayerState,
  TextTransform, LogoAlign, DecorativeStyle,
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
    logoSafeZone: number;
    subjectSafeZone: number;
  };
  supportedFields: string[];
  layerOrder: LayerId[];
  layerDefaults: Partial<Record<LayerId, LayerState>>;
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
    subjectOpacity: number;
  };
  textRules: {
    headlineColor: string;
    headlineTransform: TextTransform;
    headlineTextShadow: number;
    subheadlineTransform: TextTransform;
    quoteTransform: TextTransform;
  };
  logoStyle: {
    logoSize: number;
    logoOpacity: number;
    logoAlign: LogoAlign;
    logoBottom: boolean;
  };
  decorativeStyle: {
    decorativeStyle: DecorativeStyle;
    decorativeColor: string;
    decorativeOpacity: number;
    decorativeThickness: number;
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
    safeAreaSettings: { outerMargin: 5, titleSafeZone: 40, quoteSafeZone: 12, logoSafeZone: 8, subjectSafeZone: 60 },
    supportedFields: ['name', 'titleLine1', 'titleLine2', 'subtitle', 'quote'],
    layerOrder: ['background', 'glow', 'subject', 'headline', 'subheadline', 'quote', 'name', 'category', 'decorative', 'logo'],
    layerDefaults: {
      background: { visible: true, locked: false },
      glow: { visible: true, locked: false },
      subject: { visible: true, locked: false },
      headline: { visible: true, locked: false },
      subheadline: { visible: true, locked: false },
      quote: { visible: true, locked: false },
      name: { visible: true, locked: false },
      category: { visible: true, locked: false },
      decorative: { visible: true, locked: false },
      logo: { visible: true, locked: false },
    },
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
      subjectOpacity: 100,
    },
    textRules: {
      headlineColor: '#ffffff',
      headlineTransform: 'none',
      headlineTextShadow: 20,
      subheadlineTransform: 'none',
      quoteTransform: 'none',
    },
    logoStyle: {
      logoSize: 8,
      logoOpacity: 80,
      logoAlign: 'left',
      logoBottom: true,
    },
    decorativeStyle: {
      decorativeStyle: 'horizontal',
      decorativeColor: '#f97316',
      decorativeOpacity: 40,
      decorativeThickness: 2,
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
    safeAreaSettings: { outerMargin: 5, titleSafeZone: 40, quoteSafeZone: 12, logoSafeZone: 8, subjectSafeZone: 60 },
    supportedFields: ['name', 'titleLine1', 'titleLine2', 'subtitle', 'quote'],
    layerOrder: ['background', 'glow', 'subject', 'headline', 'subheadline', 'quote', 'name', 'category', 'decorative', 'logo'],
    layerDefaults: {
      background: { visible: true, locked: false },
      glow: { visible: true, locked: false },
      subject: { visible: true, locked: false },
      headline: { visible: true, locked: false },
      subheadline: { visible: true, locked: false },
      quote: { visible: true, locked: false },
      name: { visible: true, locked: false },
      category: { visible: true, locked: false },
      decorative: { visible: true, locked: false },
      logo: { visible: true, locked: false },
    },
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
      subjectOpacity: 100,
    },
    textRules: {
      headlineColor: '#ffffff',
      headlineTransform: 'uppercase',
      headlineTextShadow: 30,
      subheadlineTransform: 'uppercase',
      quoteTransform: 'none',
    },
    logoStyle: {
      logoSize: 7,
      logoOpacity: 70,
      logoAlign: 'left',
      logoBottom: true,
    },
    decorativeStyle: {
      decorativeStyle: 'vertical',
      decorativeColor: '#dc2626',
      decorativeOpacity: 50,
      decorativeThickness: 3,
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
    safeAreaSettings: { outerMargin: 5, titleSafeZone: 40, quoteSafeZone: 12, logoSafeZone: 8, subjectSafeZone: 60 },
    supportedFields: ['name', 'titleLine1', 'titleLine2', 'subtitle', 'quote'],
    layerOrder: ['background', 'glow', 'subject', 'headline', 'subheadline', 'quote', 'name', 'category', 'decorative', 'logo'],
    layerDefaults: {
      background: { visible: true, locked: false },
      glow: { visible: true, locked: false },
      subject: { visible: true, locked: false },
      headline: { visible: true, locked: false },
      subheadline: { visible: true, locked: false },
      quote: { visible: true, locked: false },
      name: { visible: true, locked: false },
      category: { visible: true, locked: false },
      decorative: { visible: true, locked: false },
      logo: { visible: true, locked: false },
    },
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
      subjectOpacity: 100,
    },
    textRules: {
      headlineColor: '#ffffff',
      headlineTransform: 'none',
      headlineTextShadow: 10,
      subheadlineTransform: 'none',
      quoteTransform: 'none',
    },
    logoStyle: {
      logoSize: 9,
      logoOpacity: 85,
      logoAlign: 'center',
      logoBottom: true,
    },
    decorativeStyle: {
      decorativeStyle: 'divider',
      decorativeColor: '#facc15',
      decorativeOpacity: 30,
      decorativeThickness: 1,
    },
  },
];

// ─── Helper: get template by id ──────────────────────────────────────────────

export function getTemplate(id: string): CoverTemplate | undefined {
  return TEMPLATES.find(t => t.id === id);
}

// ─── Helper: apply template defaults to design ────────────────────────────────

export function applyTemplate(template: CoverTemplate): Partial<DesignFields> & { layers: Record<LayerId, LayerState> } {
  return {
    ...template.defaults,
    ...template.backgroundStyle,
    ...template.subjectStyle,
    ...template.textRules,
    ...template.logoStyle,
    ...template.decorativeStyle,
    layers: { ...(template.layerDefaults as Record<LayerId, LayerState>) },
  };
}
