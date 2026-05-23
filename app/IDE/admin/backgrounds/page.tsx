'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Tag } from 'lucide-react';
import IdeAdminShell from '@/components/ide/admin/IdeAdminShell';
import {
  AdminPageHeader, TogglePill, IdeAdminModal, FormField,
  AdminInput, AdminBtn, Badge,
} from '@/components/ide/admin/IdeAdminUI';
import {
  type IdeBackground, DEFAULT_BACKGROUNDS, loadOrDefault, persist, STORE_KEYS,
} from '@/components/ide/admin/ide-admin-store';

function newId() { return `bg_${Date.now()}`; }

const TAG_COLORS: Record<string, string> = {
  nacht: '#6B9FD4', stad: '#22D3EE', neon: '#EC4899', ochtend: '#FFD700',
  hoop: '#F97316', rust: '#6B9FD4', kalm: '#22D3EE', natuur: '#22c55e',
  energie: '#EF4444', motivatie: '#FFD700', kracht: '#EF4444', licht: '#FFD700',
  warm: '#F97316', emotie: '#EC4899',
};

function tagColor(tag: string) { return TAG_COLORS[tag] ?? '#62acff'; }

export default function BackgroundsPage() {
  const [bgs, setBgs]           = useState<IdeBackground[]>([]);
  const [preview, setPreview]   = useState<IdeBackground | null>(null);
  const [editing,  setEditing]  = useState<IdeBackground | null>(null);
  const [isNew,    setIsNew]    = useState(false);
  const [draft, setDraft]       = useState({ label: '', url: '', tags: '' });
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setBgs(loadOrDefault(STORE_KEYS.backgrounds, DEFAULT_BACKGROUNDS));
  }, []);

  function save(list: IdeBackground[]) {
    setBgs(list);
    persist(STORE_KEYS.backgrounds, list);
  }

  function openNew() {
    setDraft({ label: '', url: '', tags: '' });
    setIsNew(true);
    setEditing(null);
  }

  function openEdit(bg: IdeBackground) {
    setDraft({ label: bg.label, url: bg.url, tags: bg.tags.join(', ') });
    setEditing(bg);
    setIsNew(false);
  }

  function closeModal() { setEditing(null); setIsNew(false); }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setDraft(d => ({ ...d, url: ev.target?.result as string }));
    reader.readAsDataURL(file);
  }

  function submitDraft() {
    const tags = draft.tags.split(',').map(t => t.trim()).filter(Boolean);
    if (isNew) {
      const bg: IdeBackground = { id: newId(), label: draft.label || 'Achtergrond', url: draft.url, tags, active: true };
      save([bg, ...bgs]);
    } else if (editing) {
      save(bgs.map(b => b.id === editing.id ? { ...b, label: draft.label, url: draft.url, tags } : b));
    }
    closeModal();
  }

  function toggleActive(id: string) {
    save(bgs.map(b => b.id === id ? { ...b, active: !b.active } : b));
  }

  function doDelete(id: string) {
    save(bgs.filter(b => b.id !== id));
  }

  const showModal = isNew || !!editing;

  return (
    <IdeAdminShell>
      <div className="ide-adm-page">
        <AdminPageHeader
          title="Achtergronden"
          sub={`${bgs.filter(b => b.active).length} actief · ${bgs.length} totaal`}
          action={
            <AdminBtn variant="primary" onClick={openNew}>
              <Plus className="w-4 h-4 inline mr-1.5" />Toevoegen
            </AdminBtn>
          }
        />

        {/* Grid */}
        <div className="ide-adm-bg-grid">
          {bgs.map(bg => (
            <motion.div
              key={bg.id}
              className={`ide-adm-bg-card${!bg.active ? ' ide-adm-bg-card-inactive' : ''}`}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              onClick={() => setPreview(bg)}
            >
              {/* Thumbnail */}
              <div className="ide-adm-bg-thumb">
                {bg.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={bg.url} alt={bg.label} className="ide-adm-bg-img" />
                ) : (
                  <div className="ide-adm-bg-placeholder">🌆</div>
                )}
                {!bg.active && <div className="ide-adm-bg-inactive-badge">Inactief</div>}
              </div>

              {/* Info */}
              <div className="ide-adm-bg-info">
                <div className="ide-adm-bg-label">{bg.label}</div>
                <div className="ide-adm-bg-tags">
                  {bg.tags.slice(0, 3).map(tag => (
                    <span key={tag} className="ide-adm-bg-tag" style={{ color: tagColor(tag), borderColor: `${tagColor(tag)}44`, background: `${tagColor(tag)}12` }}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="ide-adm-bg-actions" onClick={e => e.stopPropagation()}>
                <TogglePill active={bg.active} onChange={() => toggleActive(bg.id)} />
                <button className="ide-adm-icon-btn" onClick={() => openEdit(bg)}>✏️</button>
                <button className="ide-adm-icon-btn ide-adm-icon-btn-danger" onClick={() => doDelete(bg.id)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {bgs.length === 0 && <div className="ide-adm-empty">Geen achtergronden gevonden.</div>}
      </div>

      {/* Preview modal */}
      <AnimatePresence>
        {preview && (
          <IdeAdminModal title={preview.label} onClose={() => setPreview(null)}>
            <div className="ide-adm-bg-preview-wrap">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview.url} alt={preview.label} className="ide-adm-bg-preview-img" />
            </div>
            <div className="ide-adm-bg-tags" style={{ marginTop: 12 }}>
              {preview.tags.map(tag => (
                <span key={tag} className="ide-adm-bg-tag" style={{ color: tagColor(tag), borderColor: `${tagColor(tag)}44`, background: `${tagColor(tag)}12` }}>
                  {tag}
                </span>
              ))}
            </div>
            <div className="ide-adm-modal-footer">
              <AdminBtn variant="ghost" onClick={() => setPreview(null)}>Sluiten</AdminBtn>
              <AdminBtn variant="primary" onClick={() => { setPreview(null); openEdit(preview); }}>Bewerken</AdminBtn>
            </div>
          </IdeAdminModal>
        )}
      </AnimatePresence>

      {/* Add/Edit modal */}
      <AnimatePresence>
        {showModal && (
          <IdeAdminModal title={isNew ? 'Achtergrond toevoegen' : 'Achtergrond bewerken'} onClose={closeModal}>
            <FormField label="Label">
              <AdminInput
                value={draft.label}
                onChange={e => setDraft(d => ({ ...d, label: e.target.value }))}
                placeholder="Bijv. Nacht Stad"
              />
            </FormField>

            <FormField label="Afbeelding uploaden">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />
              <AdminBtn variant="ghost" onClick={() => fileRef.current?.click()}>
                📁 Kies afbeelding
              </AdminBtn>
              {draft.url && (
                <div className="ide-adm-bg-upload-preview">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={draft.url} alt="preview" className="ide-adm-bg-upload-img" />
                </div>
              )}
            </FormField>

            <FormField label="Tags (komma gescheiden)">
              <AdminInput
                value={draft.tags}
                onChange={e => setDraft(d => ({ ...d, tags: e.target.value }))}
                placeholder="nacht, stad, neon"
              />
            </FormField>

            <div className="ide-adm-modal-footer">
              <AdminBtn variant="ghost" onClick={closeModal}>Annuleer</AdminBtn>
              <AdminBtn variant="primary" onClick={submitDraft} disabled={!draft.url && !editing?.url}>
                {isNew ? 'Toevoegen' : 'Opslaan'}
              </AdminBtn>
            </div>
          </IdeAdminModal>
        )}
      </AnimatePresence>
    </IdeAdminShell>
  );
}
