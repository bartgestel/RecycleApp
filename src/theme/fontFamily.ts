import { typography } from './index';

export type FontWeight = '500' | '700' | '800';

export function fontFamily(weight: FontWeight): string {
  if (weight === '800') return typography.family.extra;
  if (weight === '700') return typography.family.bold;
  return typography.family.medium;
}
