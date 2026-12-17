import { Heart, Users } from 'lucide-react-native';
import { Share, StyleSheet, View } from 'react-native';

import { formatDayTime, formatTime } from '@/domain/time';
import { useActivity, useBracket } from '@/data/queries';
import type { Bracket } from '@/domain/types';
import { useVisitor } from '@/state/visitor';
import { colors } from '@/theme';
import { Card, EmptyCard, ErrorCard, Header, LoadingCard, Pill, Screen, Text } from '@/ui';
import { ActionButton } from './ActionButton';
import { activityStatusBadge, matchesLabel, spotsLeft } from './logic';

const details: Record<string, string> = {
  chess: 'Knockout, 10 min per player.',
  gaming: 'Big screen, free entry.',
  sport: 'Teams of five.',
};

/** Activity detail: time, your first match, bracket summary, plan and invite actions. */
export function ActivityScreen({ id }: { id: string }) {
  const activity = useActivity(id);
  const bracket = useBracket(id);
  const planned = useVisitor((s) => !!s.plannedActivities[id]);
  const togglePlanned = useVisitor((s) => s.togglePlanned);

  const data = activity.data;
  const badge = data ? activityStatusBadge(data) : null;
  const header = (
    <Header
      title={data?.title ?? 'Activity'}
      back="/lineup/activities"
      right={badge ? <Pill bg={badge.bg}>{badge.label}</Pill> : null}
    />
  );

  if (!data) {
    return (
      <Screen header={header}>
        {activity.isPending ? (
          <LoadingCard />
        ) : (
          <EmptyCard title="This activity is not planned anymore" />
        )}
      </Screen>
    );
  }

  const left = spotsLeft(data);
  const places = left === 1 ? '1 place left' : `${left} places left`;
  const invite = () => {
    Share.share({
      message: `Join me at ${data.title}, ${formatDayTime(data.start)} in ${data.venue}.`,
    }).catch(() => undefined);
  };

  return (
    <Screen header={header}>
      <Card bg={colors.yellow} contentStyle={styles.gap6}>
        <Text variant="h2">{`${formatDayTime(data.start)} · ${data.venue}`}</Text>
        <Text>{`${data.capacity} players, ${places}. ${details[data.kind]}`}</Text>
      </Card>

      {bracket.data ? <BracketCards bracket={bracket.data} /> : null}
      {bracket.isError ? (
        <ErrorCard message="Bracket not available right now." onRetry={() => bracket.refetch()} />
      ) : null}

      <ActionButton
        icon={Heart}
        label={planned ? 'In my plan' : 'Add to my plan'}
        bg={planned ? colors.pink : colors.ink}
        selected={planned}
        onPress={() => togglePlanned(id)}
      />
      <ActionButton icon={Users} label="Invite a friend" onPress={invite} />
    </Screen>
  );
}

function BracketCards({ bracket }: { bracket: Bracket }) {
  const match = bracket.firstMatch;
  return (
    <>
      {match ? (
        <Card padding={0}>
          <View style={styles.cardPad}>
            <View style={styles.between}>
              <Text variant="small">YOUR FIRST MATCH</Text>
              <Pill bg={colors.mint}>Registered</Pill>
            </View>
            <Text variant="h2">{`You vs ${match.opponent}`}</Text>
            <Text>{`${match.round} · board ${match.board} · ${formatTime(match.start)}`}</Text>
          </View>
        </Card>
      ) : null}
      <Card padding={0}>
        <View style={[styles.cardPad, styles.gap10]}>
          <Text variant="h3" accessibilityRole="header">
            Bracket
          </Text>
          {bracket.rounds.map((r) => (
            <View key={r.name} style={styles.between}>
              <Text variant="bodyStrong" size={15}>
                {r.name}
              </Text>
              <Text size={15}>{`${matchesLabel(r.matches)} · ${formatTime(r.start)}`}</Text>
            </View>
          ))}
          <Text variant="tiny">Brackets and results via Challonge</Text>
        </View>
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  gap6: { gap: 6 },
  gap10: { gap: 10 },
  cardPad: { paddingVertical: 12, paddingHorizontal: 14, gap: 6 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
