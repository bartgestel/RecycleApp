import { Check, Trash2 } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { useStation } from '@/data/queries';
import { colors } from '@/theme';
import { Button, Card, ProgressBar, StatTile, Text } from '@/ui';
import { ScanList } from './components/ScanList';
import { StaffScreen } from './components/StaffScreen';
import { SyncCard } from './components/SyncCard';
import { STAFF_STATION_ID } from './config';
import { useOnline, useQueue, useRequestPickup, useStationStatus, useSyncNow } from './hooks';
import { stationView } from './stationView';

const fmt = (n: number) => n.toLocaleString('en-US');

export function StaffStationScreen() {
  const station = useStation(STAFF_STATION_ID);
  const status = useStationStatus();
  const queue = useQueue();
  const online = useOnline();
  const pickup = useRequestPickup();
  const sync = useSyncNow();

  const view = status.data ? stationView(status.data, queue.items) : null;
  const pct = view ? Math.round(view.stackLevel * 100) : 0;
  const requested = status.data?.pickupRequested ?? false;

  return (
    <StaffScreen title={station.data?.name ?? 'Station'}>
      <View style={styles.stats}>
        <StatTile
          value={view ? fmt(view.counts.trashBag) : '...'}
          label="Trash bags"
          bg={colors.yellow}
        />
        <StatTile
          value={view ? fmt(view.counts.canBag) : '...'}
          label="Can bags"
          bg={colors.mint}
        />
        <StatTile
          value={view ? fmt(view.counts.ashtray) : '...'}
          label="Ashtrays"
          bg={colors.pink}
        />
      </View>

      <Card padding={0}>
        <View style={styles.stack}>
          <View style={styles.stackHead}>
            <Text variant="bodyStrong">Full bags stack</Text>
            <Text variant="bodyStrong">{pct}% full</Text>
          </View>
          <ProgressBar value={view?.stackLevel ?? 0} label="Stack level" fill={colors.orange} />
          <Button
            label={requested ? 'Pickup requested' : 'Request pickup'}
            icon={requested ? Check : Trash2}
            variant={requested ? 'secondary' : 'primary'}
            height={48}
            disabled={requested || pickup.isPending}
            onPress={() => pickup.mutate()}
          />
          {pickup.isError ? (
            <Text variant="small">Could not request a pickup. Try again.</Text>
          ) : null}
        </View>
      </Card>

      <SyncCard queue={queue} online={online} onSync={() => sync.mutate()} />

      <ScanList items={view?.recent ?? []} />
    </StaffScreen>
  );
}

const styles = StyleSheet.create({
  stack: { paddingVertical: 12, paddingHorizontal: 14, gap: 8 },
  stats: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  stackHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
