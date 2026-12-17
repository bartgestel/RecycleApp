import { Outfit_500Medium, Outfit_700Bold, Outfit_800ExtraBold } from '@expo-google-fonts/outfit';

import { typography } from './index';

export const fontAssets = {
  [typography.family.medium]: Outfit_500Medium,
  [typography.family.bold]: Outfit_700Bold,
  [typography.family.extra]: Outfit_800ExtraBold,
};

export type FontWeight = '500' | '700' | '800';

export function fontFamily(weight: FontWeight): string {
  if (weight === '800') return typography.family.extra;
  if (weight === '700') return typography.family.bold;
  return typography.family.medium;
}
