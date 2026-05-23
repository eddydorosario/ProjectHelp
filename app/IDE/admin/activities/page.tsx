'use client';

import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import IdeAdminShell from '@/components/ide/admin/IdeAdminShell';
import {
  AdminPageHeader, TogglePill, IdeAdminModal, FormField,
  AdminInput, AdminTextarea, AdminSelect, AdminBtn, Badge, EMOTION_META,
} from '@/components/ide/admin/IdeAdminUI';
import { loadOrDefault, persist } from '@/components/ide/admin/ide-admin-store';

// ── Shared store keys ──────────────────────────────────────────
const KEYS = {
  wheel:  'ide_act_wheel',
  dice:   'ide_act_dice',
  flip:   'ide_act_flip',
  tot:    'ide_act_tot',
  doors:  'ide_act_doors',
  mood:   'ide_act_mood',
} as const;

// ── Seed defaults ─────────────────────────────────────────────
const DEFAULT_WHEEL = [
  { id: 'w1', label: 'Hoop',               emoji: '❤️', emotionKey: 'hoop',           color: '#EC4899', mood: 'Jij straalt hoop uit. Dat is zeldzaam.',           active: true },
  { id: 'w2', label: 'Rust',               emoji: '😔', emotionKey: 'moe',            color: '#6B9FD4', mood: 'Adem. Rust is ook een keuze.',                     active: true },
  { id: 'w3', label: 'Groei',              emoji: '🔥', emotionKey: 'motivatie',      color: '#EF4444', mood: 'Jij groeit. Zelfs als je het niet ziet.',           active: true },
  { id: 'w4', label: 'Nieuwe kans',        emoji: '😊', emotionKey: 'blijdschap',     color: '#FFD700', mood: 'Elke dag is een nieuwe start.',                    active: true },
  { id: 'w5', label: 'Jij bent waardevol', emoji: '😎', emotionKey: 'zelfvertrouwen', color: '#22D3EE', mood: 'Je verdient meer dan je denkt.',                   active: true },
  { id: 'w6', label: 'Blijf doorgaan',     emoji: '😶', emotionKey: 'alleen',         color: '#A78BFA', mood: 'Doorgaan is de moedigste keuze.',                  active: true },
];

const DEFAULT_DICE = [
  { id: 'd1', value: 1, icon: '💬', challenge: 'Geef iemand naast je een compliment — nu, hardop.',       message: 'Complimenten zijn gratis. Geef ze weg.',     emotionKey: 'blijdschap',     active: true },
  { id: 'd2', value: 2, icon: '⭐', challenge: 'Vertel één ding waar je trots op bent over jezelf.',       message: 'Trots zijn op jezelf is geen arrogantie.',   emotionKey: 'zelfvertrouwen', active: true },
  { id: 'd3', value: 3, icon: '❤️', challenge: 'Vertel iemand wat je aan hem of haar waardeert.',          message: 'Waardering uitspreken verandert relaties.',  emotionKey: 'hoop',           active: true },
  { id: 'd4', value: 4, icon: '🚀', challenge: 'Zet vandaag één kleine stap richting iets wat je wilt.',  message: 'Actie is de taal van motivatie.',            emotionKey: 'motivatie',      active: true },
  { id: 'd5', value: 5, icon: '🌬️', challenge: 'Neem nu drie diepe ademhalingen. Langzaam.',              message: 'Ademen is de reset die je verdient.',        emotionKey: 'stress',         active: true },
  { id: 'd6', value: 6, icon: '📱', challenge: 'Stuur iemand die je mist een berichtje. Nu.',             message: 'Verbinding begint met één bericht.',         emotionKey: 'alleen',         active: true },
];

