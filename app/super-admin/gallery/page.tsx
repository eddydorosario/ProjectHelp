'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useSuperAdminOrg } from '@/components/super-admin/SuperAdminOrgContext';
import { Eye, EyeOff, Images } from 'lucide-react';

export default function SuperAdminGallery() {
  const { selectedOrg, organizations } = useSuperAdminOrg();
  const [albums, setAlbums] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const orgData = organizations.find(o => o.id === selectedOrg);

  const load = useCallback(async () => {
    if (!selectedOrg) return;
    setLoading(true);
    const { data } = await supabase
      .from('gallery_albums')
      .select('id, title, slug, published, created_at')
      .eq('organization_id', selectedOrg)
      .order('created_at', { ascending: false });
    setAlbums(data ?? []);
    setLoading(false);
  }, [selectedOrg]);

  useEffect(() => { load(); }, [load]);

  const handleTogglePublish = async (album: any) => {
    if (!selectedOrg) return;
    const newVal = !album.published;
    setAlbums(prev => prev.map(a => a.id === album.id ? { ...a, published: newVal } : a));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('gallery_albums') as any)
      .update({ published: newVal })
      .eq('id', album.id)
      .eq('organization_id', selectedOrg);
  };

  if (!selectedOrg) {
    return <div className="px-5 sm:px-8 py-8"><p className="text-white/30 font-body text-sm">Select an organization from the overview first.</p></div>;
  }

  return (
    <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-4xl">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="font-heading font-bold text-white text-2xl sm:text-3xl tracking-tight mb-1">Gallery</h1>
        <p className="text-white/38 font-body text-sm">{orgData?.name} · {selectedOrg}</p>
      </motion.div>

      {loading ? (
        <p className="text-white/30 font-body text-sm">Loading…</p>
      ) : albums.length === 0 ? (
        <p className="text-white/30 font-body text-sm">No gallery albums found for this organization.</p>
      ) : (
        <div className="space-y-2">
          {albums.map(album => (
            <div key={album.id} className="flex items-center justify-between rounded-xl border border-white/6 bg-white/[0.02] px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-white/80 font-body text-sm font-medium truncate">{album.title}</p>
                <p className="text-white/30 font-body text-xs mt-0.5">
                  {new Date(album.created_at).toLocaleDateString('en-GB')}
                </p>
              </div>
              <button
                onClick={() => handleTogglePublish(album)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-body transition-colors flex-shrink-0 ${
                  album.published ? 'text-emerald-400 bg-emerald-500/10' : 'text-white/40 bg-white/[0.03]'
                }`}
              >
                {album.published ? <><Eye className="w-3 h-3 inline mr-1" />Published</> : <><EyeOff className="w-3 h-3 inline mr-1" />Draft</>}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
