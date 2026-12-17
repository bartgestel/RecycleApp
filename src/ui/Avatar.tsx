import { StyleSheet, View } from 'react-native';

import { border, colors } from '@/theme';
import { Text } from './Text';

type Props = { initial: string; bg: string; size?: number; ring?: 'ink' | 'white' };

export function Avatar({ initial, bg, size = 44, ring = 'ink' }: Props) {
  const small = size < 32;
  return (
    <View
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          backgroundColor: bg,
          borderWidth: small ? 2 : border.width,
          borderColor: ring === 'white' ? colors.white : colors.ink,
        },
      ]}
    >
      <Text variant="bodyStrong" size={small ? 12 : 16}>
        {initial}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { borderRadius: 999, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
});
