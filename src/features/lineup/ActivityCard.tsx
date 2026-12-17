import { ChessPawn, Gamepad2, Navigation2 } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { formatDayTime } from '@/domain/time';
import type { Activity } from '@/domain/types';
import { colors } from '@/theme';
import { Card, IconBox, Pill, Text, type IconComponent } from '@/ui';
import { activityBadge } from './logic';

const look: Record<Activity['kind'], { icon: IconComponent; bg: string }> = {
  chess: { icon: ChessPawn, bg: colors.pink },
  gaming: { icon: Gamepad2, bg: colors.mint },
  sport: { icon: Navigation2, bg: colors.orange },
};

type Props = { activity: Activity; onPress?: () => void };

/** Tournament or game: icon, title, where and when, status pill and a short blurb. */
export function ActivityCard({ activity, onPress }: Props) {
  const { icon, bg } = look[activity.kind];
  const badge = activityBadge(activity);
  const when = `${activity.venue} · ${formatDayTime(activity.start)}`;
  return (
    <Card
      onPress={onPress}
      accessibilityRole={onPress ? 'link' : undefined}
      accessibilityLabel={`${activity.title}, ${when}, ${badge.label}. ${activity.blurb}`}
      padding={0}
    >
      <View style={styles.content}>
        <View style={styles.top}>
          <IconBox icon={icon} bg={bg} size={48} />
          <View style={styles.flex}>
            <Text variant="h3" size={19}>
              {activity.title}
            </Text>
            <Text variant="small">{when}</Text>
          </View>
          <View>
            <Pill bg={badge.bg}>{badge.label}</Pill>
          </View>
        </View>
        <Text>{activity.blurb}</Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  content: { paddingVertical: 12, paddingHorizontal: 14, gap: 8 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1 },
});
