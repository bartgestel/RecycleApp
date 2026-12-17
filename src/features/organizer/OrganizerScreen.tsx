import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTeams } from '@/data/queries';
import { rules } from '@/domain/rules';
import { formatTime } from '@/domain/time';
import { colors } from '@/theme';
import { Button, Card, Header, Pill, ProgressBar, Screen, Text } from '@/ui';
import { OrganizerStat } from './components/OrganizerStat';
import { TeamBars } from './components/TeamBars';
import { organizerRepo } from './data';
import { exportReport } from './exportReport';
import { buildReportCsv, festivalProgress, totalBags } from './report';

const fmt = (n: number) => n.toLocaleString('en-US');

export function OrganizerScreen() {
  const overview = useQuery({
    queryKey: ['organizer', 'overview'],
    queryFn: () => organizerRepo().overview(),
  });
  const teams = useTeams();
  const [exportNote, setExportNote] = useState<string | null>(null);
  const o = overview.data;
  const progress = o ? festivalProgress(o) : 0;

  const onExport = () => {
    if (!o) return;
    const csv = buildReportCsv(o, teams.data ?? []);
    exportReport(csv, 'festival-recycle-report.csv')
      .then(() => setExportNote(null))
      .catch(() => setExportNote('Could not export the report. Try again.'));
  };

  return (
    <Screen header={<Header title="Overview" right={<Pill>Organizer</Pill>} />}>
      {overview.isError ? (
        <Text variant="body" style={styles.note}>
          Could not load the overview. Try again later.
        </Text>
      ) : null}

      <Card bg={colors.yellow} padding={0}>
        <View style={styles.hero}>
          <Text variant="small">BAGS SORTED TODAY</Text>
          <Text variant="hero" size={44}>
            {o ? fmt(totalBags(o)) : '...'}
          </Text>
          <ProgressBar value={progress} label="Festival goal" fill={colors.ink} height={16} />
          <Text variant="body">
            {Math.round(progress * 100)}% of the {fmt(rules.festivalGoal)} goal
            {o ? ` · updated ${formatTime(o.updatedAt)}` : ''}
          </Text>
        </View>
      </Card>

      <TeamBars teams={teams.data ?? []} />

      <View style={styles.stats}>
        <OrganizerStat
          value={o ? fmt(o.totals.trashBag) : '...'}
          label="Trash bags"
          bg={colors.mint}
        />
        <OrganizerStat value={o ? fmt(o.totals.canBag) : '...'} label="Can bags" bg={colors.pink} />
        <OrganizerStat
          value={o ? fmt(o.totals.ashtray) : '...'}
          label="Ashtrays"
          bg={colors.orange}
        />
      </View>

      <Card padding={0}>
        <View style={styles.busiest}>
          <Text variant="h3" accessibilityRole="header">
            Busiest stations
          </Text>
          {(o?.busiest ?? []).map((s) => (
            <View
              key={s.stationId}
              style={styles.stationRow}
              accessible
              accessibilityLabel={`${s.name}, ${s.count} hand-ins`}
            >
              <Text variant="body" weight="700">
                {s.name}
              </Text>
              <Text variant="body" weight="700">
                {fmt(s.count)}
              </Text>
            </View>
          ))}
        </View>
      </Card>

      <Button
        label="Export report"
        icon={ArrowRight}
        onPress={onExport}
        disabled={!o}
        style={styles.export}
      />
      {exportNote ? (
        <Text variant="small" style={styles.note} accessibilityLiveRegion="polite">
          {exportNote}
        </Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  busiest: { paddingVertical: 10, paddingHorizontal: 14, gap: 8 },
  hero: { paddingVertical: 14, paddingHorizontal: 16, gap: 8 },
  stats: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  stationRow: { flexDirection: 'row', justifyContent: 'space-between' },
  export: { alignSelf: 'flex-start' },
  note: { marginTop: 8 },
});
