import type { HelpWallPost } from '@/lib/types';

export type CardType = 'quote' | 'photo' | 'cinematic' | 'featured';

export interface CardStyle {
  type: CardType;
  width: number;
  featured?: boolean;
}

const CINEMATIC_IMAGES = [
  'https://images.pexels.com/photos/34742289/pexels-photo-34742289.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/36475851/pexels-photo-36475851.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/29347337/pexels-photo-29347337.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/3728298/pexels-photo-3728298.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/37126886/pexels-photo-37126886.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/316820/pexels-photo-316820.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/15296464/pexels-photo-15296464.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/9488191/pexels-photo-9488191.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
];

export function getCardType(post: HelpWallPost, index: number): CardType {
  if (post.is_featured) return 'featured';
  if (post.image_url) return 'photo';
  const pattern = index % 10;
  if (pattern === 3 || pattern === 7) return 'cinematic';
  return 'quote';
}

export function getCardWidth(type: CardType, viewport: 'mobile' | 'tablet' | 'desktop'): number {
  if (viewport === 'mobile') {
    if (typeof window !== 'undefined') {
      const maxW = window.innerWidth - 32;
      const desired = type === 'featured' ? 220 : 200;
      return Math.min(desired, maxW);
    }
    return type === 'featured' ? 220 : 200;
  }
  if (viewport === 'tablet') {
    return type === 'featured' ? 270 : 240;
  }
  return type === 'featured' ? 300 : 260;
}

export function getCinematicImage(seed: number): string {
  return CINEMATIC_IMAGES[seed % CINEMATIC_IMAGES.length];
}
