'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers } from 'lucide-react';
import IdeAdminShell from '@/components/ide/admin/IdeAdminShell';
import { AdminPageHeader, TogglePill, Badge } from '@/components/ide/admin/IdeAdminUI';
import {
  type IdeFrame, DEFAULT_FRAMES, loadOrDefault, persist, STORE_KEYS,
} from '@/components/ide/admin/ide-admin-store';

const CATEGORY_META = {
  camera: { label: 'Camera overlay', color: '#22D3EE' },
  story:  { label: 'Story kaart',    color: '#EC4899' },
  event:  { label: 'Evenement',      color: '#FFD700' },
};

const FRAME_PREVIEWS: Record<string, { bg: string; accent: string; desc: string }> = {
  'Warm Glow':   { bg: 'radial-gradient(ellipse 90% 70% at 50% 100%, #EC489922 0%, #04060a 65%)', accent: '#EC4899', desc: 'Zachte glow onderaan' },
  'Urban Neon':  { bg: 'linear-gradient(135deg, #04060a 60%, #22D3EE18)', accent: '#22D3EE', desc: 'Neon rand accenten' },
  'Cinematic':   { bg: 'linear-gradient(180deg, #000 12%, #04060a 28%, #04060a 72%, #000 88%)', accent: '#ffffff', desc: 'Letterbox stijl' },
  'Celebration': { bg: 'radial-gradient(ellipse 80% 60% at 50% 40%, #FFD70020 0%, #04060a 65%)', accent: '#FFD700', desc: 'Festieve burst' },
  'Calm Mood':   { bg: 'radial-gradient(ellipse 60% 60% at 50% 50%, transparent 35%, rgba(0,0,0,0.65) 100%)', accent: '#6B9FD4', desc: 'Diepe vignette' },
  'Story A':     { bg: 'radial-gradient(ellipse 70% 50% at 50% 60%, #FFD70030 0%, #04060a 70%)', accent: '#FFD700', desc: 'Particles + glow' },
  'Story B':     { bg: 'linear-gradient(180deg, #04060a 0%, #EC489918 65%, #04060a 100%)', accent: '#EC4899', desc: 'Giant quote mark' },
  'Story C':     { bg: 'radial-gradient(ellipse 100% 80% at 50% 50%, #22D3EE22 0%, #04060a 70%)', accent: '#22D3EE', desc: 'Centered pill' },
};

export default function FramesPage() {
  const [frames, setFrames]   = useState<IdeFrame[]>([]);
  const [filter, setFilter]   = useState<'all' | 'camera' | 'story' | 'event'>('all');

  useEffect(() => {
    setFrames(loadOrDefault(STORE_KEYS.frames, DEFAULT_FRAMES));
  }, []);

  function save(list: IdeFrame[]) {
    setFrames(list);
    persist(STORE_KEYS.frames, list);
  }

  function toggleActive(id: string) {
    save(frames.map(f => f.id === id ? { ...f, active: !f.active } : f));
  }

  const filtered = filter === 'all' ? frames : frames.filter(f => f.category === filter);
  const catMeta = CATEGORY_META;

  return (
    <IdeAdminShell>
      <div className="ide-adm-page">
        <AdminPageHeader
          title="IDE Frames"
          sub={`${frames.filter(f => f.active).length} actief · ${frames.length} totaal`}
        />

        {/* Category filter tabs */}
        <div className="ide-adm-tab-row">
          {(['all', 'camera', 'story', 'event'] as const).map(cat => (
            <button
              key={cat}
              className={`ide-adm-tab${filter === cat ? ' ide-adm-tab-active' : ''}`}
              onClick={() => setFilter(cat)}
            >
              {cat === 'all' ? 'Alle' : catMeta[cat]?.label ?? cat}
            </button>
          ))}
        </div>

        {/* Frames grid */}
        <div className="ide-adm-frames-grid">
          <AnimatePresence>
            {filtered.map(frame => {
              const prev = FRAME_PREVIEWS[frame.name];
              const cat  = catMeta[frame.category];
              return (
                <motion.div
                  key={frame.id}
                  className={`ide-adm-frame-card${!frame.active ? ' ide-adm-frame-card-inactive' : ''}`}
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* Visual preview */}
                  <div
                    className="ide-adm-frame-preview"
                    style={{ background: prev?.bg ?? '#0a0e1a' }}
                  >
                    {/* Simulated person silhouette */}
                    <div className="ide-adm-frame-silhouette">
                      <div className="ide-adm-frame-head" style={{ background: `${prev?.accent ?? '#62acff'}33` }} />
                      <div className="ide-adm-frame-body" style={{ background: `${prev?.accent ?? '#62acff'}20` }} />
                    </div>
                    {/* Frame label overlay */}
                    <div className="ide-adm-frame-overlay-label" style={{ color: prev?.accent ?? '#62acff', borderColor: `${prev?.accent ?? '#62acff'}44`, background: `${prev?.accent ?? '#62acff'}14` }}>
                      {frame.name}
                    </div>
                    {!frame.active && <div className="ide-adm-frame-inactive-overlay">Inactief</div>}
                  </div>

                  {/* Info row */}
                  <div className="ide-adm-frame-info">
                    <div>
                      <div className="ide-adm-frame-name">{frame.name}</div>
                      {prev && <div className="ide-adm-frame-desc">{prev.desc}</div>}
                      <Badge label={cat?.label ?? frame.category} color={cat?.color ?? '#62acff'} />
                    </div>
                    <TogglePill active={frame.active} onChange={() => toggleActive(frame.id)} />
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {filtered.length === 0 && (
          <div className="ide-adm-empty">
            <Layers className="w-8 h-8 opacity-20 mx-auto mb-2" />
            Geen frames gevonden.
          </div>
        )}
      </div>
    </IdeAdminShell>
  );
}
