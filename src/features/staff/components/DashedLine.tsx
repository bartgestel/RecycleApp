import { StyleSheet, View } from 'react-native';

import { colors } from '@/theme';

const DASHES = Array.from({ length: 80 }, (_, i) => i);

/** 2px dashed rule. React Native cannot dash a single border side on every platform. */
export function DashedLine() {
  return (
    <View style={styles.line} importantForAccessibility="no-hide-descendants">
      {DASHES.map((i) => (
        <View key={i} style={styles.dash} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', height: 2, overflow: 'hidden', gap: 6 },
  dash: { width: 8, height: 2, backgroundColor: colors.ink },
});
