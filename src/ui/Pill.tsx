import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { border, colors, radius } from '@/theme';
import { Icon, type IconComponent } from './Icon';
import { Text } from './Text';

type Props = {
  children: ReactNode;
  bg?: string;
  color?: string;
  icon?: IconComponent;
  /** Small 3px hard shadow, used for the "Day 2" header pill. */
  shadow?: boolean;
  /** 36px tall with 15px text, used for reward pills on the hand-in screen. */
  large?: boolean;
  accessibilityLabel?: string;
};

export function Pill({
  children,
  bg = colors.white,
  color,
  icon,
  shadow,
  large,
  accessibilityLabel,
}: Props) {
  return (
    <View accessibilityLabel={accessibilityLabel} style={styles.wrap}>
      {shadow ? <View pointerEvents="none" style={styles.shadow} /> : null}
      <View style={[styles.pill, large && styles.large, { backgroundColor: bg }]}>
        {icon ? <Icon icon={icon} size={14} color={color} /> : null}
        <Text variant="small" size={large ? 15 : undefined} color={color} numberOfLines={1}>
          {children}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'relative', alignSelf: 'flex-start' },
  shadow: {
    position: 'absolute',
    top: 3,
    left: 3,
    right: -3,
    bottom: -3,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: border.width,
    borderColor: border.color,
    borderRadius: radius.pill,
    paddingVertical: 3,
    paddingHorizontal: 10,
  },
  large: { minHeight: 36 },
});
