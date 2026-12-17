import { StyleSheet, View } from 'react-native';

import type { Trip } from '@/domain/types';
import { colors } from '@/theme';
import { Card, Pill, Text } from '@/ui';
import { tripSubtitle, tripTitle } from '../logic';

/** Journey option: "11:12 to 11:58", duration and legs, Fastest pill. */
export function TripCard({ trip }: { trip: Trip }) {
  const title = tripTitle(trip);
  const subtitle = tripSubtitle(trip);
  return (
    <Card
      gap={10}
      padding={0}
      contentStyle={styles.body}
      accessibilityLabel={`${title}, ${subtitle}${trip.fastest ? ', fastest' : ''}`}
    >
      <View style={styles.top}>
        <Text variant="h2" size={20} style={styles.title}>
          {title}
        </Text>
        {trip.fastest ? <Pill bg={colors.yellow}>Fastest</Pill> : null}
      </View>
      <Text variant="body">{subtitle}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  body: { paddingVertical: 12, paddingHorizontal: 14, gap: 4 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { flexShrink: 1 },
});
