import { router, useLocalSearchParams } from 'expo-router';
import { Clock, Flag, Navigation, Nfc, RefreshCw, ShoppingBag } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { useBraceletHandIn, useStation } from '@/data/queries';
import { queueLabel } from '@/domain/labels';
import { itemLabels, rewardFor, rewardLabel } from '@/domain/rules';
import type { ItemType } from '@/domain/types';
import { useVisitor } from '@/state/visitor';
import { border, colors, mapColors } from '@/theme';
import {
  Button,
  Card,
  ErrorCard,
  Header,
  Icon,
  IconBox,
  type IconComponent,
  LoadingCard,
  Pill,
  Screen,
  Text,
} from '@/ui';

const items: { item: ItemType; icon: IconComponent; bg: string }[] = [
  { item: 'trashBag', icon: ShoppingBag, bg: colors.mint },
  { item: 'canBag', icon: RefreshCw, bg: colors.orange },
  { item: 'ashtray', icon: Flag, bg: colors.pink },
];

const steps = ['Hand in your full bag', 'Tap your bracelet', 'Take a fresh one'];

export function StationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const station = useStation(id ?? '');
  const setRouteTo = useVisitor((s) => s.setRouteTo);
  const handIn = useBraceletHandIn();
  const s = station.data;

  const tap = () => {
    if (!s) return;
    handIn.mutate(
      { stationId: s.id, item: 'trashBag' },
      { onSuccess: (h) => router.navigate({ pathname: '/hand-in', params: { id: h.id } }) },
    );
  };

  return (
    <Screen
      header={
        <Header
          title={s?.shortName ?? 'Station'}
          back="/map"
          right={
            s ? (
              <Pill bg={s.open ? colors.mint : mapColors.stationClosed}>
                {s.open ? 'Open' : 'Closed'}
              </Pill>
            ) : null
          }
        />
      }
    >
      {station.isLoading ? <LoadingCard label="Loading station" /> : null}
      {station.isError ? (
        <ErrorCard message="This station could not load." onRetry={() => station.refetch()} />
      ) : null}
      {station.isSuccess && !s ? <ErrorCard message="This station does not exist." /> : null}

      {s ? (
        <>
          <Card
            bg={s.open ? colors.mint : mapColors.stationClosed}
            padding={0}
            contentStyle={styles.status}
          >
            <Icon icon={Clock} size={26} />
            <View style={{ flex: 1 }}>
              <Text variant="bodyStrong">{queueLabel(s)}</Text>
              <Text variant="small" weight="500">
                {s.open ? `Open until ${s.closesAt}` : `Closed since ${s.closesAt}`} ·{' '}
                {s.walkMinutes} min walk
              </Text>
            </View>
          </Card>

          <Card padding={0} contentStyle={styles.list}>
            <Text variant="h3" accessibilityRole="header">
              What you can hand in
            </Text>
            {items.map(({ item, icon, bg }) => (
              <View key={item} style={styles.itemRow}>
                <IconBox icon={icon} bg={bg} size={40} iconSize={20} />
                <Text variant="bodyStrong" size={15} style={{ flex: 1 }}>
                  {itemLabels[item].long}
                </Text>
                <View>
                  <Pill bg={colors.yellow}>{rewardLabel(rewardFor(item))}</Pill>
                </View>
              </View>
            ))}
          </Card>

          <Card contentStyle={{ gap: 10 }}>
            {steps.map((label, i) => (
              <View key={label} style={styles.stepRow}>
                <View style={styles.stepNum}>
                  <Text variant="bodyStrong" size={15}>
                    {i + 1}
                  </Text>
                </View>
                <Text variant="bodyStrong" size={15}>
                  {label}
                </Text>
              </View>
            ))}
          </Card>

          <Button
            label="Show route"
            icon={Navigation}
            onPress={() => {
              setRouteTo(s.id);
              router.navigate('/map');
            }}
            style={{ marginBottom: 10 }}
          />
          <Button
            label={
              handIn.isPending ? 'Hold your bracelet near the phone' : 'I am here, tap bracelet'
            }
            variant="accent"
            icon={Nfc}
            disabled={handIn.isPending || !s.open}
            accessibilityHint="Reads your festival bracelet and records the hand-in"
            onPress={tap}
          />
          {handIn.isError ? (
            <View style={{ marginTop: 12 }}>
              <ErrorCard message="The bracelet could not be read. Try again." onRetry={tap} />
            </View>
          ) : null}
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  status: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  list: { paddingVertical: 12, paddingHorizontal: 14, gap: 10 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepNum: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.yellow,
    borderWidth: border.width,
    borderColor: border.color,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
