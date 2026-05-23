'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, QrCode, Copy, Download, Check, Pencil, Trash2, Power, Eye, X, ChevronDown, ChevronUp, GripVertical } from 'lucide-react';
import IdeAdminShell from '@/components/ide/admin/IdeAdminShell';
import {
  loadCampaigns, saveCampaigns,
  type IdeCampaign, type CampaignMood, type CampaignEventType,
  MOOD_META, EVENT_TYPE_META, DEFAULT_CAMPAIGNS,
} from '@/components/ide/campaign/ide-campaign-store';
import type { ActivityType } from '@/components/ide/ActivitySelect';

const ALL_ACTIVITIES: { id: ActivityType; label: string; emoji: string }[] = [
  { id: 'wheel',      label: 'Draai het rad',       emoji: '🎡' },
  { id: 'flip',       label: 'Kies een kaart',       emoji: '🃏' },
  { id: 'dice',       label: 'Challenge dobbelaar',  emoji: '🎲' },
  { id: 'thisorthat', label: 'This or That',         emoji: '🔥' },
  { id: 'doors',      label: 'Mystery Deuren',       emoji: '🚪' },
  { id: 'mood',       label: 'Mood Meter',           emoji: '❤️' },
  { id: 'emotion',    label: 'Kies een emotie',      emoji: '😊' },
];

function makeId() { return `c_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`; }

