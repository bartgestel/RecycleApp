import { router } from 'expo-router';
import { ArrowRight, Star } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { useMe, useMyHandIns, useQuests, useTeams } from '@/data/queries';
import { ordinal, rankTeams, teamProgress } from '@/domain/rules';
import { agoLabel } from '@/domain/time';
import { useCrewLocations } from '@/features/map/useMapData';
import { colors } from '@/theme';
import {
  Avatar,
  Card,
  EmptyCard,
  ErrorCard,
  Header,
  Icon,
  IconBox,
  LoadingCard,
  Pill,
  ProgressBar,
  Row,
  Screen,
  SectionTitle,
  Text,
} from '@/ui';
import { teamColor } from './teamColor';

export function CrewScreen() {
  const me = useMe();
  const teams = useTeams();
  const handIns = useMyHandIns();
  const quests = useQuests();
  const crew = useCrewLocations();

  const ranked = rankTeams(teams.data ?? []);
  const myTeam = ranked.find((t) => t.id === me.data?.teamId);
  const rank = myTeam ? ranked.indexOf(myTeam) + 1 : 0;
  const questsDone = (quests.data ?? []).filter((q) => q.progress >= q.target).length;

  return (
    <Screen header={<Header title="Crew" right={<Pill shadow>Day 2</Pill>} />}>
      {teams.isLoading ? <LoadingCard label="Loading teams" /> : null}
      {teams.isError ? (
        <ErrorCard message="Team scores could not load." onRetry={() => teams.refetch()} />
      ) : null}

      {myTeam ? (
        <Card bg={colors.yellow} contentStyle={{ gap: 8 }}>
          <View style={styles.teamHead}>
            <Text variant="h2" size={24}>{`Team ${myTeam.name}`}</Text>
            <Text variant="body" weight="700">{`${ordinal(rank)} of ${ranked.length}`}</Text>
          </View>
          <ProgressBar
            value={teamProgress(myTeam)}
            label="Team goal"
            fill={teamColor(myTeam.name)}
          />
          <Text>
            {`${myTeam.bags} of ${myTeam.goal} bags · your hand-ins: ${handIns.data?.length ?? 0}`}
          </Text>
        </Card>
      ) : null}

      {ranked.length ? (
        <Card
          gap={14}
          padding={0}
          contentStyle={styles.board}
          accessibilityLabel="Team leaderboard"
        >
          {ranked.map((t) => {
            const mine = t.id === myTeam?.id;
            const pct = Math.round(teamProgress(t) * 100);
            return (
              <View key={t.id} style={styles.boardRow}>
                <Text variant="small" weight={mine ? '700' : '500'} style={styles.boardName}>
                  {`Team ${t.name}`}
                </Text>
                <ProgressBar
                  value={teamProgress(t)}
                  label={`Team ${t.name}`}
                  fill={teamColor(t.name)}
                  height={12}
                  thin
                  style={{ flex: 1 }}
                />
                <Text variant="small" weight={mine ? '700' : '500'} style={styles.boardPct}>
                  {`${pct}%`}
                </Text>
              </View>
            );
          })}
        </Card>
      ) : null}

      <SectionTitle>Friends</SectionTitle>
      {crew.mine && crew.myMeetPoint ? (
        <Row
          title="You"
          subtitle={`At ${crew.myMeetPoint.name} · ${agoLabel(crew.mine.at, crew.now)}`}
          left={<Avatar initial="Y" bg={colors.yellow} />}
          right={<Pill bg={colors.mint}>Checked in</Pill>}
          onPress={() => router.navigate('/check-in')}
        />
      ) : null}
      {crew.friends.map((f) => {
        const at = crew.friendsAt.find((x) => x.friend.id === f.id);
        return (
          <Row
            key={f.id}
            title={f.name}
            subtitle={
              at
                ? `At ${at.meetPoint.name} · ${agoLabel(at.checkIn.at, crew.now)}`
                : 'Not checked in'
            }
            left={<Avatar initial={f.initial} bg={f.color} />}
            right={
              at ? <Pill bg={colors.yellow}>{`${at.meetPoint.walkMinutes} min walk`}</Pill> : null
            }
          />
        );
      })}
      {!crew.isLoading && crew.friends.length === 0 ? (
        <EmptyCard title="No friends yet" sub="Link friends at the info stand." />
      ) : null}

      <Row
        title="Today's quests"
        subtitle={`${questsDone} of ${quests.data?.length ?? 0} done`}
        left={<IconBox icon={Star} bg={colors.pink} />}
        right={<Icon icon={ArrowRight} size={24} />}
        gap={12}
        onPress={() => router.navigate('/quests')}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  teamHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  board: { paddingVertical: 12, paddingHorizontal: 14, gap: 8 },
  boardRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  boardName: { width: 74 },
  boardPct: { width: 34, textAlign: 'right' },
});
