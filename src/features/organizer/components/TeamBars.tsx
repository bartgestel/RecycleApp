import { StyleSheet, View } from 'react-native';

import { rankTeams, teamProgress } from '@/domain/rules';
import type { Team } from '@/domain/types';
import { teams as teamColors } from '@/theme';
import { Card, ProgressBar, Text } from '@/ui';

/** Team progress towards the shared goal, best first. */
export function TeamBars({ teams }: { teams: Team[] }) {
  return (
    <Card padding={0}>
      <View style={styles.card}>
        <Text variant="h3" accessibilityRole="header">
          Teams
        </Text>
        {rankTeams(teams).map((t) => {
          const pct = Math.round(teamProgress(t) * 100);
          return (
            <View key={t.id} style={styles.row}>
              <Text variant="small" style={styles.name} numberOfLines={1}>
                Team {t.name}
              </Text>
              <ProgressBar
                value={teamProgress(t)}
                label={`Team ${t.name}`}
                fill={teamColors[t.id as keyof typeof teamColors]}
                height={12}
                thin
                style={styles.bar}
              />
              <Text variant="small" align="right" style={styles.pct}>
                {pct}%
              </Text>
            </View>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: 12, paddingHorizontal: 14, gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { width: 84 },
  bar: { flex: 1 },
  pct: { width: 34 },
});
