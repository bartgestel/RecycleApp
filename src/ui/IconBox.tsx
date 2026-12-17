import { StyleSheet, View } from 'react-native';

import { border, colors, radius } from '@/theme';
import { Icon, type IconComponent } from './Icon';

type Props = { icon: IconComponent; bg?: string; size?: number; iconSize?: number };

/** Rounded square with a bordered background and a centred icon. */
export function IconBox({ icon, bg = colors.mint, size = 44, iconSize = 22 }: Props) {
  return (
    <View style={[styles.box, { width: size, height: size, backgroundColor: bg }]}>
      <Icon icon={icon} size={iconSize} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderWidth: border.width,
    borderColor: border.color,
    borderRadius: radius.iconBox,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
});
