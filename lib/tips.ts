// Shared HELP Tips content-type + status types and helpers.
// One system for all five content types (tip, exercise, challenge,
// video, insight) — no five separate technical systems.

import type { LucideIcon } from 'lucide-react';
import {
  Lightbulb, Activity, Flag, Video, BookOpen,
  Wind, Brain, Sun, Users, Target, Smartphone, Heart, Sparkles, UsersRound,
  Clock,
} from 'lucide-react';

export type TipContentType = 'tip' | 'exercise' | 'challenge' | 'video' | 'insight';
export type TipStatus = 'draft' | 'published' | 'hidden' | 'archived';
export type TipExerciseKind = 'breathing' | 'reflection' | 'challenge';

export interface TipTopic {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  intro_text: string;
  icon: string;
  accent_color: string;
  sort_order: number;
  status: TipStatus;
  help_note: string | null;
  created_at: string;
  updated_at: string;
}

export interface TipContent {
  id: string;
  topic_id: string;
  slug: string;
  title: string;
  content_type: TipContentType;
  short_description: string;
  full_content: string;
  practical_steps: string[];
  why_it_helps: string;
  duration_minutes: number | null;
  reflection_question: string | null;
  image_url: string | null;
  video_url: string | null;
  exercise_kind: TipExerciseKind | null;
  related_content: string[];
  source_name: string | null;
  source_url: string | null;
  reviewed_at: string | null;
  status: TipStatus;
  featured: boolean;
  sort_order: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  // Joined from tip_topics (public list queries)
  topic?: TipTopic;
}

export const TIP_CONTENT_TYPES: {
  value: TipContentType;
  labelKey: string;
  fallback: string;
  icon: LucideIcon;
  color: string;
}[] = [
  { value: 'tip',       labelKey: 'tips.typeTip',       fallback: 'HELP Tip',        icon: Lightbulb,  color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
  { value: 'exercise',  labelKey: 'tips.typeExercise',  fallback: 'Oefening',        icon: Activity,   color: 'text-ocean-400 bg-ocean-500/10 border-ocean-500/20' },
  { value: 'challenge', labelKey: 'tips.typeChallenge', fallback: 'Challenge',       icon: Flag,       color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' },
  { value: 'video',     labelKey: 'tips.typeVideo',     fallback: 'HELP in 30 sec',  icon: Video,      color: 'text-ember-400 bg-ember-500/10 border-ember-500/20' },
  { value: 'insight',   labelKey: 'tips.typeInsight',   fallback: 'Inzicht',         icon: BookOpen,   color: 'text-help-600 bg-help-500/10 border-help-500/20' },
];

export function tipTypeMeta(type: string) {
  return TIP_CONTENT_TYPES.find(t => t.value === type) ?? TIP_CONTENT_TYPES[0];
}

export const TIP_TOPIC_ICONS: Record<string, LucideIcon> = {
  wind: Wind,
  brain: Brain,
  sun: Sun,
  users: Users,
  target: Target,
  smartphone: Smartphone,
  heart: Heart,
  sparkles: Sparkles,
  'users-round': UsersRound,
};

export const TIP_ACCENT_CLASSES: Record<string, { text: string; bg: string; border: string; glow: string }> = {
  ocean: { text: 'text-ocean-400',   bg: 'bg-ocean-500/8',   border: 'border-ocean-500/20',  glow: 'shadow-[0_0_40px_rgba(59,130,246,0.08)]' },
  ember: { text: 'text-ember-400',   bg: 'bg-ember-500/8',   border: 'border-ember-500/20',  glow: 'shadow-[0_0_40px_rgba(249,115,22,0.08)]' },
  help:  { text: 'text-help-600',    bg: 'bg-help-500/8',    border: 'border-help-500/20',   glow: 'shadow-[0_0_40px_rgba(255,209,0,0.06)]' },
};

export function tipAccent(accent: string) {
  return TIP_ACCENT_CLASSES[accent] ?? TIP_ACCENT_CLASSES.ocean;
}

export const TIP_STATUS_OPTIONS: { value: TipStatus; labelKey: string; fallback: string }[] = [
  { value: 'draft',     labelKey: 'tips.statusDraft',     fallback: 'Concept' },
  { value: 'published', labelKey: 'tips.statusPublished', fallback: 'Gepubliceerd' },
  { value: 'hidden',    labelKey: 'tips.statusHidden',    fallback: 'Verborgen' },
  { value: 'archived',  labelKey: 'tips.statusArchived',  fallback: 'Gearchiveerd' },
];

export const TIP_EXERCISE_KINDS: { value: TipExerciseKind; labelKey: string; fallback: string }[] = [
  { value: 'breathing',  labelKey: 'tips.exerciseBreathing',  fallback: 'Ademhalingsoefening' },
  { value: 'reflection', labelKey: 'tips.exerciseReflection', fallback: 'Reflectieoefening' },
  { value: 'challenge',  labelKey: 'tips.exerciseChallenge',  fallback: 'Dagelijkse uitdaging' },
];

export function tipDurationLabel(minutes: number | null): string | null {
  if (minutes === null || minutes === undefined) return null;
  if (minutes >= 1440 * 2) return `${Math.round(minutes / 1440)} dagen`;
  if (minutes >= 1440) return '1 dag';
  if (minutes >= 60) return `${Math.round(minutes / 60)} uur`;
  return `${minutes} min`;
}

export { Clock };