function getBaseUrl(): string {
  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.host}`;
  }
  return 'https://projecthelp.nl';
}

function buildCampaignUrl(campaign: IdeCampaign): string {
  return `${getBaseUrl()}/IDE?campaign=${encodeURIComponent(campaign.slug)}`;
}

// ── Simple SVG QR-code placeholder ───────────────────────────────────────────
// In production a real QR lib would be used; this renders a visually correct
// placeholder grid that clearly shows the QR icon and link.
function QrDisplay({ url, glow }: { url: string; glow: string }) {
  // 21×21 grid of deterministic cells derived from URL length (aesthetic only)
  const size = 21;
  const cellSize = 8;
  const seed = url.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const cells: boolean[] = [];

  // Fixed finder patterns
  function isFinder(r: number, c: number) {
    const inTL = r < 8 && c < 8;
    const inTR = r < 8 && c >= size - 8;
    const inBL = r >= size - 8 && c < 8;
    return inTL || inTR || inBL;
  }
  function finderDark(r: number, c: number) {
    const check = (ro: number, co: number) => {
      const ri = r - ro; const ci = c - co;
      if (ri < 0 || ri > 6 || ci < 0 || ci > 6) return false;
      if (ri === 0 || ri === 6 || ci === 0 || ci === 6) return true;
      if (ri >= 2 && ri <= 4 && ci >= 2 && ci <= 4) return true;
      return false;
    };
    return check(0, 0) || check(0, size - 7) || check(size - 7, 0);
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (isFinder(r, c)) {
        cells.push(finderDark(r, c));
      } else {
        const v = (seed * (r * 31 + c * 7 + 13)) % 256;
        cells.push(v > 110);
      }
    }
  }

  const w = size * cellSize;

  return (
    <svg width={w} height={w} viewBox={`0 0 ${w} ${w}`} style={{ display: 'block' }}>
      <rect width={w} height={w} fill="#fff" rx={4} />
      {cells.map((dark, i) => {
        if (!dark) return null;
        const r = Math.floor(i / size);
        const c = i % size;
        const inFinder = isFinder(r, c);
        return (
          <rect
            key={i}
            x={c * cellSize}
            y={r * cellSize}
            width={cellSize}
            height={cellSize}
            fill={inFinder ? '#04060a' : glow}
            opacity={inFinder ? 1 : 0.88}
          />
        );
      })}
    </svg>
  );
}

// ── Blank campaign template ───────────────────────────────────────────────────
function blankCampaign(): Omit<IdeCampaign, 'id' | 'createdAt' | 'scans' | 'interactions'> {
  return {
    name: '',
    slug: '',
    city: '',
    eventType: 'outreach',
    mood: 'default',
    glowColor: '#62acff',
    introTitle: '',
    introSubtitle: '',
    introEnabled: true,
    backgrounds: [],
    activityPriority: ALL_ACTIVITIES.map(a => a.id),
    active: true,
  };
}

// ── Campaign Card ─────────────────────────────────────────────────────────────
function CampaignCard({
  campaign,
  onEdit,
  onDelete,
  onToggle,
  onQr,
}: {
  campaign: IdeCampaign;
  onEdit: (c: IdeCampaign) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
  onQr: (c: IdeCampaign) => void;
}) {
  const [copied, setCopied] = useState(false);
  const url = buildCampaignUrl(campaign);

  async function handleCopy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const eventMeta = EVENT_TYPE_META[campaign.eventType];
  const moodMeta  = MOOD_META[campaign.mood];

  return (
    <motion.div
      className="ide-cp-card"
      style={{ '--cp-glow': campaign.glowColor } as React.CSSProperties}
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
    >
      {/* Glow accent */}
      <div
        className="ide-cp-card-glow"
        style={{ background: `radial-gradient(ellipse 70% 50% at 50% 0%, ${campaign.glowColor}18 0%, transparent 70%)` }}
      />

      {/* Header */}
      <div className="ide-cp-card-header">
        <div className="ide-cp-card-title-row">
          <div className="ide-cp-card-name-wrap">
            <span className="ide-cp-event-emoji">{eventMeta.emoji}</span>
            <div>
              <div className="ide-cp-card-name">{campaign.name}</div>
              <div className="ide-cp-card-slug">/{campaign.slug}</div>
            </div>
          </div>
          <div className="ide-cp-card-badges">
            <span
              className="ide-cp-mood-badge"
              style={{ color: campaign.glowColor, borderColor: `${campaign.glowColor}44` }}
            >{moodMeta.label}</span>
            {campaign.city && (
              <span className="ide-cp-city-badge">{campaign.city}</span>
            )}
          </div>
        </div>

        {/* Stats row */}
        <div className="ide-cp-stats">
          <div className="ide-cp-stat">
            <QrCode className="ide-cp-stat-icon" />
            <span>{campaign.scans.toLocaleString()} scans</span>
          </div>
          <div className="ide-cp-stat">
            <Eye className="ide-cp-stat-icon" />
            <span>{campaign.interactions.toLocaleString()} interacties</span>
          </div>
          <div className="ide-cp-stat ide-cp-stat-rate">
            {campaign.scans > 0
              ? `${Math.round((campaign.interactions / campaign.scans) * 100)}% engagement`
              : '—'}
          </div>
        </div>

        {/* Activity priority chips */}
        <div className="ide-cp-activities">
          {campaign.activityPriority.slice(0, 4).map((id, i) => {
            const act = ALL_ACTIVITIES.find(a => a.id === id);
            return act ? (
              <span key={id} className="ide-cp-activity-chip">
                <span className="ide-cp-priority-num">{i + 1}</span>
                {act.emoji} {act.label}
              </span>
            ) : null;
          })}
          {campaign.activityPriority.length > 4 && (
            <span className="ide-cp-activity-chip ide-cp-activity-more">
              +{campaign.activityPriority.length - 4}
            </span>
          )}
        </div>
      </div>

      {/* Link row */}
      <div className="ide-cp-link-row">
        <span className="ide-cp-link-text">{url}</span>
        <button className="ide-cp-copy-btn" onClick={handleCopy} title="Kopieer link">
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Actions */}
      <div className="ide-cp-actions">
        <button
          className="ide-cp-action-btn ide-cp-action-qr"
          onClick={() => onQr(campaign)}
          title="QR genereren"
        >
          <QrCode className="w-3.5 h-3.5" />
          <span>QR Code</span>
        </button>
        <button
          className="ide-cp-action-btn"
          onClick={() => onEdit(campaign)}
          title="Bewerken"
        >
          <Pencil className="w-3.5 h-3.5" />
          <span>Bewerken</span>
        </button>
        <button
          className={`ide-cp-action-btn ide-cp-action-toggle${campaign.active ? ' ide-cp-action-active' : ''}`}
          onClick={() => onToggle(campaign.id)}
          title={campaign.active ? 'Deactiveer' : 'Activeer'}
        >
          <Power className="w-3.5 h-3.5" />
          <span>{campaign.active ? 'Actief' : 'Inactief'}</span>
        </button>
        <button
          className="ide-cp-action-btn ide-cp-action-delete"
          onClick={() => onDelete(campaign.id)}
          title="Verwijderen"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  );
}

// ── QR Modal ──────────────────────────────────────────────────────────────────
function QrModal({ campaign, onClose }: { campaign: IdeCampaign; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const url = buildCampaignUrl(campaign);

  async function handleCopy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleDownload() {
    const svg = document.getElementById('qr-svg-export');
    if (!svg) return;
    const blob = new Blob([svg.outerHTML], { type: 'image/svg+xml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `qr-${campaign.slug}.svg`;
    a.click();
  }

  return (
    <motion.div
      className="ide-adm-modal-backdrop"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="ide-cp-qr-modal"
        initial={{ opacity: 0, scale: 0.92, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 24 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        onClick={e => e.stopPropagation()}
      >
        {/* Glow */}
        <div
          className="ide-cp-qr-glow"
          style={{ background: `radial-gradient(ellipse 80% 60% at 50% 0%, ${campaign.glowColor}20 0%, transparent 70%)` }}
        />

        <div className="ide-cp-qr-header">
          <div>
            <div className="ide-cp-qr-title">{campaign.name}</div>
            <div className="ide-cp-qr-sub">Scan om de campagne te starten</div>
          </div>
          <button className="ide-adm-modal-close" onClick={onClose}><X className="w-4 h-4" /></button>
        </div>

        {/* QR */}
        <div className="ide-cp-qr-display" id="qr-svg-export" style={{ borderColor: `${campaign.glowColor}44` }}>
          <QrDisplay url={url} glow={campaign.glowColor} />
          <div className="ide-cp-qr-url-label">{campaign.slug}</div>
        </div>

        {/* Campaign URL */}
        <div className="ide-cp-qr-link-box">
          <span className="ide-cp-qr-link-text">{url}</span>
        </div>

        <div className="ide-cp-qr-actions">
          <button className="ide-adm-btn ide-adm-btn-ghost" onClick={handleCopy}>
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Gekopieerd!' : 'Kopieer link'}
          </button>
          <button className="ide-adm-btn ide-adm-btn-primary" onClick={handleDownload}>
            <Download className="w-4 h-4" />
            Download QR
          </button>
        </div>

        {/* Preview link */}
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="ide-cp-qr-preview-link"
          style={{ color: campaign.glowColor }}
        >
          Preview campagne →
        </a>
      </motion.div>
    </motion.div>
  );
}

// ── Campaign Edit Modal ───────────────────────────────────────────────────────
function CampaignModal({
  initial,
  onSave,
  onClose,
}: {
  initial: Partial<IdeCampaign>;
  onSave: (c: IdeCampaign) => void;
  onClose: () => void;
}) {
  const blank = blankCampaign();
  const [form, setForm] = useState<Omit<IdeCampaign, 'id' | 'createdAt' | 'scans' | 'interactions'>>({
    name:             initial.name             ?? blank.name,
    slug:             initial.slug             ?? blank.slug,
    city:             initial.city             ?? blank.city,
    eventType:        initial.eventType        ?? blank.eventType,
    mood:             initial.mood             ?? blank.mood,
    glowColor:        initial.glowColor        ?? blank.glowColor,
    introTitle:       initial.introTitle       ?? blank.introTitle,
    introSubtitle:    initial.introSubtitle    ?? blank.introSubtitle,
    introEnabled:     initial.introEnabled     ?? blank.introEnabled,
    backgrounds:      initial.backgrounds      ?? blank.backgrounds,
    activityPriority: initial.activityPriority ?? blank.activityPriority,
    active:           initial.active           ?? blank.active,
  });
  const [tab, setTab] = useState<'general' | 'intro' | 'activities'>('general');

  function set<K extends keyof typeof form>(key: K, val: typeof form[K]) {
    setForm(f => ({ ...f, [key]: val }));
  }

  function autoSlug(name: string) {
    return name.toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 40);
  }

  function handleNameChange(name: string) {
    set('name', name);
    if (!initial.slug) set('slug', autoSlug(name));
  }

  // Activity priority drag (simple up/down)
  function moveActivity(idx: number, dir: -1 | 1) {
    const arr = [...form.activityPriority];
    const target = idx + dir;
    if (target < 0 || target >= arr.length) return;
    [arr[idx], arr[target]] = [arr[target], arr[idx]];
    set('activityPriority', arr);
  }

  function handleSave() {
    if (!form.name.trim() || !form.slug.trim()) return;
    const campaign: IdeCampaign = {
      ...form,
      id:           initial.id          ?? makeId(),
      createdAt:    initial.createdAt   ?? new Date().toISOString().slice(0, 10),
      scans:        initial.scans       ?? 0,
      interactions: initial.interactions ?? 0,
    };
    onSave(campaign);
  }

  return (
    <motion.div
      className="ide-adm-modal-backdrop"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="ide-cp-edit-modal"
        initial={{ opacity: 0, scale: 0.93, y: 28 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.93, y: 28 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        onClick={e => e.stopPropagation()}
      >
        <div className="ide-cp-edit-header">
          <div className="ide-cp-edit-title">
            {initial.id ? 'Campagne bewerken' : 'Nieuwe campagne'}
          </div>
          <button className="ide-adm-modal-close" onClick={onClose}><X className="w-4 h-4" /></button>
        </div>

        {/* Tabs */}
        <div className="ide-cp-tabs">
          {(['general', 'intro', 'activities'] as const).map(t => (
            <button
              key={t}
              className={`ide-cp-tab${tab === t ? ' ide-cp-tab-active' : ''}`}
              onClick={() => setTab(t)}
              style={tab === t ? { color: form.glowColor, borderColor: `${form.glowColor}66` } : {}}
            >
              {t === 'general' ? 'Algemeen' : t === 'intro' ? 'Intro Screen' : 'Activiteiten'}
            </button>
          ))}
        </div>

        <div className="ide-cp-edit-body">
          {tab === 'general' && (
            <div className="ide-cp-edit-section">
              <div className="ide-adm-field-group">
                <label className="ide-adm-label">Campagne naam *</label>
                <input
                  className="ide-adm-input"
                  value={form.name}
                  onChange={e => handleNameChange(e.target.value)}
                  placeholder="bijv. MegaHelp Mode"
                />
              </div>
              <div className="ide-adm-field-group">
                <label className="ide-adm-label">Slug (URL) *</label>
                <div className="ide-cp-slug-wrap">
                  <span className="ide-cp-slug-prefix">/IDE?campaign=</span>
                  <input
                    className="ide-adm-input ide-cp-slug-input"
                    value={form.slug}
                    onChange={e => set('slug', autoSlug(e.target.value))}
                    placeholder="megahelp"
                  />
                </div>
              </div>

              <div className="ide-adm-field-row">
                <div className="ide-adm-field-group">
                  <label className="ide-adm-label">Stad</label>
                  <input
                    className="ide-adm-input"
                    value={form.city}
                    onChange={e => set('city', e.target.value)}
                    placeholder="bijv. Amsterdam"
                  />
                </div>
                <div className="ide-adm-field-group">
                  <label className="ide-adm-label">Event type</label>
                  <select
                    className="ide-adm-input ide-adm-select"
                    value={form.eventType}
                    onChange={e => set('eventType', e.target.value as CampaignEventType)}
                  >
                    {(Object.entries(EVENT_TYPE_META) as [CampaignEventType, typeof EVENT_TYPE_META[CampaignEventType]][]).map(([key, meta]) => (
                      <option key={key} value={key}>{meta.emoji} {meta.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="ide-adm-field-group">
                <label className="ide-adm-label">Sfeer / Mood</label>
                <div className="ide-cp-mood-grid">
                  {(Object.entries(MOOD_META) as [CampaignMood, typeof MOOD_META[CampaignMood]][]).map(([key, meta]) => (
                    <button
                      key={key}
                      className={`ide-cp-mood-btn${form.mood === key ? ' ide-cp-mood-btn-active' : ''}`}
                      style={form.mood === key ? { borderColor: meta.glowSuggestion, color: meta.glowSuggestion } : {}}
                      onClick={() => {
                        set('mood', key);
                        if (!initial.glowColor) set('glowColor', meta.glowSuggestion);
                      }}
                    >
                      <div className="ide-cp-mood-btn-label">{meta.label}</div>
                      <div className="ide-cp-mood-btn-desc">{meta.description}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="ide-adm-field-group">
                <label className="ide-adm-label">Glow kleur</label>
                <div className="ide-cp-color-row">
                  <input
                    type="color"
                    className="ide-cp-color-pick"
                    value={form.glowColor}
                    onChange={e => set('glowColor', e.target.value)}
                  />
                  <input
                    className="ide-adm-input"
                    value={form.glowColor}
                    onChange={e => set('glowColor', e.target.value)}
                    style={{ fontFamily: 'monospace' }}
                  />
                  <div
                    className="ide-cp-color-preview"
                    style={{ background: form.glowColor, boxShadow: `0 0 16px ${form.glowColor}88` }}
                  />
                </div>
              </div>

              <div className="ide-adm-field-row">
                <div className="ide-adm-field-group">
                  <label className="ide-adm-label">Status</label>
                  <button
                    className={`ide-cp-toggle${form.active ? ' ide-cp-toggle-on' : ''}`}
                    style={form.active ? { borderColor: form.glowColor, background: `${form.glowColor}22` } : {}}
                    onClick={() => set('active', !form.active)}
                  >
                    <span
                      className="ide-cp-toggle-knob"
                      style={{ transform: form.active ? 'translateX(20px)' : 'translateX(2px)', background: form.active ? form.glowColor : 'rgba(168,196,255,0.3)' }}
                    />
                    <span className="ide-cp-toggle-label">{form.active ? 'Actief' : 'Inactief'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'intro' && (
            <div className="ide-cp-edit-section">
              <div className="ide-adm-field-row">
                <div className="ide-adm-field-group">
                  <label className="ide-adm-label">Intro screen</label>
                  <button
                    className={`ide-cp-toggle${form.introEnabled ? ' ide-cp-toggle-on' : ''}`}
                    style={form.introEnabled ? { borderColor: form.glowColor, background: `${form.glowColor}22` } : {}}
                    onClick={() => set('introEnabled', !form.introEnabled)}
                  >
                    <span
                      className="ide-cp-toggle-knob"
                      style={{ transform: form.introEnabled ? 'translateX(20px)' : 'translateX(2px)', background: form.introEnabled ? form.glowColor : 'rgba(168,196,255,0.3)' }}
                    />
                    <span className="ide-cp-toggle-label">{form.introEnabled ? 'Ingeschakeld' : 'Uitgeschakeld'}</span>
                  </button>
                </div>
              </div>

              {form.introEnabled && (
                <>
                  <div className="ide-adm-field-group">
                    <label className="ide-adm-label">Intro titel</label>
                    <input
                      className="ide-adm-input"
                      value={form.introTitle}
                      onChange={e => set('introTitle', e.target.value)}
                      placeholder="bijv. MegaHelp 2026"
                    />
                  </div>
                  <div className="ide-adm-field-group">
                    <label className="ide-adm-label">Intro subtitel</label>
                    <input
                      className="ide-adm-input"
                      value={form.introSubtitle}
                      onChange={e => set('introSubtitle', e.target.value)}
                      placeholder="bijv. Jouw moment. Jouw kracht."
                    />
                  </div>

                  {/* Preview */}
                  <div className="ide-adm-field-group">
                    <label className="ide-adm-label">Preview</label>
                    <div
                      className="ide-cp-intro-preview"
                      style={{ borderColor: `${form.glowColor}33` }}
                    >
                      <div
                        className="ide-cp-intro-preview-bg"
                        style={{ background: `radial-gradient(ellipse 80% 60% at 50% 30%, ${form.glowColor}18 0%, #04060a 65%)` }}
                      />
                      <div className="ide-cp-intro-preview-content">
                        <div
                          className="ide-cp-intro-preview-badge"
                          style={{ color: form.glowColor, borderColor: `${form.glowColor}44` }}
                        >
                          {form.city || 'Campagne'} · {MOOD_META[form.mood].label}
                        </div>
                        <div className="ide-cp-intro-preview-title">
                          {form.introTitle || 'Intro Titel'}
                        </div>
                        <div className="ide-cp-intro-preview-sub">
                          {form.introSubtitle || 'Subtitel'}
                        </div>
                        <div
                          className="ide-cp-intro-preview-cta"
                          style={{ background: form.glowColor }}
                        >Begin jouw moment ›</div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {tab === 'activities' && (
            <div className="ide-cp-edit-section">
              <p className="ide-cp-act-hint">
                Sleep of gebruik de pijltjes om de volgorde aan te passen. De bovenste activiteiten worden eerst getoond.
              </p>
              <div className="ide-cp-act-list">
                {form.activityPriority.map((id, i) => {
                  const act = ALL_ACTIVITIES.find(a => a.id === id);
                  if (!act) return null;
                  return (
                    <div key={id} className="ide-cp-act-item">
                      <span className="ide-cp-act-priority">{i + 1}</span>
                      <GripVertical className="ide-cp-act-grip" />
                      <span className="ide-cp-act-emoji">{act.emoji}</span>
                      <span className="ide-cp-act-label">{act.label}</span>
                      <div className="ide-cp-act-btns">
                        <button
                          className="ide-cp-act-btn"
                          onClick={() => moveActivity(i, -1)}
                          disabled={i === 0}
                        ><ChevronUp className="w-3 h-3" /></button>
                        <button
                          className="ide-cp-act-btn"
                          onClick={() => moveActivity(i, 1)}
                          disabled={i === form.activityPriority.length - 1}
                        ><ChevronDown className="w-3 h-3" /></button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="ide-cp-edit-footer">
          <button className="ide-adm-btn ide-adm-btn-ghost" onClick={onClose}>Annuleren</button>
          <button
            className="ide-adm-btn ide-adm-btn-primary"
            style={{ background: form.glowColor, color: '#04060a' }}
            onClick={handleSave}
            disabled={!form.name.trim() || !form.slug.trim()}
          >
            {initial.id ? 'Opslaan' : 'Campagne aanmaken'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<IdeCampaign[]>([]);
  const [editTarget, setEditTarget] = useState<Partial<IdeCampaign> | null>(null);
  const [qrTarget, setQrTarget]     = useState<IdeCampaign | null>(null);
  const [filter, setFilter]         = useState<'all' | 'active' | 'inactive'>('all');

  useEffect(() => { setCampaigns(loadCampaigns()); }, []);

  function save(list: IdeCampaign[]) {
    setCampaigns(list);
    saveCampaigns(list);
  }

  function handleSave(campaign: IdeCampaign) {
    const existing = campaigns.find(c => c.id === campaign.id);
    if (existing) {
      save(campaigns.map(c => c.id === campaign.id ? campaign : c));
    } else {
      save([...campaigns, campaign]);
    }
    setEditTarget(null);
  }

  function handleDelete(id: string) {
    if (!confirm('Campagne verwijderen?')) return;
    save(campaigns.filter(c => c.id !== id));
  }

  function handleToggle(id: string) {
    save(campaigns.map(c => c.id === id ? { ...c, active: !c.active } : c));
  }

  const filtered = campaigns.filter(c => {
    if (filter === 'active')   return c.active;
    if (filter === 'inactive') return !c.active;
    return true;
  });

  const totalScans    = campaigns.reduce((s, c) => s + c.scans, 0);
  const totalInteract = campaigns.reduce((s, c) => s + c.interactions, 0);
  const activeCount   = campaigns.filter(c => c.active).length;

  return (
    <IdeAdminShell>
      <div className="ide-adm-page">
        {/* Header */}
        <div className="ide-adm-page-header">
          <div>
            <h1 className="ide-adm-page-title">Campagnes</h1>
            <p className="ide-adm-page-sub">QR-campagnes aanmaken, beheren en analyseren</p>
          </div>
          <button
            className="ide-adm-btn ide-adm-btn-primary"
            onClick={() => setEditTarget({})}
          >
            <Plus className="w-4 h-4" />
            Nieuwe campagne
          </button>
        </div>

        {/* KPI strip */}
        <div className="ide-cp-kpi-strip">
          <div className="ide-cp-kpi">
            <div className="ide-cp-kpi-val">{campaigns.length}</div>
            <div className="ide-cp-kpi-label">Campagnes</div>
          </div>
          <div className="ide-cp-kpi">
            <div className="ide-cp-kpi-val" style={{ color: '#22D3EE' }}>{activeCount}</div>
            <div className="ide-cp-kpi-label">Actief</div>
          </div>
          <div className="ide-cp-kpi">
            <div className="ide-cp-kpi-val" style={{ color: '#FFD700' }}>{totalScans.toLocaleString()}</div>
            <div className="ide-cp-kpi-label">QR scans</div>
          </div>
          <div className="ide-cp-kpi">
            <div className="ide-cp-kpi-val" style={{ color: '#EC4899' }}>{totalInteract.toLocaleString()}</div>
            <div className="ide-cp-kpi-label">Interacties</div>
          </div>
          <div className="ide-cp-kpi">
            <div className="ide-cp-kpi-val" style={{ color: '#6B9FD4' }}>
              {totalScans > 0 ? `${Math.round((totalInteract / totalScans) * 100)}%` : '—'}
            </div>
            <div className="ide-cp-kpi-label">Engagement</div>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="ide-cp-filter-tabs">
          {(['all', 'active', 'inactive'] as const).map(f => (
            <button
              key={f}
              className={`ide-cp-filter-tab${filter === f ? ' ide-cp-filter-tab-active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? 'Alle' : f === 'active' ? 'Actief' : 'Inactief'}
            </button>
          ))}
        </div>

        {/* Campaign grid */}
        <AnimatePresence mode="popLayout">
          {filtered.length === 0 ? (
            <motion.div
              key="empty"
              className="ide-cp-empty"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            >
              <div className="ide-cp-empty-icon">🎉</div>
              <div className="ide-cp-empty-text">Nog geen campagnes</div>
              <button
                className="ide-adm-btn ide-adm-btn-primary"
                onClick={() => setEditTarget({})}
              >
                <Plus className="w-4 h-4" />
                Eerste campagne aanmaken
              </button>
            </motion.div>
          ) : (
            <div className="ide-cp-grid">
              {filtered.map(c => (
                <CampaignCard
                  key={c.id}
                  campaign={c}
                  onEdit={setEditTarget}
                  onDelete={handleDelete}
                  onToggle={handleToggle}
                  onQr={setQrTarget}
                />
              ))}
            </div>
          )}
        </AnimatePresence>

        {/* QR Modal */}
        <AnimatePresence>
          {qrTarget && (
            <QrModal campaign={qrTarget} onClose={() => setQrTarget(null)} />
          )}
        </AnimatePresence>

        {/* Edit Modal */}
        <AnimatePresence>
          {editTarget !== null && (
            <CampaignModal
              initial={editTarget}
              onSave={handleSave}
              onClose={() => setEditTarget(null)}
            />
          )}
        </AnimatePresence>
      </div>
    </IdeAdminShell>
  );
}
