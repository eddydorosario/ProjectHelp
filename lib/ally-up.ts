export type AllyUpGroup = 'SPORT' | 'MEDIA' | 'CULTUUR' | 'PROFESSIONALS';

export interface AllyUpGroupConfig {
  name: AllyUpGroup;
  image: string;
  accent: string;
  soft: string;
  description: string;
}

export const ALLY_UP_URL = 'https://projecthelp.nl/ally-up';

export const ALLY_UP_GROUPS: AllyUpGroupConfig[] = [
  { name: 'SPORT', image: '/assets/images/logos/SPORT.jpg', accent: '#18b82a', soft: '#0e7f21', description: 'Ontdek jouw sportieve talent, werk samen en motiveer anderen.' },
  { name: 'MEDIA', image: '/assets/images/logos/MEDIA.jpg', accent: '#1769d1', soft: '#0c3e7d', description: 'Maak verhalen met foto, video, social media, livestreams en techniek.' },
  { name: 'CULTUUR', image: '/assets/images/logos/CULTUUR.jpg', accent: '#f59e0b', soft: '#9a5a00', description: 'Geef jouw creativiteit ruimte met muziek, dans, theater en meer.' },
  { name: 'PROFESSIONALS', image: '/assets/images/logos/PROFESSIONALS.jpg', accent: '#f52b43', soft: '#a71d2d', description: 'Leer nieuwe vaardigheden en bouw aan jouw toekomst.' },
];

export const getAllyUpGroup = (name: string) => ALLY_UP_GROUPS.find(group => group.name === name);

export const normalizeWhatsAppForClient = (value: string) => {
  let phone = value.replace(/[^0-9+]/g, '');
  if (phone.startsWith('00')) phone = `+${phone.slice(2)}`;
  else if (phone.startsWith('0')) phone = `+31${phone.slice(1)}`;
  return phone;
};

export const isValidWhatsApp = (value: string) => /^\+[0-9]{8,15}$/.test(normalizeWhatsAppForClient(value));
