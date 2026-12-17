import { StyleSheet, View } from 'react-native';

import { formatTime } from '@/domain/time';
import type { Act } from '@/domain/types';
import { Card, HeartToggle, Text } from '@/ui';
import { stageAccent } from './logic';
import { Tag } from './Tag';
import { useSavedAct } from './useSavedActs';

type Props = { act: Act; onPress: () => void };

/** Start time, then a card with a stage colored left edge, the act and a save heart. */
export function LineupRow({ act, onPress }: Props) {
  const [saved, toggle] = useSavedAct(act.id);
  const time = formatTime(act.start);
  const isActivity = act.kind === 'activity';
  return (
    <View style={styles.row}>
      <Text variant="bodyStrong" size={15} style={styles.time}>
        {time}
      </Text>
      <Card
        gap={8}
        padding={0}
        onPress={onPress}
        accessibilityRole="link"
        accessibilityLabel={`${time}, ${act.name}${isActivity ? ', activity' : ''}, ${act.stage}`}
        style={styles.flex}
        contentStyle={[styles.accent, { borderLeftColor: stageAccent[act.stage] }]}
      >
        <View style={styles.content}>
          <View style={styles.flex}>
            <View style={styles.titleLine}>
              <Text variant="bodyStrong" size={17}>
                {act.name}
              </Text>
              {isActivity ? <Tag>Activity</Tag> : null}
            </View>
            <Text size={13} muted>
              {act.stage}
            </Text>
          </View>
          <HeartToggle saved={saved} onToggle={toggle} label={`Save ${act.name} to my plan`} />
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  time: { width: 48, fontVariant: ['tabular-nums'] },
  flex: { flex: 1 },
  accent: { borderLeftWidth: 10 },
  content: {
    minHeight: 84,
    paddingVertical: 8,
    paddingRight: 8,
    paddingLeft: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  titleLine: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
});
