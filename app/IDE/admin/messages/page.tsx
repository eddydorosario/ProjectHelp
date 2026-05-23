'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import IdeAdminShell from '@/components/ide/admin/IdeAdminShell';
import {
  AdminPageHeader, TogglePill, IdeAdminModal, FormField,
  AdminInput, AdminTextarea, AdminSelect, AdminBtn, Badge, EMOTION_META,
} from '@/components/ide/admin/IdeAdminUI';
import {
  type IdeMessage, DEFAULT_MESSAGES, loadOrDefault, persist, STORE_KEYS,
} from '@/components/ide/admin/ide-admin-store';

function newId() { return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`; }

const EMPTY: Omit<IdeMessage, 'id' | 'createdAt'> = {
  text: '', emotionKey: 'blijdschap', active: true,
};

export default function MessagesPage() {
  const [messages, setMessages] = useState<IdeMessage[]>([]);
  const [editing, setEditing]   = useState<IdeMessage | null>(null);
  const [isNew,   setIsNew]     = useState(false);
  const [search,  setSearch]    = useState('');
  const [draft,   setDraft]     = useState(EMPTY);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    setMessages(loadOrDefault(STORE_KEYS.messages, DEFAULT_MESSAGES));
  }, []);

  function save(msgs: IdeMessage[]) {
    setMessages(msgs);
    persist(STORE_KEYS.messages, msgs);
  }

  function openNew() {
    setDraft(EMPTY);
    setIsNew(true);
    setEditing(null);
  }

  function openEdit(msg: IdeMessage) {
    setDraft({ text: msg.text, emotionKey: msg.emotionKey, active: msg.active });
    setEditing(msg);
    setIsNew(false);
  }

  function closeModal() { setEditing(null); setIsNew(false); }

  function submitDraft() {
    if (!draft.text.trim()) return;
    if (isNew) {
      const msg: IdeMessage = { id: newId(), ...draft, text: draft.text.trim(), createdAt: new Date().toISOString().slice(0, 10) };
      save([msg, ...messages]);
    } else if (editing) {
      save(messages.map(m => m.id === editing.id ? { ...m, ...draft, text: draft.text.trim() } : m));
    }
    closeModal();
  }

  function toggleActive(id: string) {
    save(messages.map(m => m.id === id ? { ...m, active: !m.active } : m));
  }

  function confirmDelete(id: string) { setDeleteId(id); }

  function doDelete() {
    if (deleteId) save(messages.filter(m => m.id !== deleteId));
    setDeleteId(null);
  }

  const filtered = messages.filter(m =>
    m.text.toLowerCase().includes(search.toLowerCase()) ||
    (EMOTION_META[m.emotionKey]?.label ?? '').toLowerCase().includes(search.toLowerCase())
  );

  const showModal = isNew || !!editing;

  return (
    <IdeAdminShell>
      <div className="ide-adm-page">
        <AdminPageHeader
          title="Berichten"
          sub={`${messages.filter(m => m.active).length} actief · ${messages.length} totaal`}
          action={
            <AdminBtn variant="primary" onClick={openNew}>
              <Plus className="w-4 h-4 inline mr-1.5" />Nieuw bericht
            </AdminBtn>
          }
        />

        {/* Search */}
        <div className="ide-adm-search-row">
          <Search className="ide-adm-search-icon" />
          <input
            className="ide-adm-search"
            placeholder="Zoek berichten of emoties…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Messages list */}
        <motion.div className="ide-adm-list" layout>
          <AnimatePresence initial={false}>
            {filtered.map(msg => {
              const meta = EMOTION_META[msg.emotionKey];
              return (
                <motion.div
                  key={msg.id}
                  className="ide-adm-list-item"
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.3 }}
                  style={{ borderLeftColor: msg.active ? meta?.glow ?? '#62acff' : 'transparent' }}
                >
                  <div className="ide-adm-list-item-left">
                    <span className="ide-adm-list-emoji">{meta?.emoji ?? '💬'}</span>
                    <div>
                      <p className="ide-adm-list-text">"{msg.text}"</p>
                      <div className="ide-adm-list-meta-row">
                        <Badge label={meta?.label ?? msg.emotionKey} color={meta?.glow ?? '#62acff'} />
                        <span className="ide-adm-list-date">{msg.createdAt}</span>
                      </div>
                    </div>
                  </div>
                  <div className="ide-adm-list-item-actions">
                    <TogglePill active={msg.active} onChange={() => toggleActive(msg.id)} />
                    <button className="ide-adm-icon-btn" onClick={() => openEdit(msg)} title="Bewerken">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button className="ide-adm-icon-btn ide-adm-icon-btn-danger" onClick={() => confirmDelete(msg.id)} title="Verwijderen">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
          {filtered.length === 0 && (
            <div className="ide-adm-empty">Geen berichten gevonden.</div>
          )}
        </motion.div>
      </div>

      {/* Edit / New modal */}
      <AnimatePresence>
        {showModal && (
          <IdeAdminModal
            title={isNew ? 'Nieuw bericht' : 'Bericht bewerken'}
            onClose={closeModal}
          >
            <FormField label="Bericht tekst">
              <AdminTextarea
                rows={3}
                placeholder="Voer de boodschap in…"
                value={draft.text}
                onChange={e => setDraft(d => ({ ...d, text: e.target.value }))}
              />
            </FormField>

            <FormField label="Emotie">
              <AdminSelect
                value={draft.emotionKey}
                onChange={e => setDraft(d => ({ ...d, emotionKey: e.target.value }))}
              >
                {Object.entries(EMOTION_META).map(([key, meta]) => (
                  <option key={key} value={key}>{meta.emoji} {meta.label}</option>
                ))}
              </AdminSelect>
            </FormField>

            <div className="ide-adm-modal-row">
              <label className="ide-adm-field-label">Actief</label>
              <TogglePill active={draft.active} onChange={v => setDraft(d => ({ ...d, active: v }))} />
            </div>

            {/* Preview */}
            {draft.text && (
              <div className="ide-adm-msg-preview" style={{ borderColor: `${EMOTION_META[draft.emotionKey]?.glow ?? '#62acff'}33`, background: `${EMOTION_META[draft.emotionKey]?.glow ?? '#62acff'}0a` }}>
                <span>{EMOTION_META[draft.emotionKey]?.emoji}</span>
                <p>"{draft.text}"</p>
              </div>
            )}

            <div className="ide-adm-modal-footer">
              <AdminBtn variant="ghost" onClick={closeModal}>Annuleer</AdminBtn>
              <AdminBtn variant="primary" onClick={submitDraft} disabled={!draft.text.trim()}>
                {isNew ? 'Toevoegen' : 'Opslaan'}
              </AdminBtn>
            </div>
          </IdeAdminModal>
        )}
      </AnimatePresence>

      {/* Delete confirm */}
      <AnimatePresence>
        {deleteId && (
          <IdeAdminModal title="Bericht verwijderen?" onClose={() => setDeleteId(null)}>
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