const DEFAULT_FLIP = [
  { id: 'fl1', quote: 'Je bent sterker dan je denkt.',              emotionKey: 'zelfvertrouwen', glow: '#22D3EE', active: true },
  { id: 'fl2', quote: 'Elke dag is een nieuwe kans.',               emotionKey: 'hoop',           glow: '#EC4899', active: true },
  { id: 'fl3', quote: 'Rust is geen zwakte. Het is wijsheid.',      emotionKey: 'moe',            glow: '#6B9FD4', active: true },
  { id: 'fl4', quote: 'Jouw verhaal verdient gehoord te worden.',   emotionKey: 'alleen',         glow: '#A78BFA', active: true },
  { id: 'fl5', quote: 'Kleine stappen tellen ook mee.',             emotionKey: 'motivatie',      glow: '#EF4444', active: true },
  { id: 'fl6', quote: 'Vreugde begint bij kleine momenten.',        emotionKey: 'blijdschap',     glow: '#FFD700', active: true },
  { id: 'fl7', quote: 'De storm duurt nooit eeuwig.',               emotionKey: 'stress',         glow: '#F97316', active: true },
  { id: 'fl8', quote: 'Je bent nooit zo alleen als je denkt.',      emotionKey: 'alleen',         glow: '#A78BFA', active: true },
];

const DEFAULT_TOT = [
  { id: 'tot1', a: 'Roem',              b: 'Rust',         revealA: 'Je droomt groot. Vergeet je kern niet.',         revealB: 'Jij kiest bewust. Dat is een van de sterkste dingen.',  emotionKeyA: 'motivatie', emotionKeyB: 'moe',    glowA: '#FFD700', glowB: '#6B9FD4', active: true },
  { id: 'tot2', a: 'Druk leven',        b: 'Rustig leven', revealA: 'Jij houdt van beweging. Zorg voor jezelf.',       revealB: 'Stilte is kracht. Jij weet wat je nodig hebt.',          emotionKeyA: 'stress',    emotionKeyB: 'moe',    glowA: '#F97316', glowB: '#6B9FD4', active: true },
  { id: 'tot3', a: 'Alleen zijn',       b: 'Omringd zijn', revealA: 'Ruimte voor jezelf is heilig.',                   revealB: 'Verbinding is jouw kracht.',                              emotionKeyA: 'alleen',    emotionKeyB: 'blijdschap', glowA: '#A78BFA', glowB: '#FFD700', active: true },
  { id: 'tot4', a: 'Droom groot',       b: 'Leef nu',      revealA: 'Jij bent een dromer. Dromen zijn de start.',      revealB: 'Aanwezig zijn is zeldzaam.',                              emotionKeyA: 'motivatie', emotionKeyB: 'blijdschap', glowA: '#EF4444', glowB: '#FFD700', active: true },
];

// ── Section tab type ──────────────────────────────────────────
type TabKey = 'wheel' | 'dice' | 'flip' | 'tot';

const TABS: { key: TabKey; label: string; icon: string }[] = [
  { key: 'wheel', label: 'Rad segmenten',    icon: '🎡' },
  { key: 'dice',  label: 'Dobbelstenen',     icon: '🎲' },
  { key: 'flip',  label: 'Flip kaarten',     icon: '🃏' },
  { key: 'tot',   label: 'This or That',     icon: '🔥' },
];

function newId(prefix: string) { return `${prefix}_${Date.now()}`; }

type AnyItem = Record<string, string | number | boolean>;

interface GenericListProps {
  items: AnyItem[];
  renderItem: (item: AnyItem) => React.ReactNode;
  onToggle: (id: string) => void;
  onEdit: (item: AnyItem) => void;
  onDelete: (id: string) => void;
  onAdd: () => void;
  addLabel: string;
}

