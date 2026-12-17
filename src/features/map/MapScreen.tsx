import { router } from 'expo-router';
import { RefreshCw, Search, Flag } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { stationRowSubtitle } from '@/domain/labels';
import { agoLabel } from '@/domain/time';
import { useVisitor } from '@/state/visitor';
import { colors, mapColors, spacing, typography } from '@/theme';
import {
  Avatar,
  Card,
  Chip,
  EmptyCard,
  ErrorCard,
  Header,
  Icon,
  IconBox,
  Pill,
  Row,
  Screen,
  StationMap,
  type MapMeetPoint,
} from '@/ui';
import { useCrewLocations, useNearestStations } from './useMapData';

type Filter = 'stations' | 'meet' | 'food' | 'stages';

const filters: { key: Filter; label: string }[] = [
  { key: 'stations', label: 'Stations' },
  { key: 'meet', label: 'Meet points' },
  { key: 'food', label: 'Food' },
  { key: 'stages', label: 'Stages' },
];

export function MapScreen() {
  const [filter, setFilter] = useState<Filter>('stations');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>('s2');
  const routeTo = useVisitor((s) => s.routeTo);
  const setRouteTo = useVisitor((s) => s.setRouteTo);
  const stations = useNearestStations();
  const crew = useCrewLocations();

  const mapMeetPoints: MapMeetPoint[] = useMemo(
    () =>
      crew.meetPoints.map((m) => ({
        ...m,
        friends: crew.friendsAt
          .filter((f) => f.meetPoint.id === m.id)
          .map((f) => ({ initial: f.friend.initial, color: f.friend.color, name: f.friend.name })),
      })),
    [crew.meetPoints, crew.friendsAt],
  );

  const q = query.trim().toLowerCase();
  const matchedStations = q
    ? stations.all.filter((s) => s.name.toLowerCase().includes(q))
    : stations.nearest.slice(0, 2);
  const matchedMeet = q
    ? crew.meetPoints.filter((m) => m.name.toLowerCase().includes(q))
    : crew.meetPoints;
  const matchedFriends = q
    ? crew.friendsAt.filter((f) => f.friend.name.toLowerCase().includes(q))
    : crew.friendsAt.slice(0, 1);

  const openStation = (id: string) => router.navigate(`/station/${id}`);
  const onPin = (id: string) => {
    if (selectedId === id) openStation(id);
    else setSelectedId(id);
  };

  const showStations =
    q !== '' || filter === 'stations' || filter === 'food' || filter === 'stages';
  const showMeet = q !== '' || filter === 'meet';

  return (
    <Screen
      header={
        <Header
          title="Map"
          onTitleLongPress={() => router.navigate('/staff/scan')}
          right={<Pill shadow>Day 2</Pill>}
        />
      }
    >
      <Card padding={0}>
        <View style={styles.search}>
          <Icon icon={Search} size={24} color={colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Find a station, stage or friend"
            placeholderTextColor={colors.textMuted}
            accessibilityLabel="Find a station, stage or friend"
            returnKeyType="search"
            style={styles.input}
          />
        </View>
      </Card>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsScroll}
        contentContainerStyle={styles.chips}
      >
        {filters.map((f) => (
          <Chip
            key={f.key}
            label={f.label}
            selected={filter === f.key}
            onPress={() => setFilter(f.key)}
          />
        ))}
      </ScrollView>

      <StationMap
        stations={stations.all.map((s) => ({ ...s, label: s.shortName }))}
        meetPoints={mapMeetPoints}
        selectedId={selectedId}
        routeToId={routeTo}
        highlight={filter === 'food' ? 'food' : filter === 'stages' ? 'stages' : null}
        onStationPress={onPin}
        onMeetPointPress={() => router.navigate('/check-in')}
      />

      {stations.isError ? (
        <ErrorCard message="Stations could not load." onRetry={() => stations.refetch()} />
      ) : null}

      {routeTo ? (
        <Row
          title="Route shown on the map"
          subtitle="Follow the dashed line"
          bg={colors.yellow}
          right={<Pill>Clear</Pill>}
          onPress={() => setRouteTo(null)}
          accessibilityLabel="Route shown on the map. Tap to clear"
        />
      ) : null}

      {showStations
        ? matchedStations.map((s) => (
            <Row
              key={s.id}
              title={s.name}
              subtitle={s.open ? stationRowSubtitle(s) : 'Closed right now'}
              left={
                <IconBox icon={RefreshCw} bg={s.open ? colors.mint : mapColors.stationClosed} />
              }
              right={<Pill bg={colors.yellow}>Go</Pill>}
              onPress={() => openStation(s.id)}
            />
          ))
        : null}

      {showMeet
        ? matchedMeet.map((m) => (
            <Row
              key={m.id}
              title={m.name}
              subtitle={`Meet point · ${m.walkMinutes} min walk`}
              left={<IconBox icon={Flag} bg={colors.orange} />}
              right={<Pill bg={colors.orange}>Check in</Pill>}
              onPress={() => router.navigate('/check-in')}
            />
          ))
        : null}

      {crew.mine && crew.myMeetPoint ? (
        <Row
          title={`You are at ${crew.myMeetPoint.name}`}
          subtitle={`Checked in ${agoLabel(crew.mine.at, crew.now)} · visible for 2 hours`}
          left={<IconBox icon={Flag} bg={colors.yellow} />}
          right={<Pill bg={colors.white}>Change</Pill>}
          onPress={() => router.navigate('/check-in')}
        />
      ) : null}

      {matchedFriends.map((f) => (
        <Row
          key={f.friend.id}
          title={`${f.friend.name} is at ${f.meetPoint.name}`}
          subtitle={`${f.meetPoint.walkMinutes} min walk · checked in ${agoLabel(f.checkIn.at, crew.now)}`}
          left={<Avatar initial={f.friend.initial} bg={f.friend.color} />}
          right={<Pill bg={colors.orange}>Check in</Pill>}
          onPress={() => router.navigate('/check-in')}
        />
      ))}

      {q && !matchedStations.length && !matchedMeet.length && !matchedFriends.length ? (
        <EmptyCard title="Nothing found" sub="Try a station, stage or friend name." />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: {
    height: 56,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  input: {
    flex: 1,
    height: '100%',
    fontFamily: typography.family.medium,
    fontSize: typography.bodyStrong.size,
    color: colors.ink,
  },
  chipsScroll: { marginHorizontal: -spacing.screenX, marginBottom: 12, flexGrow: 0 },
  chips: { gap: 8, paddingHorizontal: spacing.screenX },
});
