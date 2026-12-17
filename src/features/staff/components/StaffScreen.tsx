import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme';
import { StaffHeader } from './StaffHeader';

type Props = { title: string; children: ReactNode };

/** Staff layout: ink header that runs into the status bar area, then the light blue body. */
export function StaffScreen({ title, children }: Props) {
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
      <StaffHeader title={title} />
      <View style={styles.body}>
        <ScrollView contentContainerStyle={styles.content}>{children}</ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.ink },
  body: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.screenX, paddingTop: 16, paddingBottom: 24 },
});
