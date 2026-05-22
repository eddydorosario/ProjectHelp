'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export interface EventTheme {
  id: string;
  name: string;
  glow: string;
  label: string;
}

export const EVENT_THEMES: EventTheme[] = [
  { id: 'default',    name: 'IDE Outreach',        glow: '#62acff', label: '💙' },
  { id: 'megahelp',   name: 'MegaHelp',            glow: '#FFD700', label: '⚡' },
  { id: 'amsterdam',  name: 'Amsterdam Outreach',   glow: '#EF4444', label: '🌆' },
  { id: 'school',     name: 'School Event',         glow: '#22D3EE', label: '📚' },
  { id: 'workshop',   name: 'Workshop Day',         glow: '#EC4899', label: '✨' },
];

interface OutreachHUDProps {
  staff: { name: string; city: string; team: string; event: string } | null;
  theme: EventTheme;
  onThemeChange: (theme: EventTheme) => void;
}

export default function OutreachHUD({ staff, theme, onThemeChange }: OutreachHUDProps) {
  const [expanded, setExpanded] = useState(false);

  if (!staff) return null;

  const displayName = staff.event || `${staff.city} Outreach`;

  return (
    <div className="ide-hud-root">
      {/* Collapsed pill */}
      <motion.button
        className="ide-hud-pill"
        style={{ borderColor: `${theme.glow}44`, background: `rgba(4,6,10,0.72)` }}
        onClick={() => setExpanded(v => !v)}
        whileTap={{ scale: 0.96 }}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.4 }}
      >
        <span className="ide-hud-dot" style={{ background: theme.glow }} />
        <span className="ide-hud-label" style={{ color: `rgba(235,243,255,0.72)` }}>
          {theme.label} {displayName}
        </span>
      </motion.button>

      {/* Expanded panel */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            className="ide-hud-panel"
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="ide-hud-info">
              <span className="ide-hud-info-row">
                <span className="ide-hud-info-key">Medewerker</span>
                <span className="ide-hud-info-val">{staff.name}</span>
              </span>
              <span className="ide-hud-info-row">
                <span className="ide-hud-info-key">Stad</span>
                <span className="ide-hud-info-val">{staff.city}</span>
              </span>
              <span className="ide-hud-info-row">
                <span className="ide-hud-info-key">Team</span>
                <span className="ide-hud-info-val">{staff.team}</span>
              </span>
              {staff.event && (
                <span className="ide-hud-info-row">
                  <span className="ide-hud-info-key">Evenement</span>
                  <span className="ide-hud-info-val">{staff.event}</span>
                </span>
              )}
            </div>

            <div className="ide-hud-divider" />

            <p className="ide-hud-theme-label">Evenement thema</p>
            <div className="ide-hud-themes">
              {EVENT_THEMES.map(t => (
                <button
                  key={t.id}
                  className="ide-hud-theme-btn"
                  style={{
                    borderColor: t.id === theme.id ? t.glow : 'rgba(168,196,255,0.15)',
                    background:  t.id === theme.id ? `${t.glow}18` : 'rgba(255,255,255,0.04)',
                    color:       t.id === theme.id ? t.glow : 'rgba(168,196,255,0.55)',
                  }}
                  onClick={() => { onThemeChange(t); setExpanded(false); }}
                >
                  {t.label} {t.name}
                </button>
              ))}
            </div>

            <button className="ide-hud-close" onClick={() => setExpanded(false)}>
              Sluiten
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
