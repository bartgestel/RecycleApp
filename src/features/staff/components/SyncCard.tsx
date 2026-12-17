import { RefreshCw } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { formatTime } from '@/domain/time';
import { colors } from '@/theme';
import { Button, Card, IconBox, Text } from '@/ui';
import type { QueueSnapshot } from '../queue/types';

type Props = { queue: QueueSnapshot; online: boolean; onSync: () => void };

function status(q: QueueSnapshot, online: boolean): { title: string; sub: string } {
  const waiting = `${q.pending} hand-in${q.pending === 1 ? '' : 's'} waiting`;
  if (q.syncing) return { title: waiting, sub: 'Syncing now' };
  if (!online) {
    return {
      title: q.pending > 0 ? waiting : 'All hand-ins synced',
      sub: q.offlineSince ? `No signal since ${formatTime(q.offlineSince)}` : 'No signal',
    };
  }
  if (q.pending > 0) {
    return { title: waiting, sub: q.lastError ? 'Sync failed, trying again soon' : 'Sending now' };
  }
  return {
    title: 'All hand-ins synced',
    sub: q.lastSyncAt ? `Last sync ${formatTime(q.lastSyncAt)}` : 'Online',
  };
}

/** Queue status with a manual Sync button that runs the same sync as the background job. */
export function SyncCard({ queue, online, onSync }: Props) {
  const { title, sub } = status(queue, online);
  const bg = queue.pending > 0 ? colors.pink : colors.mint;
  return (
    <Card bg={bg} padding={0} accessibilityLabel={`${title}. ${sub}`}>
      <View style={styles.row}>
        <IconBox icon={RefreshCw} bg={bg} size={48} />
        <View style={styles.text} accessibilityLiveRegion="polite">
          <Text variant="bodyStrong">{title}</Text>
          <Text variant="small" weight="500">
            {sub}
          </Text>
        </View>
        <Button
          label={queue.syncing ? 'Syncing' : 'Sync'}
          variant="secondary"
          height={44}
          disabled={queue.syncing || queue.pending === 0}
          onPress={onSync}
          style={styles.button}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  text: { flex: 1, minWidth: 0 },
  button: { minWidth: 72 },
});
