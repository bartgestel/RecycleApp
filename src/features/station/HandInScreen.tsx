import { router, useLocalSearchParams } from 'expo-router';
import { Check, ShoppingBag, Ticket } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { useMe, useMyHandIns, useStations, useTeams } from '@/data/queries';
import { itemLabels, rewardFor, rewardLabel, teamProgress } from '@/domain/rules';
import { formatTime } from '@/domain/time';
import { teamColor } from '@/features/crew/teamColor';
import { border, colors, hardShadow } from '@/theme';
import {
  Button,
  Card,
  EmptyCard,
  Icon,
  IconBox,
  LoadingCard,
  Pill,
  ProgressBar,
  Screen,
  Text,
} from '@/ui';

const headline: Record<string, string> = {
  trashBag: 'Bag handed in',
  canBag: 'Cans handed in',
  ashtray: 'Ashtray handed in',
};

export function HandInScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const me = useMe();
  const handIns = useMyHandIns();
  const stations = useStations();
  const teams = useTeams();

  const handIn = handIns.data?.find((h) => h.id === id) ?? handIns.data?.[0];
  const station = stations.data?.find((s) => s.id === handIn?.stationId);
  const team = teams.data?.find((t) => t.id === me.data?.teamId);

  if (handIns.isLoading) {
    return (
      <Screen>
        <View style={{ height: 24 }} />
        <LoadingCard label="Loading your hand-in" />
      </Screen>
    );
  }

  if (!handIn) {
    return (
      <Screen>
        <View style={{ height: 24 }} />
        <EmptyCard title="No hand-in yet" sub="Tap your bracelet at a station to hand in a bag." />
        <Button label="Back to the map" onPress={() => router.navigate('/map')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.badgeWrap} accessible accessibilityLabel="Success">
        <View style={styles.badgeShadow} />
        <View style={styles.badge}>
          <Icon icon={Check} size={52} />
        </View>
      </View>
      <Text variant="stat" align="center" accessibilityRole="header">
        {headline[handIn.item]}
      </Text>
      <Text align="center" style={{ paddingTop: 4, paddingBottom: 14 }}>
        {station?.name ?? 'Station'} · {formatTime(handIn.at)}
      </Text>
      <View style={styles.pills}>
        <Pill large bg={colors.yellow}>
          {rewardLabel(rewardFor(handIn.item))}
        </Pill>
        {team ? <Pill large>{`Team ${team.name} +1`}</Pill> : null}
      </View>

      <Card bg={colors.yellow} contentStyle={styles.fresh}>
        <IconBox icon={ShoppingBag} bg={colors.white} size={52} iconSize={24} />
        <View style={{ flex: 1 }}>
          <Text variant="h3" size={19}>
            {handIn.item === 'ashtray' ? 'Take a fresh ashtray' : 'Take a fresh bag'}
          </Text>
          <Text>Grab one from the stack at the station.</Text>
        </View>
      </Card>

      {team ? (
        <Card gap={14} padding={0} contentStyle={styles.team}>
          <View style={styles.teamHead}>
            <Text variant="bodyStrong" size={15}>{`Team ${team.name}`}</Text>
            <Text variant="bodyStrong" size={15}>{`${team.bags} of ${team.goal} bags`}</Text>
          </View>
          <ProgressBar
            value={teamProgress(team)}
            label="Team goal"
            fill={teamColor(team.name)}
            height={16}
          />
        </Card>
      ) : null}

      <Button label="Done" onPress={() => router.navigate('/map')} style={{ marginBottom: 10 }} />
      <Button
        label="My tickets"
        variant="secondary"
        icon={Ticket}
        onPress={() => router.navigate('/wallet/tickets')}
      />
      <Text variant="small" weight="500" muted align="center" style={{ marginTop: 10 }}>
        {itemLabels[handIn.item].long} recorded on your bracelet.
      </Text>
    </Screen>
  );
}

const BADGE = 104;

const styles = StyleSheet.create({
  badgeWrap: { alignSelf: 'center', width: BADGE, height: BADGE, marginTop: 28, marginBottom: 14 },
  badgeShadow: {
    position: 'absolute',
    top: hardShadow.y,
    left: hardShadow.x,
    width: BADGE,
    height: BADGE,
    borderRadius: BADGE / 2,
    backgroundColor: colors.ink,
  },
  badge: {
    width: BADGE,
    height: BADGE,
    borderRadius: BADGE / 2,
    backgroundColor: colors.mint,
    borderWidth: border.width,
    borderColor: border.color,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pills: { flexDirection: 'row', justifyContent: 'center', gap: 10, paddingBottom: 18 },
  fresh: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  team: { paddingVertical: 12, paddingHorizontal: 14, gap: 8 },
  teamHead: { flexDirection: 'row', justifyContent: 'space-between' },
});
