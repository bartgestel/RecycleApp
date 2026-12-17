import { StyleSheet, View } from 'react-native';

import { itemLabels } from '@/domain/rules';
import { formatTime } from '@/domain/time';
import type { HandIn } from '@/domain/types';
import { Card, Text } from '@/ui';
import { DashedLine } from './DashedLine';

/** The last hand-ins confirmed on this phone, newest first. */
export function ScanList({ items }: { items: HandIn[] }) {
  return (
    <Card padding={0} accessibilityLabel="Last scans">
      <View style={styles.card}>
        {items.length === 0 ? (
          <Text variant="body" style={styles.empty}>
            No hand-ins on this phone yet.
          </Text>
        ) : (
          items.map((h) => {
            const label = itemLabels[h.item].staff;
            const when = formatTime(h.at);
            return (
              <View
                key={h.id}
                accessible
                accessibilityLabel={`${when}, bracelet ${h.braceletId}, ${label}${h.synced ? '' : ', waiting to sync'}`}
              >
                <View style={styles.row}>
                  <Text variant="body" weight="700">
                    {when} · {h.braceletId}
                  </Text>
                  <Text variant="body">{label}</Text>
                </View>
                <DashedLine />
              </View>
            );
          })
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: 10, paddingHorizontal: 14 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, gap: 8 },
  empty: { paddingVertical: 6 },
});
