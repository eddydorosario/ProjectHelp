'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { getPublicOrgId } from '@/lib/org-context';
import { useLocale } from '@/lib/i18n/context';

export type HelpWallSpeed = 'slow' | 'normal' | 'fast' | 'custom';
export type HelpWallDensity = 'calm' | 'balanced' | 'full';
export type HelpWallStars = 'off' | 'subtle' | 'visible';

export interface HelpWallSettings {
  speed: HelpWallSpeed;
  speedCustom: number;
  density: HelpWallDensity;
  spawnInterval: number;
  stars: HelpWallStars;
}

export const DEFAULT_HELPWALL_SETTINGS: HelpWallSettings = {
  speed: 'normal',
  speedCustom: 30,
  density: 'balanced',
  spawnInterval: 4.5,
  stars: 'subtle',
};

function parseSettings(json: string | null | undefined): HelpWallSettings {
  if (!json) return { ...DEFAULT_HELPWALL_SETTINGS };
  try {
    const parsed = JSON.parse(json);
    return {
      speed: (parsed.speed as HelpWallSpeed) ?? 'normal',
      speedCustom: typeof parsed.speedCustom === 'number' ? parsed.speedCustom : 30,
      density: (parsed.density as HelpWallDensity) ?? 'balanced',
      spawnInterval: typeof parsed.spawnInterval === 'number' ? parsed.spawnInterval : 4.5,
      stars: (parsed.stars as HelpWallStars) ?? 'subtle',
    };
  } catch {
    return { ...DEFAULT_HELPWALL_SETTINGS };
  }
}

/** Public hook: reads helpwall_settings from website_content (anon-readable). */
export function useHelpWallSettings(): {
  settings: HelpWallSettings;
  loading: boolean;
} {
  const { locale } = useLocale();
  const [settings, setSettings] = useState<HelpWallSettings>(DEFAULT_HELPWALL_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data } = await (supabase.from('website_content') as any)
        .select('content')
        .eq('section_key', 'helpwall_settings')
        .eq('organization_id', getPublicOrgId(locale))
        .maybeSingle();
      if (!cancelled) {
        setSettings(parseSettings((data as { content?: string } | null)?.content));
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [locale]);

  return { settings, loading };
}

/** Admin hook: reads + updates helpwall_settings (requires authenticated session). */
export function useHelpWallSettingsAdmin(orgId?: string): {
  settings: HelpWallSettings;
  loading: boolean;
  saving: boolean;
  update: (next: HelpWallSettings) => Promise<boolean>;
} {
  const [settings, setSettings] = useState<HelpWallSettings>(DEFAULT_HELPWALL_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let q = (supabase.from('website_content') as any)
      .select('content')
      .eq('section_key', 'helpwall_settings');
    if (orgId) q = q.eq('organization_id', orgId);
    const { data } = await q.maybeSingle();
    setSettings(parseSettings((data as { content?: string } | null)?.content));
    setLoading(false);
  }, [orgId]);

  useEffect(() => { load(); }, [load]);

  const update = useCallback(async (next: HelpWallSettings): Promise<boolean> => {
    setSaving(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let q = (supabase.from('website_content') as any)
      .update({ content: JSON.stringify(next) })
      .eq('section_key', 'helpwall_settings');
    if (orgId) q = q.eq('organization_id', orgId);
    const { error } = await q;
    setSaving(false);
    if (error) return false;
    setSettings(next);
    return true;
  }, [orgId]);

  return { settings, loading, saving, update };
}

/** Maps a speed setting to a [min, max] duration range in seconds. */
export function speedToDurationRange(speed: HelpWallSpeed, custom: number): [number, number] {
  switch (speed) {
    case 'slow':   return [34, 46];
    case 'fast':   return [17, 25];
    case 'custom': {
      const c = Math.max(8, Math.min(120, custom));
      return [c - 4, c + 4];
    }
    default:      return [24, 34]; // normal
  }
}

/** Maps a density setting to desktop target card count. */
export function densityToDesktopCount(density: HelpWallDensity): number {
  switch (density) {
    case 'calm':     return 5;
    case 'full':     return 9;
    default:         return 7; // balanced
  }
}
