import type { ComponentType } from 'react';
import type { LucideProps } from 'lucide-react-native';
import { View } from 'react-native';

import { colors } from '@/theme';

export type IconComponent = ComponentType<LucideProps>;

type Props = { icon: IconComponent; size?: number; color?: string };

/** Decorative icon from the lucide set with the design stroke (2.4, round caps). */
export function Icon({ icon: Glyph, size = 24, color = colors.ink }: Props) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      pointerEvents="none"
    >
      <Glyph
        size={size}
        color={color}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </View>
  );
}
