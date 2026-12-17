import { Bell, Heart, MapPin, Navigation2, Users } from 'lucide-react-native';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { formatTime } from '@/domain/time';
import { useAct, useFriends } from '@/data/queries';
import { useVisitor } from '@/state/visitor';
import { colors } from '@/theme';
import {
  AvatarRow,
  Card,
  EmptyCard,
  Header,
  LoadingCard,
  Icon,
  Pill,
  ProgressBar,
  Screen,
  Text,
  type IconComponent,
} from '@/ui';
import { ActionButton } from './ActionButton';
import { crowdLabel, friendsGoingLabel, isLive, setProgress, setStatusLabel } from './logic';
import { useNow } from './useNow';
import { useSavedAct } from './useSavedActs';

/** Act detail: set progress, walk time, crowd, friends going and plan actions. */
export function ActScreen({ id }: { id: string }) {
  const at = useNow();
  const act = useAct(id);
  const friends = useFriends();
  const [saved, toggleSaved] = useSavedAct(id);
  const remind = useVisitor((s) => !!s.remindActs[id]);
  const toggleRemind = useVisitor((s) => s.toggleRemind);

  const data = act.data;
  const header = (
    <Header
      title={data?.name ?? 'Act'}
      back="/lineup"
      right={data && isLive(data, at) ? <Pill bg={colors.orange}>LIVE</Pill> : null}
    />
  );

  if (!data) {
    return (
      <Screen header={header}>
        {act.isPending ? (
          <LoadingCard />
        ) : (
          <EmptyCard title="This act is not in the lineup anymore" />
        )}
      </Screen>
    );
  }

  const going = (friends.data ?? []).filter((f) => data.friendsGoing.includes(f.id));
  const when = `${data.stage} · ${formatTime(data.start)} to ${formatTime(data.end)}`;

  return (
    <Screen header={header}>
      <Card bg={colors.yellow} contentStyle={styles.gap8}>
        <Text weight="700">{when}</Text>
        <ProgressBar
          value={setProgress(data, at)}
          label="Set progress"
          fill={colors.ink}
          height={14}
        />
        <Text>{setStatusLabel(data, at)}</Text>
      </Card>

      <Card padding={0}>
        <View style={styles.facts}>
          <Fact icon={MapPin} label={`${data.walkMinutes} min walk from you`} />
          <Fact icon={Users} label={`Crowd: ${crowdLabel[data.crowd]}`} />
          <View style={[styles.fact, styles.friends]}>
            {going.length > 0 ? (
              <AvatarRow
                size={32}
                people={going.map((f) => ({ initial: f.initial, color: f.color, name: f.name }))}
              />
            ) : null}
            <Text variant="bodyStrong" size={15}>
              {friendsGoingLabel(going.map((f) => f.name))}
            </Text>
          </View>
        </View>
      </Card>

      <ActionButton
        icon={Heart}
        label={saved ? 'Saved to my plan' : 'Save to my plan'}
        bg={saved ? colors.pink : colors.white}
        selected={saved}
        onPress={toggleSaved}
      />
      <ActionButton
        icon={Bell}
        label={remind ? 'Reminder on' : 'Remind me before sets'}
        bg={remind ? colors.mint : colors.white}
        selected={remind}
        accessibilityHint="Get a reminder 15 minutes before the set starts"
        onPress={() => toggleRemind(id)}
      />
      <ActionButton
        icon={Navigation2}
        label="Show on map"
        bg={colors.ink}
        block
        onPress={() => router.navigate('/map')}
      />
    </Screen>
  );
}

function Fact({ icon, label }: { icon: IconComponent; label: string }) {
  return (
    <View style={styles.fact}>
      <Icon icon={icon} size={24} />
      <Text variant="bodyStrong" size={15}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  gap8: { gap: 8 },
  facts: { paddingVertical: 12, paddingHorizontal: 14, gap: 12 },
  fact: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  friends: { minHeight: 32 },
});
