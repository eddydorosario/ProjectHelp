import type { GetRealModule } from './types';

// Module registry — future prevention modules plug in here.
// Only modules with status 'available' link to a real experience.
export const GET_REAL_MODULES: GetRealModule[] = [
  {
    id: 'nicotine',
    index: '01',
    title: 'Roken & Vapen',
    tagline: 'Module 01',
    description:
      'Wat doet nicotine echt met jouw lichaam, mentale gezondheid en gevoel van rust?',
    status: 'available',
    href: '/getreal/nicotine',
  },
  {
    id: 'alcohol',
    index: '02',
    title: 'Alcohol',
    tagline: 'Module 02',
    description: 'Wat doet alcohol met jouw hoofd, slaap en keuzes?',
    status: 'soon',
  },
  {
    id: 'social-media',
    index: '03',
    title: 'Social media',
    tagline: 'Module 03',
    description: 'Hoe veel tijd en aandacht gaat er echt in?',
    status: 'soon',
  },
  {
    id: 'gaming',
    index: '04',
    title: 'Gaming',
    tagline: 'Module 04',
    description: 'Speel jij het spel, of speelt het spel jou?',
    status: 'soon',
  },
  {
    id: 'drugs',
    index: '05',
    title: 'Drugs',
    tagline: 'Module 05',
    description: 'De feiten, zonder filters en zonder paniek.',
    status: 'soon',
  },
  {
    id: 'gokken',
    index: '06',
    title: 'Gokken',
    tagline: 'Module 06',
    description: 'Hoe werkt het systeem achter de winst?',
    status: 'soon',
  },
  {
    id: 'stress',
    index: '07',
    title: 'Stress',
    tagline: 'Module 07',
    description: 'Waar komt het vandaan en wat helpt echt?',
    status: 'soon',
  },
  {
    id: 'slaap',
    index: '08',
    title: 'Slaap',
    tagline: 'Module 08',
    description: 'Waarom slaap de basis is van alles.',
    status: 'soon',
  },
  {
    id: 'mentale-gezondheid',
    index: '09',
    title: 'Mentale gezondheid',
    tagline: 'Module 09',
    description: 'Hoe voel je je eigen banden?',
    status: 'soon',
  },
];

export function getModule(id: string): GetRealModule | undefined {
  return GET_REAL_MODULES.find(m => m.id === id);
}
