'use client';

import { useState, useEffect } from 'react';
import { supabase } from './supabase';

export interface SiteModule {
  id: string;
  slug: string;
  label: string;
  enabled: boolean;
  updated_at: string;
}

export type ModuleSlug =
  | 'hidden_battles'
  | 'video_verhalen'
  | 'dagelijkse_steun'
  | 'help_wall'
  | 'workshops'
  | 'live'
  | 'samen_verder'
  | 'help_tips';

// Fallback defaults — used when DB hasn't loaded yet
const DEFAULTS: Record<ModuleSlug, boolean> = {
  hidden_battles:   true,
  video_verhalen:   true,
  dagelijkse_steun: true,
  help_wall:        false,
  workshops:        true,
  live:             false,
  samen_verder:     false,
  help_tips:        true,
};

export function useSiteModules() {
  const [modules, setModules] = useState<Record<string, boolean>>(DEFAULTS);
  const [raw, setRaw] = useState<SiteModule[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase.from('site_modules') as any).select('*').order('slug');
    if (data) {
      const map: Record<string, boolean> = { ...DEFAULTS };
      for (const m of data as SiteModule[]) {
        map[m.slug] = m.enabled;
      }
      setModules(map);
      setRaw(data as SiteModule[]);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const toggle = async (slug: string, enabled: boolean) => {
    // Optimistic
    setModules(prev => ({ ...prev, [slug]: enabled }));
    setRaw(prev => prev.map(m => m.slug === slug ? { ...m, enabled } : m));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('site_modules') as any)
      .update({ enabled })
      .eq('slug', slug);
    if (error) {
      // Roll back
      setModules(prev => ({ ...prev, [slug]: !enabled }));
      setRaw(prev => prev.map(m => m.slug === slug ? { ...m, enabled: !enabled } : m));
      return false;
    }
    return true;
  };

  const isEnabled = (slug: ModuleSlug | string) => modules[slug] ?? false;

  return { modules, raw, loading, toggle, isEnabled, reload: load };
}
