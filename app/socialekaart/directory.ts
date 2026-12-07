import type { SocialContact } from '@/lib/types';

export const categories = {
  geld: 'Geld & schulden',
  wonen: 'Wonen & opvang',
  zorg: 'Zorg & welzijn',
  jongeren: 'Jeugd & gezin',
  werk: 'Werk & opleiding',
  ontmoeten: 'Ontmoeten',
  juridisch: 'Juridische hulp',
  overig: 'Overig',
};

export const amsterdamDistricts = [
  'Centrum', 'Nieuw-West', 'Noord', 'Oost', 'West', 'Zuid', 'Zuidoost', 'Weesp en Driemond',
];

export const localDirectory = 'https://www.digitale-sociale-kaart.nl/';
export const municipalSupport = 'https://www.regelhulp.nl/onderwerpen/clientondersteuning/overzicht-per-gemeente';

type HelpSource = {
  name: string;
  city?: string;
  categories: (keyof typeof categories)[];
  description: string;
  keywords: string;
  url: string;
};

export const helpSources: HelpSource[] = [
  {
    name: 'Buurtteam Amsterdam',
    city: 'Amsterdam',
    categories: ['geld', 'wonen', 'zorg', 'werk', 'ontmoeten'],
    description: 'Vind met je postcode een buurtteam voor vragen over bijvoorbeeld zorg, geld, wonen of werk.',
    keywords: 'wijkteam welzijn buurt postcode eenzaamheid mantelzorg sociaal loket',
    url: 'https://www.buurtteamamsterdam.nl/vind-uw-buurtteam/',
  },
  {
    name: 'Schuldhulp Amsterdam',
    city: 'Amsterdam',
    categories: ['geld'],
    description: 'Bekijk waar je in Amsterdam terechtkunt met schulden of onbetaalde rekeningen.',
    keywords: 'gemeente toeslagen inkomen betalingsachterstand armoede',
    url: 'https://www.amsterdam.nl/schuldhulpverlening',
  },
  {
    name: 'Zorg en ondersteuning in Amsterdam',
    city: 'Amsterdam',
    categories: ['zorg', 'wonen'],
    description: 'Vind gemeentelijke hulp, van ondersteuning thuis tot aanpassingen in je woning.',
    keywords: 'gemeente wmo mantelzorg hulpmiddelen wonen cliëntondersteuning',
    url: 'https://www.amsterdam.nl/zorg-en-ondersteuning/',
  },
  {
    name: 'Regelhulp',
    categories: ['zorg', 'jongeren'],
    description: 'Wegwijzer van het ministerie van VWS voor zorg, jeugdhulp en ondersteuning.',
    keywords: 'wmo jeugd mantelzorg hulp thuis beperking cliëntondersteuning',
    url: 'https://www.regelhulp.nl/',
  },
  {
    name: 'Geldfit',
    categories: ['geld'],
    description: 'Stel je geldvraag en vind hulp bij schulden, toeslagen of betalingsproblemen.',
    keywords: 'financiën budget stress inkomen armoede',
    url: 'https://geldfit.nl/',
  },
  {
    name: 'De Kindertelefoon',
    categories: ['jongeren', 'zorg'],
    description: 'Kinderen en jongeren kunnen gratis en anoniem praten met een vrijwilliger.',
    keywords: 'jeugd mentaal luisterend oor school eenzaamheid pesten stress gezin',
    url: 'https://www.kindertelefoon.nl/',
  },
  {
    name: 'Het Juridisch Loket',
    categories: ['juridisch', 'wonen', 'werk'],
    description: 'Eerste hulp bij juridische vragen over onder meer wonen, werk, familie en schulden.',
    keywords: 'recht huur ontslag uitkering advocaat contract',
    url: 'https://www.juridischloket.nl/',
  },
];

export function normalize(value: string) {
  return value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function matchesSearch(query: string, values: string[]) {
  const searchable = normalize(values.join(' '));
  return normalize(query).split(/\s+/).every(word => searchable.includes(word));
}

export function matchesArea(contact: SocialContact, city: string, district: string) {
  return !city || contact.nationwide || (
    normalize(city) === normalize(contact.city) &&
    (!district || !contact.district || normalize(district) === normalize(contact.district))
  );
}

export function httpUrl(value: string) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}
