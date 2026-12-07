'use client';

import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUpRight, Compass, Globe2, LockKeyhole, MapPin, Search } from 'lucide-react';
import { categories, amsterdamDistricts, helpSources, localDirectory, municipalSupport, matchesSearch, normalize } from './directory';
import { MyNetwork } from './my-network';
import styles from './socialekaart.module.css';

export function Socialekaart() {
  const [view, setView] = useState<'help' | 'network'>('help');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [places, setPlaces] = useState<string[]>([]);
  const isAmsterdam = normalize(city) === 'amsterdam';
  const area = city.trim() || 'Heel Nederland';
  const sources = helpSources.filter(source => {
    const matchesCity = !source.city || !city.trim() || normalize(city) === normalize(source.city);
    return matchesCity && (!category || source.categories.some(value => value === category)) &&
      matchesSearch(query, [source.name, source.description, source.keywords, source.city || '', ...source.categories.map(value => categories[value])]);
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (normalize(params.get('gebied') ?? '') === 'amsterdam') setCity('Amsterdam');
  }, []);

  function selectCity(value: string, shortcut = false) {
    setCity(value);
    if (normalize(value) !== normalize(city)) setDistrict('');
    const url = new URL(window.location.href);
    if (shortcut && value) url.searchParams.set('gebied', value);
    else if (!value || normalize(value) !== 'amsterdam') url.searchParams.delete('gebied');
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url);
  }

  function selectView(value: typeof view) {
    if (value !== view) setQuery('');
    setView(value);
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.shell}>
          <a className={styles.brand} href="/" aria-label="Project HELP home">
            <img src="/HELP_LOGO_geel.png" alt="Project HELP" width={94} height={36} />
          </a>
          <a className={styles.jump} href="#mijn-zoekgebied"><MapPin size={16} aria-hidden /> Zoekgebied <ArrowDown size={14} aria-hidden /></a>
        </div>
      </header>

      <section className={styles.hero} aria-labelledby="socialekaart-titel">
        <div className={styles.shell}>
          <div className={styles.heroContent}>
            <span className={styles.eyebrow}><Compass size={18} aria-hidden /> Project HELP</span>
            <h1 id="socialekaart-titel">Sociale Kaart<span>.</span></h1>
            <p>Vind hulp in de buurt of in heel Nederland. Bewaar de mensen en organisaties die je kent in je eigen netwerk.</p>
          </div>
        </div>
      </section>

      <div className={styles.shell}>
        <nav className={styles.navigation} aria-label="Sociale Kaart">
          <button type="button" aria-pressed={view === 'help'} onClick={() => selectView('help')}><Compass size={19} aria-hidden /> Hulp vinden</button>
          <button type="button" aria-pressed={view === 'network'} onClick={() => selectView('network')}><LockKeyhole size={18} aria-hidden /> Mijn netwerk</button>
        </nav>

        <section className={styles.filters} id="mijn-zoekgebied" aria-label="Zoekfilters">
          <div className={styles.areaChoices} role="group" aria-label="Snel een gebied kiezen">
            <button type="button" aria-pressed={!city.trim()} onClick={() => selectCity('')}><Globe2 size={16} aria-hidden /> Heel Nederland</button>
            <button type="button" aria-pressed={isAmsterdam} onClick={() => selectCity('Amsterdam', true)}><MapPin size={16} aria-hidden /> Amsterdam</button>
          </div>
          <div className={styles.filterFields}>
            <label>
              <span>{view === 'help' ? 'Waar zoek je hulp voor?' : 'Welk contact zoek je?'}</span>
              <span className={styles.searchField}>
                <Search size={19} aria-hidden />
                <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={view === 'help' ? 'Bijv. schulden, wonen of zorg' : 'Naam, organisatie of hulpvraag'} />
              </span>
            </label>
            <label>
              <span>Plaats of gemeente</span>
              <input value={city} onChange={event => selectCity(event.target.value)} list="socialekaart-plaatsen" placeholder="Bijv. Amsterdam of Utrecht" maxLength={100} />
              <datalist id="socialekaart-plaatsen">
                {['Amsterdam', ...places.filter(place => normalize(place) !== 'amsterdam')].map(place => <option key={place} value={place} />)}
              </datalist>
            </label>
            <label>
              <span>Onderwerp</span>
              <select value={category} onChange={event => setCategory(event.target.value)}>
                <option value="">Alle onderwerpen</option>
                {Object.entries(categories).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
              </select>
            </label>
            {isAmsterdam && <label>
              <span>Stadsdeel</span>
              <select value={district} onChange={event => setDistrict(event.target.value)}>
                <option value="">Alle stadsdelen</option>
                {amsterdamDistricts.map(name => <option key={name}>{name}</option>)}
              </select>
            </label>}
            {view === 'network' && city.trim() && !isAmsterdam && <label>
              <span>Wijk of deelgebied</span>
              <input value={district} onChange={event => setDistrict(event.target.value)} placeholder="Alle wijken" maxLength={100} />
            </label>}
          </div>
        </section>

        <section className={styles.results} hidden={view !== 'help'} aria-labelledby="hulpbronnen">
          <div className={styles.sectionHeading}>
            <div>
              <h2 id="hulpbronnen">Hulpbronnen</h2>
              <p>{city.trim() ? [area, district, 'ook landelijke hulp'].filter(Boolean).join(' · ') : area}</p>
            </div>
            <span aria-live="polite">{sources.length} {sources.length === 1 ? 'bron' : 'bronnen'}</span>
          </div>
          {district && isAmsterdam && <p className={styles.note}>Bij Buurtteam Amsterdam vind je de locatie voor je postcode. De Amsterdamse bronnen hieronder zijn voor de hele stad.</p>}
          {sources.length > 0 ? <div className={styles.grid}>
            {sources.map(source => (
              <a className={styles.sourceCard} href={source.url} key={source.name} target="_blank" rel="noopener noreferrer">
                <div className={styles.cardTop}>
                  <span className={styles.cardLocation}>{source.city ? <MapPin size={15} aria-hidden /> : <Globe2 size={15} aria-hidden />}{source.city || 'Landelijk'}</span>
                  <ArrowUpRight size={20} aria-hidden />
                </div>
                <h3>{source.name}</h3>
                <p>{source.description}</p>
              </a>
            ))}
          </div> : <p className={styles.note}>Geen bron gevonden voor deze filters. Probeer een ander zoekwoord of zoek verder bij een van de overzichten hieronder.</p>}
          <aside className={styles.more} aria-labelledby="lokale-hulp">
            <div>
              <h3 id="lokale-hulp">Meer hulp in de buurt</h3>
              <p>Kies je woonplaats of gemeente in een van deze overzichten.</p>
            </div>
            <div className={styles.moreLinks}>
              <a href={localDirectory} target="_blank" rel="noopener noreferrer">Digitale Sociale Kaart <ArrowUpRight size={16} aria-hidden /></a>
              <a href={municipalSupport} target="_blank" rel="noopener noreferrer">Cliëntondersteuning per gemeente <ArrowUpRight size={16} aria-hidden /></a>
            </div>
          </aside>
        </section>

        <MyNetwork active={view === 'network'} city={city.trim()} district={district} category={category} query={query} onPlacesChange={setPlaces} />
      </div>
    </main>
  );
}
