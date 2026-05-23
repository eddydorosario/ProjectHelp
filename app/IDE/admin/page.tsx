'use client';

import { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import IdeAdminShell from '@/components/ide/admin/IdeAdminShell';
import { AdminPageHeader, StatCard, EMOTION_META } from '@/components/ide/admin/IdeAdminUI';
import {
  DEFAULT_MESSAGES, DEFAULT_BACKGROUNDS, DEFAULT_FRAMES, DEFAULT_TEAM_MEMBERS,
  loadOrDefault, STORE_KEYS,
} from '@/components/ide/admin/ide-admin-store';
import { createClient } from '@supabase/supabase-js';

const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

interface IdeEvent {
  id: string;
  name: string;
  city: string;
  glow_color: string;
  active: boolean;
}

const stagger = {
  container: { animate: { transition: { staggerChildren: 0.07 } } },
  item: {
    initial: { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' as const } },
  },
};

export default function IdeAdminDashboard() {
  const messages    = loadOrDefault(STORE_KEYS.messages,    DEFAULT_MESSAGES);
  const backgrounds = loadOrDefault(STORE_KEYS.backgrounds, DEFAULT_BACKGROUNDS);
  const frames      = loadOrDefault(STORE_KEYS.frames,      DEFAULT_FRAMES);
  const team        = loadOrDefault(STORE_KEYS.team,        DEFAULT_TEAM_MEMBERS);

  const [events, setEvents] = useState<IdeEvent[]>([]);

  useEffect(() => {
    db
      .from('ide_events')
      .select('id, name, city, glow_color, active')
      .order('created_at', { ascending: false })
      .then(({ data }) => setEvents(data ?? []));
  }, []);

  const stats = [
    { label: 'Actieve berichten',   value: messages.filter(m => m.active).length,    glow: '#EC4899', icon: '💬' },
    { label: 'Achtergronden',       value: backgrounds.filter(b => b.active).length,  glow: '#22D3EE', icon: '🌆' },
    { label: 'Actieve evenementen', value: events.filter(e => e.active).length,       glow: '#FFD700', icon: '⚡' },
    { label: 'IDE Frames',          value: frames.filter(f => f.active).length,       glow: '#EF4444', icon: '🎨' },
    { label: 'Team leden',          value: team.filter(t => t.active).length,         glow: '#62acff', icon: '👥' },
    { label: 'Totaal berichten',    value: messages.length,                           glow: '#A78BFA', icon: '📝' },
  ];

  const emotionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    messages.forEach(m => { counts[m.emotionKey] = (counts[m.emotionKey] || 0) + 1; });
    return counts;
  }, [messages]);

  const recent = [...messages].reverse().slice(0, 5);

  return (
    <IdeAdminShell>
      <div className="ide-adm-page">
        <AdminPageHeader
          title="Dashboard"
          sub="Overzicht van het IDE Outreach Platform"
        />

        {/* Stats grid */}
        <motion.div
          className="ide-adm-stats-grid"
          variants={stagger.container}
          initial="initial"
          animate="animate"
        >
          {stats.map(s => (
            <motion.div key={s.label} variants={stagger.item}>
              <StatCard {...s} />
            </motion.div>
          ))}
        </motion.div>

        <div className="ide-adm-two-col">
          {/* Emotion distribution */}
          <motion.div
            className="ide-adm-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <h2 className="ide-adm-card-title">Berichten per emotie</h2>
            <div className="ide-adm-emotion-list">
              {Object.entries(EMOTION_META).map(([key, meta]) => {
                const count = emotionCounts[key] || 0;
                const total = messages.length || 1;
                const pct   = Math.round((count / total) * 100);
                return (
                  <div key={key} className="ide-adm-emotion-row">
                    <span className="ide-adm-emotion-emoji">{meta.emoji}</span>
                    <div className="ide-adm-emotion-info">
                      <div className="ide-adm-emotion-label-row">
                        <span className="ide-adm-emotion-name">{meta.label}</span>
                        <span className="ide-adm-emotion-count">{count}</span>
                      </div>
                      <div className="ide-adm-emotion-bar-track">
                        <motion.div
                          className="ide-adm-emotion-bar-fill"
                          style={{ background: meta.glow }}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: pct / 100 }}
                          transition={{ delay: 0.4 + Object.keys(EMOTION_META).indexOf(key) * 0.05, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Recent messages */}
          <motion.div
            className="ide-adm-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.38, duration: 0.5 }}
          >
            <h2 className="ide-adm-card-title">Recente berichten</h2>
            <div className="ide-adm-recent-list">
              {recent.map(msg => {
                const meta = EMOTION_META[msg.emotionKey];
                return (
                  <div key={msg.id} className="ide-adm-recent-item">
                    <span className="ide-adm-recent-emoji">{meta?.emoji ?? '💬'}</span>
                    <div className="ide-adm-recent-text">
                      <p className="ide-adm-recent-msg">"{msg.text}"</p>
                      <span className="ide-adm-recent-meta">{meta?.label ?? msg.emotionKey} · {msg.active ? 'Actief' : 'Inactief'}</span>
                    </div>
                    <div
                      className="ide-adm-recent-dot"
                      style={{ background: msg.active ? '#22d3ee' : 'rgba(168,196,255,0.2)' }}
                    />
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* Active events */}
        <motion.div
          className="ide-adm-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.46, duration: 0.5 }}
        >
          <h2 className="ide-adm-card-title">Actieve evenementen</h2>
          <div className="ide-adm-event-chips">
            {events.filter(e => e.active).map(ev => (
              <div
                key={ev.id}
                className="ide-adm-event-chip"
                style={{ borderColor: `${ev.glow_color}44`, background: `${ev.glow_color}12`, boxShadow: `0 0 18px ${ev.glow_color}14` }}
              >
                <div className="ide-adm-event-chip-dot" style={{ background: ev.glow_color }} />
                <span className="ide-adm-event-chip-name">{ev.name}</span>
                <span className="ide-adm-event-chip-city">{ev.city}</span>
              </div>
            ))}
            {events.filter(e => e.active).length === 0 && (
              <p className="ide-adm-empty">Geen actieve evenementen.</p>
            )}
          </div>
        </motion.div>
      </div>
    </IdeAdminShell>
  );
}
