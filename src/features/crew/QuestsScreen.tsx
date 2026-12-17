import { Crown, Droplet, ShoppingBag, Check } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { useQuests } from '@/data/queries';
import { rewardLabel } from '@/domain/rules';
import type { Quest } from '@/domain/types';
import { border, colors } from '@/theme';
import {
  ErrorCard,
  Header,
  IconBox,
  type IconComponent,
  LoadingCard,
  Pill,
  Row,
  Screen,
  Text,
} from '@/ui';

function questLook(q: Quest): { icon: IconComponent; bg: string } {
  if (q.progress >= q.target) return { icon: Check, bg: colors.mint };
  if (q.reward?.munten) return { icon: Droplet, bg: colors.orange };
  if (q.id === 'q3') return { icon: Crown, bg: colors.pink };
  return { icon: ShoppingBag, bg: colors.mint };
}

export function QuestsScreen() {
  const quests = useQuests();
  const list = quests.data ?? [];
  const done = list.filter((q) => q.progress >= q.target).length;

  return (
    <Screen header={<Header title="Quests" back="/crew" right={<Pill>Day 2</Pill>} />}>
      {quests.isLoading ? <LoadingCard label="Loading quests" /> : null}
      {quests.isError ? (
        <ErrorCard message="Quests could not load." onRetry={() => quests.refetch()} />
      ) : null}

      {list.length ? (
        <View
          style={styles.summary}
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel="Quests done"
          accessibilityValue={{
            min: 0,
            max: list.length,
            now: done,
            text: `${done} of ${list.length}`,
          }}
        >
          <Text variant="body" weight="700">{`${done} of ${list.length} quests done`}</Text>
          <View style={styles.segments}>
            {list.map((q, i) => (
              <View
                key={q.id}
                style={[styles.segment, { backgroundColor: i < done ? colors.mint : colors.white }]}
              />
            ))}
          </View>
        </View>
      ) : null}

      {[...list]
        .sort((a, b) => Number(a.progress >= a.target) - Number(b.progress >= b.target))
        .map((q) => {
          const isDone = q.progress >= q.target;
          const look = questLook(q);
          const sub = q.sub ?? `${q.progress} of ${q.target} done`;
          return (
            <Row
              key={q.id}
              title={q.title}
              subtitle={sub}
              left={<IconBox icon={look.icon} bg={look.bg} />}
              right={
                isDone ? (
                  <Pill bg={colors.mint}>Done</Pill>
                ) : q.reward ? (
                  <Pill bg={colors.yellow}>{rewardLabel(q.reward)}</Pill>
                ) : null
              }
            />
          );
        })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: { gap: 6, marginBottom: 14 },
  segments: { flexDirection: 'row', gap: 6 },
  segment: {
    flex: 1,
    height: 14,
    borderRadius: 8,
    borderWidth: border.width,
    borderColor: border.color,
  },
});
