'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { CITIES, TEAMS } from './ide-data';

interface StaffSetupProps {
  onStart: (staff: { name: string; city: string; team: string; event: string }) => void;
}

export default function StaffSetup({ onStart }: StaffSetupProps) {
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [team, setTeam] = useState('');
  const [event, setEvent] = useState('');

  const canStart = name.trim() && city && team;

  return (
    <div className="ide-screen ide-setup-bg">
      {/* Animated glow orbs */}
      <div className="ide-orb ide-orb-1" />
      <div className="ide-orb ide-orb-2" />

      <motion.div
        initial={{ opacity: 0, y: 32 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="ide-card ide-setup-card"
      >
        {/* Header */}
        <div className="ide-setup-header">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="ide-logo-badge"
          >
            IDE 💙
          </motion.div>
          <p className="ide-setup-subtitle">Outreach setup</p>
        </div>

        {/* Fields */}
        <div className="ide-fields">
          <div className="ide-field">
            <label className="ide-label">Jouw naam</label>
            <input
              className="ide-input"
              type="text"
              placeholder="Naam medewerker"
              value={name}
              onChange={e => setName(e.target.value)}
              autoComplete="off"
            />
          </div>

          <div className="ide-field">
            <label className="ide-label">Stad</label>
            <select
              className="ide-input ide-select"
              value={city}
              onChange={e => setCity(e.target.value)}
            >
              <option value="">Kies een stad</option>
              {CITIES.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="ide-field">
            <label className="ide-label">Team</label>
            <select
              className="ide-input ide-select"
              value={team}
              onChange={e => setTeam(e.target.value)}
            >
              <option value="">Kies een team</option>
              {TEAMS.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="ide-field">
            <label className="ide-label">Evenement <span className="ide-optional">(optioneel)</span></label>
            <input
              className="ide-input"
              type="text"
              placeholder="Naam evenement"
              value={event}
              onChange={e => setEvent(e.target.value)}
              autoComplete="off"
            />
          </div>
        </div>

        {/* CTA */}
        <motion.button
          whileTap={{ scale: 0.96 }}
          whileHover={{ scale: 1.02 }}
          disabled={!canStart}
          onClick={() => onStart({ name: name.trim(), city, team, event: event.trim() })}
          className="ide-btn-primary"
        >
          Start IDE
        </motion.button>
      </motion.div>
    </div>
  );
}
