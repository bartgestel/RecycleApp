import { Check, RefreshCw } from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';

import { useStation } from '@/data/queries';
import { repos } from '@/data/repos';
import type { ItemType } from '@/domain/types';
import { colors } from '@/theme';
import { Button, Icon, SectionTitle, Text } from '@/ui';
import { BraceletCard } from './components/BraceletCard';
import { ItemChoice } from './components/ItemChoice';
import { StaffScreen } from './components/StaffScreen';
import { STAFF_STATION_ID } from './config';
import { useBraceletInfo, useConfirmHandIn } from './hooks';

type Read = { state: 'waiting' } | { state: 'error' } | { state: 'read'; braceletId: string };

/** How long the saved state shows before the station overview opens. */
const SAVED_MS = 700;

/** Waits for a bracelet tap while the screen is focused. */
function useBraceletRead() {
  const [read, setRead] = useState<Read>({ state: 'waiting' });
  const session = useRef(0);

  const start = useCallback(() => {
    const id = ++session.current;
    const nfc = repos().nfc;
    setRead({ state: 'waiting' });
    nfc
      .readBracelet()
      .then((braceletId) => id === session.current && setRead({ state: 'read', braceletId }))
      .catch(() => id === session.current && setRead({ state: 'error' }));
    return () => {
      session.current += 1;
      void nfc.cancel();
    };
  }, []);

  useFocusEffect(start);

  return { read, retry: start };
}

export function StaffScanScreen() {
  const station = useStation(STAFF_STATION_ID);
  const { read, retry } = useBraceletRead();
  const braceletId = read.state === 'read' ? read.braceletId : null;
  const info = useBraceletInfo(braceletId);
  const [item, setItem] = useState<ItemType>('trashBag');
  const confirm = useConfirmHandIn();
  const [saved, setSaved] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const onConfirm = () => {
    if (!braceletId) return;
    confirm.mutate(
      { braceletId, item },
      {
        onSuccess: () => {
          setSaved(true);
          timer.current = setTimeout(() => {
            setSaved(false);
            setItem('trashBag');
            router.navigate('/staff/station');
          }, SAVED_MS);
        },
      },
    );
  };

  return (
    <StaffScreen title={station.data?.name ?? 'Station'}>
      {read.state === 'read' ? (
        <BraceletCard
          state="read"
          braceletId={read.braceletId}
          team={info.data?.team ?? null}
          handIns={info.data?.handIns ?? (info.isError ? 0 : null)}
        />
      ) : read.state === 'error' ? (
        <BraceletCard state="error" onRetry={retry} />
      ) : (
        <BraceletCard state="waiting" />
      )}

      <SectionTitle>What was handed in?</SectionTitle>
      <ItemChoice value={item} onChange={setItem} />

      <Button
        label={saved ? 'Saved' : 'Confirm hand-in'}
        icon={Check}
        height={68}
        fontSize={20}
        variant={saved ? 'accent' : 'primary'}
        disabled={!braceletId || confirm.isPending || saved}
        accessibilityHint="Saves the hand-in on this phone"
        onPress={onConfirm}
        style={styles.confirm}
      />
      {confirm.isError ? (
        <Text variant="small" style={styles.error} accessibilityLiveRegion="polite">
          Could not save on this phone. Try again.
        </Text>
      ) : null}

      <View style={styles.note}>
        <Icon icon={RefreshCw} size={20} />
        <Text variant="small" style={styles.noteText}>
          Saved on this phone. Syncs when online. Ticket is added to the bracelet then.
        </Text>
      </View>
    </StaffScreen>
  );
}

const styles = StyleSheet.create({
  confirm: { marginBottom: 12 },
  error: { color: colors.ink, marginBottom: 8 },
  note: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  noteText: { flex: 1 },
});
