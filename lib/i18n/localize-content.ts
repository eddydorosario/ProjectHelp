// Localizes dashboard-managed content for the active locale.
//
// English rule (per project decision): untranslated entries are TEMPORARILY
// EXCLUDED from English pages — never shown with Dutch fallback text.
// Dutch pages always show everything.

import type { Locale } from '@/lib/i18n/config';
import type { Story, StorySection } from '@/lib/types';

export interface LocalizedStory {
  story: Story;
  complete: boolean; // full English translation present
}

function en<T>(locale: Locale, nl: T, enVal: T | null | undefined): T {
  if (locale !== 'en') return nl;
  const v = typeof enVal === 'string' ? enVal.trim() : enVal;
  return (v ? (v as T) : (null as unknown as T));
}

/** Trimmed English text or null. Null on Dutch locale. */
export function enText(locale: Locale, nl: string | null | undefined, enVal: string | null | undefined): string | null {
  if (locale !== 'en') return nl ?? null;
  const v = (enVal ?? '').trim();
  return v || null;
}

const ENGLISH_VIDEO_POSTERS: Record<string, string> = {
  'ik-wilde-erbij-horen': '/video-stories/luima-en.jpg',
  'van-toxic-liefde-naar-zelfwaarde': '/video-stories/naomy-en.jpg',
};

/** Story with all text fields localized. Returns null when untranslated on EN. */
export function localizeStory(locale: Locale, story: Story): Story | null {
  if (locale !== 'en') return story;

  const title = enText(locale, story.title, story.title_en);
  if (!title) return null; // untranslated → excluded from EN

  const sections = (story.story_sections ?? [])
    .map(sec => localizeSection(locale, sec))
    .filter((s): s is StorySection => s !== null);

  return {
    ...story,
    title,
    cover_image: story.format === 'video' ? (ENGLISH_VIDEO_POSTERS[story.slug] ?? story.cover_image) : story.cover_image,
    excerpt: enText(locale, story.excerpt, story.excerpt_en),
    video_intro: enText(locale, story.video_intro, story.video_intro_en),
    video_reflection: enText(locale, story.video_reflection, story.video_reflection_en),
    story_sections: sections,
  };
}

/** Section localized; returns null when its translatable content is missing on EN. */
export function localizeSection(locale: Locale, sec: StorySection): StorySection | null {
  if (locale !== 'en') return sec;

  // Image sections carry no translatable text — always shown.
  if (sec.section_type === 'image') return sec;

  // before_after: text lives in metadata; metadata rejects _en keys at DB level,
  // so English before/after text is translated on the fly from the known set.
  if (sec.section_type === 'before_after') {
    const before = sec.metadata?.before_text ?? '';
    const after = sec.metadata?.after_text ?? '';
    const beforeEn = BEFORE_AFTER_EN[before.trim()] ?? null;
    const afterEn = BEFORE_AFTER_EN[after.trim()] ?? null;
    if (!beforeEn && !afterEn) return null;
    return {
      ...sec,
      metadata: {
        ...sec.metadata,
        before_text: beforeEn ?? before,
        after_text: afterEn ?? after,
      },
    };
  }

  const content = enText(locale, sec.content, sec.content_en);
  if (!content) return null;
  return { ...sec, content };
}

// ─── On-the-fly before/after translations (keyed by the exact Dutch/Polish source) ──
export const BEFORE_AFTER_EN: Record<string, string> = {
  'VAN VERLEGENHEID': 'FROM EMBARRASSMENT',
  'NAAR ZELFVERTROUWEN': 'TO SELF-CONFIDENCE',
  'Somber • Alleen • Boos • Leeg': 'Low • Alone • Angry • Empty',
  'Hoop • Herstel • Kracht • Rust': 'Hope • Recovery • Strength • Calm',
  'Leegte • Onrust • Bezorgdheid • Slaaploosheid': 'Emptiness • Restlessness • Worry • Sleeplessness',
  'Vrede • Rust • Richting • Herstel': 'Peace • Calm • Direction • Recovery',
  '* Onzeker\n* Leeg van binnen\n* Afhankelijk van anderen\n* Alcoholgebruik\n* Drugsgebruik\n* Depressief\n* Op zoek naar liefde en acceptatie':
    '* Insecure\n* Empty inside\n* Dependent on others\n* Alcohol use\n* Drug use\n* Depressed\n* Looking for love and acceptance',
  '* Vrede van binnen\n* Zelfliefde\n* Vrijheid\n* Hoop\n* Emotionele stabiliteit\n* Gezonde keuzes\n* Geluk dat niet afhankelijk is van anderen':
    '* Peace inside\n* Self-love\n* Freedom\n* Hope\n* Emotional stability\n* Healthy choices\n* Happiness that does not depend on others',
  'Przed projektem MegaHelp byłam samotna, smutna i pusta': 'Before MegaHelp I was lonely, sad and empty',
  'Teraz jestem otoczona prawdziwymi przyjaciółmi, a moja radość pochodzi z wnętrza, a nie ze sztucznego świata':
    'Now I am surrounded by true friends, and my joy comes from within, not from an artificial world',
};

// ─── Category labels ─────────────────────────────────────────────────────────
export const CATEGORY_LABELS_EN: Record<string, string> = {
  stress: 'Stress',
  loneliness: 'Loneliness',
  identity: 'Identity',
  pressure: 'Pressure',
  discipline: 'Discipline',
  hope: 'Hope',
  family: 'Home',
  social_media: 'Social media',
  growth: 'Growth',
};
