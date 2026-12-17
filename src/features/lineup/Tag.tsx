import { StyleSheet, View } from 'react-native';

import { border, colors, radius } from '@/theme';
import { Text } from '@/ui';

/** Compact white tag next to a title, e.g. "Activity" in the lineup. */
export function Tag({ children }: { children: string }) {
  return (
    <View style={styles.tag}>
      <Text variant="tiny">{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    borderWidth: border.width,
    borderColor: border.color,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    paddingHorizontal: 8,
    paddingVertical: 1,
  },
});
