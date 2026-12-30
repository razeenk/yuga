import { GenderOption } from '../types';

/**
 * Resolves the delegate avatar image path based on gender and participant name.
 * Uses `char/female1.png` when the candidate is female and their name is
 * Rufaida / Rufaida VP (or a related variant).
 */
export function getDelegateAvatarPath(gender: GenderOption, name?: string): string {
  const base = import.meta.env.BASE_URL || '/';
  if (gender !== 'Female') {
    return `${base}char/male.png`;
  }

  const compactName = (name ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (compactName.includes('rufaida')) {
    return `${base}char/female1.png`;
  }

  return `${base}char/female.png`;
}
