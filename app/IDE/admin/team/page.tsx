'use client';

import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import IdeAdminShell from '@/components/ide/admin/IdeAdminShell';
import {
  AdminPageHeader, TogglePill, IdeAdminModal, FormField,
  AdminInput, AdminBtn, AdminSelect, Badge,
} from '@/components/ide/admin/IdeAdminUI';
import {
  type IdeTeamMember, DEFAULT_TEAM_MEMBERS, loadOrDefault, persist, STORE_KEYS,
} from '@/components/ide/admin/ide-admin-store';
import { CITIES, TEAMS } from '@/components/ide/ide-data';

function newId() { return `tm_${Date.now()}`; }
const TEAM_COLORS: Record<string, string> = {
  'JVO': '#22D3EE', 'Project HELP': '#62acff', 'Workshop Team': '#EC4899',
};
const EMPTY: Omit<IdeTeamMember, 'id'> = { name: '', city: '', team: '', active: true };

export default function TeamPage() {
  const [members,  setMembers]  = useState<IdeTeamMember[]>([]);
  const [editing,  setEditing]  = useState<IdeTeamMember | null>(null);
  const [isNew,    setIsNew]    = useState(false);
  const [draft,    setDraft]    = useState(EMPTY);
  const [search,   setSearch]   = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => { setMembers(loadOrDefault(STORE_KEYS.team, DEFAULT_TEAM_MEMBERS)); }, []);

  function save(list: IdeTeamMember[]) { setMembers(list); persist(STORE_KEYS.team, list); }

  function openNew() { setDraft(EMPTY); setIsNew(true); setEditing(null); }
  function openEdit(m: IdeTeamMember) {
    setDraft({ name: m.name, city: m.city, team: m.team, active: m.active });
    setEditing(m); setIsNew(false);
  }
  function closeModal() { setEditing(null); setIsNew(false); }

  function submit() {
    if (!draft.name.trim()) return;
    if (isNew)      save([{ id: newId(), ...draft }, ...members]);
    else if (editing) save(members.map(m => m.id === editing.id ? { ...m, ...draft } : m));
    closeModal();
  }

  function toggleActive(id: string) { save(members.map(m => m.id === id ? { ...m, active: !m.active } : m)); }
  function doDelete() { if (deleteId) save(members.filter(m => m.id !== deleteId)); setDeleteId(null); }

  const filtered = members.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.city.toLowerCase().includes(search.toLowerCase()) ||
    m.team.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <IdeAdminShell>
      <div className="ide-adm-page">
        <AdminPageHeader
          title="Outreach Teams"
          sub={`${members.filter(m => m.active).length} actief · ${members.length} totaal`}
          action={
            <AdminBtn variant="primary" onClick={openNew}>
              <Plus className="w-4 h-4 inline mr-1.5" />Toevoegen
            </AdminBtn>
          }
        />

        <div className="ide-adm-search-row">
          <Search className="ide-adm-search-icon" />
          <input className="ide-adm-search" placeholder="Zoek teamleden…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        <div className="ide-adm-list">
          <AnimatePresence initial={false}>
            {filtered.map(m => (
              <motion.div
                key={m.id}
                className="ide-adm-list-item"
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.3 }}
                style={{ borderLeftColor: m.active ? (TEAM_COLORS[m.team] ?? '#62acff') : 'transparent' }}
              >
                <div className="ide-adm-list-item-left">
                  <div className="ide-adm-team-avatar" style={{ background: `${TEAM_COLORS[m.team] ?? '#62acff'}22`, color: TEAM_COLORS[m.team] ?? '#62acff' }}>
                    {m.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="ide-adm-list-text">{m.name}</p>
                    <div className="ide-adm-list-meta-row">
                      <Badge label={m.team || '—'} color={TEAM_COLORS[m.team] ?? '#62acff'} />
                      <span className="ide-adm-list-date">{m.city}</span>
                    </div>
                  </div>
                </div>
                <div className="ide-adm-list-item-actions">
                  <TogglePill active={m.active} onChange={() => toggleActive(m.id)} />
                  <button className="ide-adm-icon-btn" onClick={() => openEdit(m)}><Pencil className="w-3.5 h-3.5" /></button>
                  <button className="ide-adm-icon-btn ide-adm-icon-btn-danger" onClick={() => setDeleteId(m.id)}><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {filtered.length === 0 && <div className="ide-adm-empty">Geen teamleden gevonden.</div>}
        </div>
      </div>

      <AnimatePresence>
        {(isNew || !!editing) && (
          <IdeAdminModal title={isNew ? 'Teamlid toevoegen' : 'Teamlid bewerken'} onClose={closeModal}>
            <FormField label="Naam">
              <AdminInput value={draft.name} onChange={e => setDraft(d => ({ ...d, name: e.target.value }))} placeholder="Volledige naam" />
            </FormField>
            <FormField label="Stad">
              <AdminSelect value={draft.city} onChange={e => setDraft(d => ({ ...d, city: e.target.value }))}>
                <option value="">Kies een stad</option>
                {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
              </AdminSelect>
            </FormField>
            <FormField label="Team">
              <AdminSelect value={draft.team} onChange={e => setDraft(d => ({ ...d, team: e.target.value }))}>
                <option value="">Kies een team</option>
                {TEAMS.map(t => <option key={t} value={t}>{t}</option>)}
              </AdminSelect>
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
          <IdeAdminModal title="Teamlid verwijderen?" onClose={() => setDeleteId(null)}>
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
