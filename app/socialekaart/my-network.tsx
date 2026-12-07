'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Building2, ExternalLink, LockKeyhole, LogOut, Mail, MapPin, Pencil, Phone, Plus, Trash2 } from 'lucide-react';
import { signInWithEmail } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import type { SocialContact, SocialContactFields } from '@/lib/types';
import { amsterdamDistricts, categories, httpUrl, matchesArea, matchesSearch, normalize } from './directory';
import styles from './socialekaart.module.css';

type NetworkProps = {
  active: boolean;
  city: string;
  district: string;
  category: string;
  query: string;
  onPlacesChange: (places: string[]) => void;
};

// The shared client's generated types predate this table, so queries go through
// the codebase's untyped-table pattern and results are checked explicitly.
const contactsTable = () => supabase.from('socialekaart_contacts') as any;
const PAGE_SIZE = 200;

export function MyNetwork({ active, city, district, category, query, onPlacesChange }: NetworkProps) {
  const [ownerId, setOwnerId] = useState<string | null | undefined>();
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    if (active) setOpened(true);
  }, [active]);

  useEffect(() => {
    if (!opened) return;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setOwnerId(session?.user.id ?? null);
    });
    return () => subscription.unsubscribe();
  }, [opened]);

  useEffect(() => {
    if (!ownerId) onPlacesChange([]);
  }, [ownerId, onPlacesChange]);

  return (
    <section className={styles.results} hidden={!active} aria-labelledby="netwerk-titel">
      <div className={styles.sectionHeading}>
        <div>
          <h2 id="netwerk-titel">Mijn netwerk</h2>
          <p>Je eigen contacten, zichtbaar voor jouw account.</p>
        </div>
      </div>
      {ownerId === undefined && active && <p role="status">Aanmelding controleren…</p>}
      {ownerId === null && <SignIn />}
      {ownerId && <Contacts key={ownerId} ownerId={ownerId} city={city} district={district} category={category} query={query} onPlacesChange={onPlacesChange} />}
    </section>
  );
}

function SignIn() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setPending(true);
    setError('');
    try {
      const result = await signInWithEmail(String(fields.get('email')).trim(), String(fields.get('password')));
      if (result.error) setError('Inloggen is niet gelukt. Controleer je e-mailadres en wachtwoord.');
    } catch {
      setError('Verbinding mislukt. Probeer het opnieuw.');
    } finally {
      setPending(false);
    }
  }

  return (
    <form className={styles.formCard} onSubmit={submit}>
      <div className={styles.formTitle}><LockKeyhole size={20} aria-hidden /><h3>Inloggen</h3></div>
      <p>Gebruik je Project HELP-account om je contacten op je telefoon en computer te openen.</p>
      <label>E-mailadres<input type="email" name="email" autoComplete="username" required /></label>
      <label>Wachtwoord<input type="password" name="password" autoComplete="current-password" required /></label>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <button className={styles.primary} disabled={pending}>{pending ? 'Inloggen…' : 'Inloggen'}</button>
    </form>
  );
}

type ContactProps = Omit<NetworkProps, 'active'> & { ownerId: string };