function GenericList({ items, renderItem, onToggle, onEdit, onDelete, onAdd, addLabel }: GenericListProps) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 14 }}>
        <AdminBtn variant="primary" onClick={onAdd}>
          <Plus className="w-4 h-4 inline mr-1.5" />{addLabel}
        </AdminBtn>
      </div>
      <div className="ide-adm-list">
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.div
              key={item.id as string}
              className="ide-adm-list-item"
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.28 }}
            >
              <div className="ide-adm-list-item-left" style={{ flex: 1, minWidth: 0 }}>
                {renderItem(item)}
              </div>
              <div className="ide-adm-list-item-actions">
                <TogglePill active={item.active as boolean} onChange={() => onToggle(item.id as string)} />
                <button className="ide-adm-icon-btn" onClick={() => onEdit(item)}><Pencil className="w-3.5 h-3.5" /></button>
                <button className="ide-adm-icon-btn ide-adm-icon-btn-danger" onClick={() => onDelete(item.id as string)}><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {items.length === 0 && <div className="ide-adm-empty">Geen items gevonden.</div>}
      </div>
    </div>
  );
}

export default function ActivitiesPage() {
  const [tab, setTab]         = useState<TabKey>('wheel');
  const [wheel, setWheel]     = useState(DEFAULT_WHEEL);
  const [dice,  setDice]      = useState(DEFAULT_DICE);
  const [flip,  setFlip]      = useState(DEFAULT_FLIP);
  const [tot,   setTot]       = useState(DEFAULT_TOT);
  const [modal, setModal]     = useState<{ key: TabKey; item: AnyItem | null } | null>(null);
  const [draft, setDraft]     = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<{ key: TabKey; id: string } | null>(null);

  useEffect(() => {
    setWheel(loadOrDefault(KEYS.wheel, DEFAULT_WHEEL));
    setDice( loadOrDefault(KEYS.dice,  DEFAULT_DICE));
    setFlip( loadOrDefault(KEYS.flip,  DEFAULT_FLIP));
    setTot(  loadOrDefault(KEYS.tot,   DEFAULT_TOT));
  }, []);

  function saveWheel(list: typeof DEFAULT_WHEEL) { setWheel(list); persist(KEYS.wheel, list); }
  function saveDice( list: typeof DEFAULT_DICE)  { setDice(list);  persist(KEYS.dice,  list); }
  function saveFlip( list: typeof DEFAULT_FLIP)  { setFlip(list);  persist(KEYS.flip,  list); }
  function saveTot(  list: typeof DEFAULT_TOT)   { setTot(list);   persist(KEYS.tot,   list); }

  function openAdd(key: TabKey) {
    const defaults: Record<TabKey, Record<string, string>> = {
      wheel: { label: '', emoji: '❤️', emotionKey: 'hoop', color: '#EC4899', mood: '', active: 'true' },
      dice:  { icon: '⭐', challenge: '', message: '', emotionKey: 'hoop', active: 'true' },
      flip:  { quote: '', emotionKey: 'hoop', glow: '#EC4899', active: 'true' },
      tot:   { a: '', b: '', revealA: '', revealB: '', emotionKeyA: 'hoop', emotionKeyB: 'motivatie', glowA: '#EC4899', glowB: '#EF4444', active: 'true' },
    };
    setDraft(defaults[key]);
    setModal({ key, item: null });
  }

  function openEdit(key: TabKey, item: AnyItem) {
    const d: Record<string, string> = {};
    Object.entries(item).forEach(([k, v]) => { d[k] = String(v); });
    setDraft(d);
    setModal({ key, item });
  }

  function closeModal() { setModal(null); setDraft({}); }

  function submitModal() {
    if (!modal) return;
    const { key, item } = modal;
    const isNew = item === null;

    if (key === 'wheel') {
      const entry = { id: isNew ? newId('w') : item!.id as string, label: draft.label, emoji: draft.emoji, emotionKey: draft.emotionKey, color: draft.color, mood: draft.mood, active: draft.active === 'true' };
      saveWheel(isNew ? [entry, ...wheel] : wheel.map(x => x.id === entry.id ? entry : x));
    } else if (key === 'dice') {
      const entry = { id: isNew ? newId('d') : item!.id as string, value: isNew ? dice.length + 1 : item!.value as number, icon: draft.icon, challenge: draft.challenge, message: draft.message, emotionKey: draft.emotionKey, active: draft.active === 'true' };
      saveDice(isNew ? [entry, ...dice] : dice.map(x => x.id === entry.id ? entry : x));
    } else if (key === 'flip') {
      const entry = { id: isNew ? newId('fl') : item!.id as string, quote: draft.quote, emotionKey: draft.emotionKey, glow: draft.glow, active: draft.active === 'true' };
      saveFlip(isNew ? [entry, ...flip] : flip.map(x => x.id === entry.id ? entry : x));
    } else if (key === 'tot') {
      const entry = { id: isNew ? newId('tot') : item!.id as string, a: draft.a, b: draft.b, revealA: draft.revealA, revealB: draft.revealB, emotionKeyA: draft.emotionKeyA, emotionKeyB: draft.emotionKeyB, glowA: draft.glowA, glowB: draft.glowB, active: draft.active === 'true' };
      saveTot(isNew ? [entry, ...tot] : tot.map(x => x.id === entry.id ? entry : x));
    }
    closeModal();
  }

  function toggleItem(key: TabKey, id: string) {
    if (key === 'wheel') saveWheel(wheel.map(x => x.id === id ? { ...x, active: !x.active } : x));
    if (key === 'dice')  saveDice( dice .map(x => x.id === id ? { ...x, active: !x.active } : x));
    if (key === 'flip')  saveFlip( flip .map(x => x.id === id ? { ...x, active: !x.active } : x));
    if (key === 'tot')   saveTot(  tot  .map(x => x.id === id ? { ...x, active: !x.active } : x));
  }

  function deleteItem(key: TabKey, id: string) {
    if (key === 'wheel') saveWheel(wheel.filter(x => x.id !== id));
    if (key === 'dice')  saveDice( dice .filter(x => x.id !== id));
    if (key === 'flip')  saveFlip( flip .filter(x => x.id !== id));
    if (key === 'tot')   saveTot(  tot  .filter(x => x.id !== id));
    setDeleteTarget(null);
  }

  // Render helpers per tab
  function renderWheel(item: AnyItem) {
    const meta = EMOTION_META[item.emotionKey as string];
    return (
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <span style={{ fontSize: '1.1rem' }}>{item.emoji as string}</span>
          <span className="ide-adm-list-text">{item.label as string}</span>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: item.color as string, flexShrink: 0 }} />
        </div>
        <div className="ide-adm-list-meta-row">
          {meta && <Badge label={meta.label} color={meta.glow} />}
          <span className="ide-adm-list-date" style={{ fontStyle: 'italic' }}>"{(item.mood as string).slice(0, 40)}…"</span>
        </div>
      </div>
    );
  }

  function renderDice(item: AnyItem) {
    const meta = EMOTION_META[item.emotionKey as string];
    return (
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <span style={{ fontSize: '1.1rem' }}>{item.icon as string}</span>
          <span className="ide-adm-list-text">{(item.challenge as string).slice(0, 48)}…</span>
        </div>
        <div className="ide-adm-list-meta-row">
          {meta && <Badge label={meta.label} color={meta.glow} />}
        </div>
      </div>
    );
  }

  function renderFlip(item: AnyItem) {
    const meta = EMOTION_META[item.emotionKey as string];
    return (
      <div>
        <p className="ide-adm-list-text">"{item.quote as string}"</p>
        <div className="ide-adm-list-meta-row">
          {meta && <Badge label={meta.label} color={meta.glow} />}
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: item.glow as string }} />
        </div>
      </div>
    );
  }

  function renderTot(item: AnyItem) {
    return (
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="ide-adm-list-text" style={{ color: item.glowA as string }}>{item.a as string}</span>
          <span className="ide-adm-list-date">vs</span>
          <span className="ide-adm-list-text" style={{ color: item.glowB as string }}>{item.b as string}</span>
        </div>
      </div>
    );
  }

  const COUNTS: Record<TabKey, number> = {
    wheel: wheel.filter(x => x.active).length,
    dice:  dice.filter(x => x.active).length,
    flip:  flip.filter(x => x.active).length,
    tot:   tot.filter(x => x.active).length,
  };

  const ITEMS: Record<TabKey, AnyItem[]> = {
    wheel: wheel as unknown as AnyItem[],
    dice:  dice  as unknown as AnyItem[],
    flip:  flip  as unknown as AnyItem[],
    tot:   tot   as unknown as AnyItem[],
  };

  const RENDERERS: Record<TabKey, (item: AnyItem) => React.ReactNode> = {
    wheel: renderWheel,
    dice:  renderDice,
    flip:  renderFlip,
    tot:   renderTot,
  };

  const ADD_LABELS: Record<TabKey, string> = {
    wheel: 'Segment toevoegen',
    dice:  'Uitdaging toevoegen',
    flip:  'Kaart toevoegen',
    tot:   'Vraag toevoegen',
  };

  // Modal fields per tab
  function renderModalFields() {
    if (!modal) return null;
    const { key } = modal;

    const emotionOpts = Object.entries(EMOTION_META).map(([k, v]) => (
      <option key={k} value={k}>{v.emoji} {v.label}</option>
    ));

    if (key === 'wheel') return (
      <>
        <FormField label="Label"><AdminInput value={draft.label ?? ''} onChange={e => setDraft(d => ({ ...d, label: e.target.value }))} placeholder="Bijv. Hoop" /></FormField>
        <FormField label="Emoji"><AdminInput value={draft.emoji ?? ''} onChange={e => setDraft(d => ({ ...d, emoji: e.target.value }))} placeholder="❤️" /></FormField>
        <FormField label="Kleur"><AdminInput type="color" value={draft.color ?? '#EC4899'} onChange={e => setDraft(d => ({ ...d, color: e.target.value }))} style={{ width: 48, height: 36, padding: 2, borderRadius: 8, cursor: 'pointer' }} /></FormField>
        <FormField label="Emotie"><AdminSelect value={draft.emotionKey ?? 'hoop'} onChange={e => setDraft(d => ({ ...d, emotionKey: e.target.value }))}>{emotionOpts}</AdminSelect></FormField>
        <FormField label="Mood tekst"><AdminInput value={draft.mood ?? ''} onChange={e => setDraft(d => ({ ...d, mood: e.target.value }))} placeholder="Korte zin bij het segment" /></FormField>
      </>
    );

    if (key === 'dice') return (
      <>
        <FormField label="Icoon"><AdminInput value={draft.icon ?? '⭐'} onChange={e => setDraft(d => ({ ...d, icon: e.target.value }))} placeholder="⭐" /></FormField>
        <FormField label="Challenge"><AdminTextarea rows={2} value={draft.challenge ?? ''} onChange={e => setDraft(d => ({ ...d, challenge: e.target.value }))} placeholder="De sociale opdracht" /></FormField>
        <FormField label="Boodschap"><AdminInput value={draft.message ?? ''} onChange={e => setDraft(d => ({ ...d, message: e.target.value }))} placeholder="Inspirerende zin" /></FormField>
        <FormField label="Emotie"><AdminSelect value={draft.emotionKey ?? 'hoop'} onChange={e => setDraft(d => ({ ...d, emotionKey: e.target.value }))}>{emotionOpts}</AdminSelect></FormField>
      </>
    );

    if (key === 'flip') return (
      <>
        <FormField label="Quote"><AdminTextarea rows={2} value={draft.quote ?? ''} onChange={e => setDraft(d => ({ ...d, quote: e.target.value }))} placeholder='"Jij bent meer dan je denkt."' /></FormField>
        <FormField label="Emotie"><AdminSelect value={draft.emotionKey ?? 'hoop'} onChange={e => setDraft(d => ({ ...d, emotionKey: e.target.value }))}>{emotionOpts}</AdminSelect></FormField>
        <FormField label="Glow kleur"><AdminInput type="color" value={draft.glow ?? '#EC4899'} onChange={e => setDraft(d => ({ ...d, glow: e.target.value }))} style={{ width: 48, height: 36, padding: 2, borderRadius: 8, cursor: 'pointer' }} /></FormField>
      </>
    );

    if (key === 'tot') return (
      <>
        <FormField label="Optie A"><AdminInput value={draft.a ?? ''} onChange={e => setDraft(d => ({ ...d, a: e.target.value }))} placeholder="Bijv. Roem" /></FormField>
        <FormField label="Reveal A"><AdminInput value={draft.revealA ?? ''} onChange={e => setDraft(d => ({ ...d, revealA: e.target.value }))} placeholder="Boodschap bij keuze A" /></FormField>
        <FormField label="Kleur A"><AdminInput type="color" value={draft.glowA ?? '#EC4899'} onChange={e => setDraft(d => ({ ...d, glowA: e.target.value }))} style={{ width: 48, height: 36, padding: 2, borderRadius: 8, cursor: 'pointer' }} /></FormField>
        <FormField label="Optie B"><AdminInput value={draft.b ?? ''} onChange={e => setDraft(d => ({ ...d, b: e.target.value }))} placeholder="Bijv. Rust" /></FormField>
        <FormField label="Reveal B"><AdminInput value={draft.revealB ?? ''} onChange={e => setDraft(d => ({ ...d, revealB: e.target.value }))} placeholder="Boodschap bij keuze B" /></FormField>
        <FormField label="Kleur B"><AdminInput type="color" value={draft.glowB ?? '#EF4444'} onChange={e => setDraft(d => ({ ...d, glowB: e.target.value }))} style={{ width: 48, height: 36, padding: 2, borderRadius: 8, cursor: 'pointer' }} /></FormField>
      </>
    );

    return null;
  }

  return (
    <IdeAdminShell>
      <div className="ide-adm-page">
        <AdminPageHeader
          title="Activiteiten"
          sub="Beheer alle IDE activiteiten en hun inhoud"
        />

        {/* Tab row */}
        <div className="ide-adm-tab-row">
          {TABS.map(t => (
            <button
              key={t.key}
              className={`ide-adm-tab${tab === t.key ? ' ide-adm-tab-active' : ''}`}
              onClick={() => setTab(t.key)}
            >
              {t.icon} {t.label}
              <span className="ide-act-admin-count">({COUNTS[t.key]})</span>
            </button>
          ))}
        </div>

        {/* Active list */}
        <GenericList
          items={ITEMS[tab]}
          renderItem={RENDERERS[tab]}
          onToggle={id => toggleItem(tab, id)}
          onEdit={item => openEdit(tab, item)}
          onDelete={id => setDeleteTarget({ key: tab, id })}
          onAdd={() => openAdd(tab)}
          addLabel={ADD_LABELS[tab]}
        />
      </div>

      {/* Edit/Add modal */}
      <AnimatePresence>
        {modal && (
          <IdeAdminModal
            title={modal.item ? 'Bewerken' : ADD_LABELS[modal.key]}
            onClose={closeModal}
          >
            {renderModalFields()}
            <div className="ide-adm-modal-footer">
              <AdminBtn variant="ghost" onClick={closeModal}>Annuleer</AdminBtn>
              <AdminBtn variant="primary" onClick={submitModal}>
                {modal.item ? 'Opslaan' : 'Toevoegen'}
              </AdminBtn>
            </div>
          </IdeAdminModal>
        )}
      </AnimatePresence>

      {/* Delete confirm */}
      <AnimatePresence>
        {deleteTarget && (
          <IdeAdminModal title="Verwijderen?" onClose={() => setDeleteTarget(null)}>
            <p className="ide-adm-page-sub">Dit kan niet ongedaan worden gemaakt.</p>
            <div className="ide-adm-modal-footer">
              <AdminBtn variant="ghost" onClick={() => setDeleteTarget(null)}>Annuleer</AdminBtn>
              <AdminBtn variant="danger" onClick={() => deleteItem(deleteTarget.key, deleteTarget.id)}>Verwijderen</AdminBtn>
            </div>
          </IdeAdminModal>
        )}
      </AnimatePresence>
    </IdeAdminShell>
  );
}
