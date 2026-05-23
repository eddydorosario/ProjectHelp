'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save } from 'lucide-react';
import IdeAdminShell from '@/components/ide/admin/IdeAdminShell';
import { AdminPageHeader, TogglePill, FormField, AdminInput, AdminBtn } from '@/components/ide/admin/IdeAdminUI';
import {
  type IdeSettings, DEFAULT_SETTINGS, loadOrDefault, persist, STORE_KEYS,
} from '@/components/ide/admin/ide-admin-store';

const GLOW_PRESETS = ['#62acff', '#FFD700', '#EF4444', '#22D3EE', '#EC4899', '#A78BFA', '#22c55e'];

export default function SettingsPage() {
  const [settings, setSettings] = useState<IdeSettings>(DEFAULT_SETTINGS);
  const [saved, setSaved]       = useState(false);

  useEffect(() => {
    setSettings(loadOrDefault(STORE_KEYS.settings, DEFAULT_SETTINGS));
  }, []);

  function set<K extends keyof IdeSettings>(key: K, value: IdeSettings[K]) {
    setSettings(s => ({ ...s, [key]: value }));
  }

  function handleSave() {
    persist(STORE_KEYS.settings, settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  }

  return (
    <IdeAdminShell>
      <div className="ide-adm-page">
        <AdminPageHeader
          title="Instellingen"
          sub="Globale IDE platform instellingen"
          action={
            <AdminBtn variant="primary" onClick={handleSave}>
              <Save className="w-4 h-4 inline mr-1.5" />
              {saved ? '✓ Opgeslagen' : 'Opslaan'}
            </AdminBtn>
          }
        />

        <div className="ide-adm-settings-grid">
          {/* Timers */}
          <motion.div
            className="ide-adm-card"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.45 }}
          >
            <h2 className="ide-adm-card-title">Tijdsinstellingen</h2>

            <FormField label={`Auto-reset timer: ${settings.autoResetTimer}s`}>
              <input
                type="range"
                min={15} max={120} step={5}
                value={settings.autoResetTimer}
                onChange={e => set('autoResetTimer', Number(e.target.value))}
                className="ide-adm-slider"
              />
              <div className="ide-adm-slider-labels"><span>15s</span><span>120s</span></div>
            </FormField>

            <FormField label={`Idle timeout (attract mode): ${settings.idleTimeout}s`}>
              <input
                type="range"
                min={30} max={180} step={10}
                value={settings.idleTimeout}
                onChange={e => set('idleTimeout', Number(e.target.value))}
                className="ide-adm-slider"
              />
              <div className="ide-adm-slider-labels"><span>30s</span><span>180s</span></div>
            </FormField>
          </motion.div>

          {/* Appearance */}
          <motion.div
            className="ide-adm-card"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.45 }}
          >
            <h2 className="ide-adm-card-title">Uiterlijk</h2>

            <FormField label="Standaard glow kleur">
              <div className="ide-adm-color-row">
                {GLOW_PRESETS.map(c => (
                  <button
                    key={c}
                    className="ide-adm-color-swatch"
                    style={{ background: c, outline: settings.defaultGlowColor === c ? `2px solid ${c}` : 'none', outlineOffset: 2 }}
                    onClick={() => set('defaultGlowColor', c)}
                    title={c}
                  />
                ))}
                <AdminInput
                  type="color"
                  value={settings.defaultGlowColor}
                  onChange={e => set('defaultGlowColor', e.target.value)}
                  style={{ width: 36, height: 36, padding: 2, borderRadius: 8, cursor: 'pointer' }}
                />
              </div>
              <div className="ide-adm-color-preview" style={{ background: `${settings.defaultGlowColor}22`, borderColor: `${settings.defaultGlowColor}44` }}>
                <div className="ide-adm-color-preview-dot" style={{ background: settings.defaultGlowColor }} />
                <span style={{ color: settings.defaultGlowColor }}>{settings.defaultGlowColor}</span>
              </div>
            </FormField>

            <div className="ide-adm-settings-toggle-row">
              <div>
                <div className="ide-adm-settings-toggle-label">Logo weergeven</div>
                <div className="ide-adm-settings-toggle-sub">IDE logo zichtbaar in de ervaring</div>
              </div>
              <TogglePill active={settings.showLogo} onChange={v => set('showLogo', v)} />
            </div>
          </motion.div>

          {/* Modes */}
          <motion.div
            className="ide-adm-card"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.26, duration: 0.45 }}
          >
            <h2 className="ide-adm-card-title">Modi</h2>

            <div className="ide-adm-settings-toggle-row">
              <div>
                <div className="ide-adm-settings-toggle-label">Attract mode</div>
                <div className="ide-adm-settings-toggle-sub">Cinematic scherm bij inactiviteit</div>
              </div>
              <TogglePill active={settings.attractModeEnabled} onChange={v => set('attractModeEnabled', v)} />
            </div>

            <div className="ide-adm-settings-toggle-row">
              <div>
                <div className="ide-adm-settings-toggle-label">Outreach modus standaard</div>
                <div className="ide-adm-settings-toggle-sub">Start altijd in outreach modus</div>
              </div>
              <TogglePill active={settings.outreachModeDefault} onChange={v => set('outreachModeDefault', v)} />
            </div>
          </motion.div>

          {/* Save confirmation */}
          {saved && (
            <motion.div
              className="ide-adm-save-toast"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
            >
              ✓ Instellingen opgeslagen
            </motion.div>
          )}
        </div>
      </div>
    </IdeAdminShell>
  );
}