function Contacts({ ownerId, city, district, category, query, onPlacesChange }: ContactProps) {
  const [contacts, setContacts] = useState<SocialContact[]>([]);
  const [loadVersion, setLoadVersion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [editor, setEditor] = useState<{ contact?: SocialContact; city: string; district: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const all: SocialContact[] = [];
      let cursor = '';
      setLoading(true);
      setLoadError(false);

      try {
        for (;;) {
          let request = contactsTable().select('*').eq('owner_id', ownerId)
            .order('id').limit(PAGE_SIZE).abortSignal(controller.signal);
          if (cursor) request = request.gt('id', cursor);
          const { data, error } = await request;
          if (controller.signal.aborted) return;
          if (error || !data) throw error;
          all.push(...(data as SocialContact[]));
          if (data.length < PAGE_SIZE) break;
          cursor = data[data.length - 1].id;
        }
        setContacts(all);
      } catch {
        if (!controller.signal.aborted) setLoadError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void load();
    return () => controller.abort();
  }, [ownerId, loadVersion]);

  useEffect(() => {
    const cities = new Map<string, string>();
    for (const contact of contacts) {
      if (contact.city) cities.set(normalize(contact.city), contact.city);
    }
    onPlacesChange(Array.from(cities.values()).sort((a, b) => a.localeCompare(b, 'nl')));
  }, [contacts, onPlacesChange]);

  const filtered = contacts.filter(contact => matchesArea(contact, city, district) &&
    (!category || category === contact.category) &&
    matchesSearch(query, [contact.name, contact.organization, contact.city, contact.district, contact.description,
      categories[contact.category as keyof typeof categories] || '']))
    .sort((a, b) => a.name.localeCompare(b.name, 'nl'));

  async function save(values: SocialContactFields) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const existing = editor?.contact;
      const { data, error } = await (existing
        ? contactsTable().update(values).eq('id', existing.id).eq('owner_id', ownerId)
        : contactsTable().insert({ ...values, owner_id: ownerId }))
        .select('*').maybeSingle();
      if (error || !data) throw error;
      const saved = data as SocialContact;
      setContacts(current => [...current.filter(contact => contact.id !== saved.id), saved]);
      setEditor(null);
      setNotice(existing ? 'Wijzigingen opgeslagen.' : 'Contact toegevoegd.');
    } catch {
      setError('Opslaan is niet gelukt. Je invoer staat er nog. Probeer het opnieuw.');
    } finally {
      setBusy(false);
    }
  }

  async function remove(contact: SocialContact) {
    if (!window.confirm(`Wil je ${contact.name} uit je netwerk verwijderen?`)) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await contactsTable().delete()
        .eq('id', contact.id).eq('owner_id', ownerId).select('id').maybeSingle();
      if (result.error || !result.data) throw result.error;
      setContacts(current => current.filter(item => item.id !== contact.id));
      setEditor(null);
      setNotice('Contact verwijderd.');
    } catch {
      setError('Verwijderen is niet gelukt. Probeer het opnieuw.');
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    setError('');
    try {
      const result = await supabase.auth.signOut({ scope: 'local' });
      if (result.error) throw result.error;
    } catch {
      setError('Uitloggen is niet gelukt. Probeer het opnieuw.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className={styles.networkActions}>
        <button type="button" className={styles.primary} disabled={busy || loading || loadError || !!editor} onClick={() => {
          setNotice('');
          setError('');
          setEditor({ city, district });
        }}><Plus size={19} aria-hidden /> Contact toevoegen</button>
        <button type="button" className={styles.secondary} disabled={busy} onClick={logout}><LogOut size={17} aria-hidden /> Uitloggen</button>
      </div>
      {notice && <p className={styles.note} role="status">{notice}</p>}
      {error && !editor && <p className={styles.error} role="alert">{error}</p>}
      {editor && <ContactForm key={editor.contact?.id || 'nieuw'} {...editor} busy={busy} error={error} onSave={save} onCancel={() => {
        setEditor(null);
        setError('');
      }} onRemove={remove} />}
      {loading && <p role="status">Contacten laden…</p>}
      {loadError && <p role="alert" className={styles.note}>Je contacten konden niet worden geladen. <button className={styles.secondary} onClick={() => setLoadVersion(version => version + 1)}>Opnieuw laden</button></p>}
      {!loading && !loadError && <>
        <p className={styles.count} aria-live="polite">{filtered.length} {filtered.length === 1 ? 'contact' : 'contacten'}{city && ` · ${[city, district].filter(Boolean).join(' / ')} · inclusief landelijke contacten`}</p>
        {filtered.length > 0 ? <div className={styles.grid}>
          {filtered.map(contact => <ContactCard key={contact.id} contact={contact} busy={busy || !!editor} onEdit={() => {
            setNotice('');
            setError('');
            setEditor({ contact, city: contact.city, district: contact.district });
          }} />)}
        </div> : <p className={styles.note}>{contacts.length ? 'Geen contacten voor deze filters.' : 'Voeg je eerste contact toe om je netwerk op te bouwen.'}</p>}
      </>}
    </>
  );
}

function ContactCard({ contact, busy, onEdit }: { contact: SocialContact; busy: boolean; onEdit: () => void }) {
  const website = httpUrl(contact.website);
  const phone = contact.phone.replace(/[^\d+]/g, '');

  return (
    <article className={styles.sourceCard}>
      <div className={styles.cardTop}>
        <span className={styles.cardLocation}><MapPin size={15} aria-hidden />{contact.nationwide ? 'Landelijk' : [contact.city, contact.district].filter(Boolean).join(' · ') || 'Gebied onbekend'}</span>
        <button className={styles.secondary} disabled={busy} onClick={onEdit} aria-label={`${contact.name} aanpassen`}><Pencil size={16} aria-hidden /> Aanpassen</button>
      </div>
      <h3>{contact.name}</h3>
      {contact.organization && <p className={styles.inline}><Building2 size={15} aria-hidden />{contact.organization}</p>}
      {contact.category !== 'overig' && <p>{categories[contact.category as keyof typeof categories]}</p>}
      {contact.description && <p className={styles.description}>{contact.description}</p>}
      {Boolean(phone || contact.email || website) && <div className={styles.contactLinks}>
        {phone && <a href={`tel:${phone}`} aria-label={`Bel ${contact.name}`}><Phone size={16} aria-hidden /> Bellen</a>}
        {contact.email && <a href={`mailto:${encodeURIComponent(contact.email).replace(/%40/g, '@')}`} aria-label={`Mail ${contact.name}`}><Mail size={16} aria-hidden /> Mailen</a>}
        {website && <a href={website} target="_blank" rel="noopener noreferrer" aria-label={`Website van ${contact.name}`}><ExternalLink size={16} aria-hidden /> Website</a>}
      </div>}
    </article>
  );
}

type FormProps = {
  contact?: SocialContact;
  city: string;
  district: string;
  busy: boolean;
  error: string;
  onSave: (values: SocialContactFields) => Promise<void>;
  onCancel: () => void;
  onRemove: (contact: SocialContact) => Promise<void>;
};

function ContactForm({ contact, city, district, busy, error, onSave, onCancel, onRemove }: FormProps) {
  const [nationwide, setNationwide] = useState(contact?.nationwide || false);
  const [formCity, setFormCity] = useState(city);
  const [formDistrict, setFormDistrict] = useState(district);
  const [validation, setValidation] = useState('');
  const amsterdam = normalize(formCity) === 'amsterdam';

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidation('');
    const fields = new FormData(event.currentTarget);
    const value = (key: string) => String(fields.get(key) ?? '').trim();
    const name = value('name');
    const website = value('website');
    const city = nationwide ? '' : formCity.trim();
    const district = city ? formDistrict.trim() : '';

    if (!name || (website && !httpUrl(website))) {
      setValidation(!name ? 'Vul een naam in.' : 'Gebruik een websiteadres dat begint met https:// of http://.');
      return;
    }

    void onSave({
      name, website, city, district, nationwide,
      organization: value('organization'), category: value('category'),
      phone: value('phone'), email: value('email'), description: value('description'),
    });
  }

  return (
    <form className={`${styles.formCard} ${styles.editor}`} onSubmit={submit}>
      <h3>{contact ? 'Contact aanpassen' : 'Nieuw contact'}</h3>
      <div className={styles.formGrid}>
        <label>Naam van persoon of organisatie<input name="name" defaultValue={contact?.name} maxLength={120} required autoFocus /></label>
        <label>Organisatie <small>(optioneel)</small><input name="organization" defaultValue={contact?.organization} maxLength={120} /></label>
        <label className={styles.check}><input type="checkbox" checked={nationwide} onChange={event => setNationwide(event.target.checked)} /> Werkt landelijk</label>
        {!nationwide && <>
          <label>Plaats of gemeente<input value={formCity} maxLength={100} onChange={event => {
            setFormCity(event.target.value);
            if (normalize(event.target.value) !== normalize(formCity)) setFormDistrict('');
          }} placeholder="Bijv. Amsterdam" /></label>
          {formCity.trim() && (amsterdam ? <label>Stadsdeel<select value={formDistrict} onChange={event => setFormDistrict(event.target.value)}>
              <option value="">Heel Amsterdam</option>
              {amsterdamDistricts.map(name => <option key={name}>{name}</option>)}
            </select></label> : <label>Wijk of deelgebied<input value={formDistrict} maxLength={100} onChange={event => setFormDistrict(event.target.value)} /></label>)}
        </>}
        <label>Onderwerp<select name="category" defaultValue={contact?.category || 'overig'}>
          {Object.entries(categories).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
        </select></label>
        <label>Telefoon<input type="tel" name="phone" defaultValue={contact?.phone} maxLength={40} /></label>
        <label>E-mailadres<input type="email" name="email" defaultValue={contact?.email} maxLength={254} /></label>
        <label>Website<input type="url" name="website" defaultValue={contact?.website} placeholder="https://" maxLength={2048} /></label>
      </div>
      <label>Waarmee kan dit contact helpen?
        <textarea name="description" rows={3} defaultValue={contact?.description} maxLength={800} />
      </label>
      {(validation || error) && <p className={styles.error} role="alert">{validation || error}</p>}
      <div className={styles.networkActions}>
        <button className={styles.primary} disabled={busy}>{busy ? 'Bezig…' : 'Opslaan'}</button>
        <button type="button" className={styles.secondary} onClick={onCancel} disabled={busy}>Annuleren</button>
        {contact && <button type="button" className={styles.danger} onClick={() => onRemove(contact)} disabled={busy}><Trash2 size={17} aria-hidden /> Verwijderen</button>}
      </div>
    </form>
  );
}
