import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/theme';
import { Pill, PressableScale, Text } from '@/ui';
import { demoMode } from '../config';
import { useOnline } from '../hooks';
import { useSimulatedOffline } from '../queue/appConnectivity';

export function StaffHeader({ title }: { title: string }) {
  const online = useOnline();
  const toggle = useSimulatedOffline((s) => s.toggle);
  const pill = <Pill bg={online ? colors.mint : colors.pink}>{online ? 'Online' : 'Offline'}</Pill>;

  return (
    <View style={styles.bar}>
      <View style={styles.titles}>
        <Text variant="tiny" color={colors.yellow}>
          STAFF MODE
        </Text>
        <Text variant="h2" color={colors.white} accessibilityRole="header">
          {title}
        </Text>
      </View>
      {demoMode ? (
        <PressableScale
          onPress={toggle}
          accessibilityRole="switch"
          accessibilityLabel="Simulate no signal"
          accessibilityState={{ checked: !online }}
          accessibilityHint="Demo only. Turns the signal off or on for this phone"
          style={styles.touch}
        >
          {pill}
        </PressableScale>
      ) : (
        <View accessible accessibilityLabel={online ? 'Online' : 'Offline, no signal'}>
          {pill}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.ink,
    paddingTop: 22,
    paddingBottom: 16,
    paddingHorizontal: spacing.screenX,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  titles: { flex: 1 },
  touch: { minHeight: 44, justifyContent: 'center' },
});
