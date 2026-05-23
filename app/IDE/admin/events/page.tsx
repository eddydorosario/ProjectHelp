'use client';

import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import IdeAdminShell from '@/components/ide/admin/IdeAdminShell';
import {
  AdminPageHeader, TogglePill, IdeAdminModal, FormField,
  AdminInput, AdminBtn,
} from '@/components/ide/admin/IdeAdminUI';
import {
  type IdeEvent, DEFAULT_EVENTS, loadOrDefault, persist, STORE_KEYS,
} from '@/components/ide/admin/ide-admin-store';
import { CITIES } from '@/components/ide/ide-data';

function newId() { return `ev_${Date.now()}`; }

const GLOW_PRESETS = ['#FFD700', '#EF4444', '#22D3EE', '#EC4899', '#62acff', '#A78BFA', '#22c55e', '#F97316'];

const EMPTY: Omit<IdeEvent, 'id'> = {
  name: '', city: '', glowColor: '#62acff', active: true, linkedBackgrounds: [],
};

export default function EventsPage() {
  const [events,   setEvents]  = useState<IdeEvent[]>([]);
  const [editing,  setEditing] = useState<IdeEvent | null>(null);
  const [isNew,    setIsNew]   = useState(false);
  const [draft,    setDraft]   = useState(EMPTY);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    setEvents(loadOrDefault(STORE_KEYS.events, DEFAULT_EVENTS));
  }, []);

  function save(list: IdeEvent[]) { setEvents(list); persist(STORE_KEYS.events, list); }

  function openNew()  { setDraft(EMPTY); setIsNew(true); setEditing(null); }
  function openEdit(ev: IdeEvent) {
    setDraft({ name: ev.name, city: ev.city, glowColor: ev.glowColor, active: ev.active, linkedBackgrounds: ev.linkedBackgrounds });
    setEditing(ev);
    setIsNew(false);
  }
  function closeModal() { setEditing(null); setIsNew(false); }

  function submit() {
    if (!draft.name.trim()) return;
    if (isNew) save([{ id: newId(), ...draft }, ...events]);
    else if (editing) save(events.map(e => e.id === editing.id ? { ...e, ...draft } : e));
    closeModal();
  }

  function toggleActive(id: string) { save(events.map(e => e.id === id ? { ...e, active: !e.active } : e)); }
  function doDelete() { if (deleteId) save(events.filter(e => e.id !== deleteId)); setDeleteId(null); }

  return (
    <IdeAdminShell>
      <div className="ide-adm-page">
        <AdminPageHeader
          title="Evenementen"
          sub={`${events.filter(e => e.active).length} actief · ${events.length} totaal`}
          action={
            <AdminBtn variant="primary" onClick={openNew}>
              <Plus className="w-4 h-4 inline mr-1.5" />Nieuw evenement
            </AdminBtn>
          }
        />

        <div className="ide-adm-events-grid">
          {events.map(ev => (
            <motion.div
              key={ev.id}
              className={`ide-adm-event-card${!ev.active ? ' ide-adm-event-card-inactive' : ''}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              style={{ borderColor: `${ev.glowColor}33`, boxShadow: ev.active ? `0 0 32px ${ev.glowColor}14` : 'none' }}
            >
              {/* Color swatch */}
              <div className="ide-adm-event-swatch" style={{ background: ev.glowColor }} />

              <div className="ide-adm-event-card-body">
                <div>
                  <div className="ide-adm-event-name">{ev.name}</div>
                  <div className="ide-adm-event-city">{ev.city}</div>
                </div>
                <div className="ide-adm-event-card-actions">
                  <TogglePill active={ev.active} onChange={() => toggleActive(ev.id)} />
                  <button className="ide-adm-icon-btn" onClick={() => openEdit(ev)}><Pencil className="w-3.5 h-3.5" /></button>
                  <button className="ide-adm-icon-btn ide-adm-icon-btn-danger" onClick={() => setDeleteId(ev.id)}><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            </motion.div>
          ))}
          {events.length === 0 && <div className="ide-adm-empty">Geen evenementen gevonden.</div>}
        </div>
      </div>

      <AnimatePresence>
        {(isNew || !!editing) && (
          <IdeAdminModal title={isNew ? 'Nieuw evenement' : 'Evenement bewerken'} onClose={closeModal}>
            <FormField label="Naam">
              <AdminInput value={draft.name} onChange={e => setDraft(d => ({ ...d, name: e.target.value }))} placeholder="Bijv. MegaHelp 2026" />
            </FormField>
            <FormField label="Stad">
              <select
                className="ide-adm-input ide-adm-select"
                value={draft.city}
                onChange={e => setDraft(d => ({ ...d, city: e.target.value }))}
              >
                <option value="">Kies een stad</option>
                {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </FormField>
            <FormField label="Glow kleur">
              <div className="ide-adm-color-row">
                {GLOW_PRESETS.map(c => (
                  <button
                    key={c}
                    className="ide-adm-color-swatch"
                    style={{ background: c, outline: draft.glowColor === c ? `2px solid ${c}` : 'none', outlineOffset: 2 }}
                    onClick={() => setDraft(d => ({ ...d, glowColor: c }))}
                    title={c}
                  />
                ))}
                <AdminInput
                  type="color"
                  value={draft.glowColor}
                  onChange={e => setDraft(d => ({ ...d, glowColor: e.target.value }))}
                  style={{ width: 36, height: 36, padding: 2, borderRadius: 8, cursor: 'pointer' }}
                />
              </div>
            </FormField>
            <div className="ide-adm-modal-row">
              <label className="ide-adm-field-label">Actief</label>
              <TogglePill active={draft.active} onChange={v => setDraft(d => ({ ...d, active: v }))} />
            </div>
            <div className="ide-adm-modal-footer">
              <AdminBtn variant="ghost" onClick={closeModal}>Annuleer</AdminBtn>
              <AdminBtn variant="primary" onClick={submit} disabled={!draft.name.trim()}>
                {isNew ? 'Toevoegen' : 'Opslaan'}
              </AdminBtn>
            </div>
          </IdeAdminModal>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteId && (
          <IdeAdminModal title="Evenement verwijderen?" onClose={() => setDeleteId(null)}>
            <p className="ide-adm-page-sub">Dit kan niet ongedaan worden gemaakt.</p>
            <div className="ide-adm-modal-footer">
              <AdminBtn variant="ghost" onClick={() => setDeleteId(null)}>Annuleer</AdminBtn>
              <AdminBtn variant="danger" onClick={doDelete}>Verwijderen</AdminBtn>
            </div>
          </IdeAdminModal>
        )}
      </AnimatePresence>
    </IdeAdminShell>
  );
}
