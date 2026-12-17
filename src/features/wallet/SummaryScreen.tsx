import { Trophy } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { ordinal } from '@/domain/rules';
import { useSummary } from '@/data/summaryQueries';
import { colors } from '@/theme';
import {
  Button,
  Card,
  ErrorCard,
  Header,
  IconBox,
  LoadingCard,
  Pill,
  ProgressBar,
  Screen,
  StatTile,
  Text,
} from '@/ui';
import { Centered } from './Centered';
import { formatCount, percent } from './format';
import type { FestivalSummary } from '@/domain/summary';

function DrawCard({ draw }: { draw: FestivalSummary['draw'] }) {
  const [showCode, setShowCode] = useState(false);
  return (
    <Card bg={colors.yellow} padding={16} contentStyle={{ gap: 8 }}>
      <Text variant="small">SUNDAY DRAW RESULT</Text>
      {draw ? (
        <>
          <Text variant="h2" size={26} accessibilityRole="header">
            {`You won ${draw.rewardTitle}`}
          </Text>
          <Text>Your code is ready for the next ticket sale.</Text>
          {showCode ? (
            <Card bg={colors.white} padding={12} gap={0} shadow={false}>
              <Text variant="small" weight="500" muted>
                Your code
              </Text>
              <Text variant="h2" selectable accessibilityLabel={`Your code is ${draw.code}`}>
                {draw.code}
              </Text>
            </Card>
          ) : (
            <Button label="Get my code" onPress={() => setShowCode(true)} height={48} />
          )}
        </>
      ) : (
        <>
          <Text variant="h2" size={26} accessibilityRole="header">
            No prize this time
          </Text>
          <Text>Every bag you handed in still counted for your team.</Text>
        </>
      )}
    </Card>
  );
}

function SummaryBody({ data }: { data: FestivalSummary }) {
  const festivalPct = percent(data.festival.bags, data.festival.goal);
  return (
    <>
      <DrawCard draw={data.draw} />

      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
        <StatTile value={String(data.handIns)} label="Hand-ins" bg={colors.mint} />
        <StatTile value={String(data.tickets)} label="Tickets" bg={colors.pink} />
        <StatTile value={String(data.munten)} label="Munten" bg={colors.orange} />
      </View>

      <Card
        padding={14}
        contentStyle={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
        accessibilityLabel={`Team ${data.team.name} finished ${ordinal(data.team.rank)}, ${data.team.bags} of ${data.team.goal} bags`}
      >
        <IconBox icon={Trophy} bg={colors.yellow} size={48} />
        <View style={{ flex: 1 }}>
          <Text variant="bodyStrong">
            {`Team ${data.team.name} finished ${ordinal(data.team.rank)}`}
          </Text>
          <Text variant="small" weight="500" muted>
            {`${data.team.bags} of ${data.team.goal} bags`}
          </Text>
        </View>
      </Card>

      <Card padding={14} contentStyle={{ gap: 8 }}>
        <Text variant="bodyStrong">
          {`Together we sorted ${formatCount(data.festival.bags)} bags`}
        </Text>
        <ProgressBar
          value={data.festival.bags / data.festival.goal}
          label="Festival goal"
          fill={colors.mint}
          height={16}
        />
        <Text variant="small" weight="500" muted>
          {`${festivalPct}% of the festival goal`}
        </Text>
      </Card>
    </>
  );
}

/** Post-event recap: draw result, personal stats, team result and the festival total. */
export function SummaryScreen() {
  const summary = useSummary();
  return (
    <Screen
      header={
        <Header
          title="Thanks!"
          right={
            <Centered>
              <Pill>After the festival</Pill>
            </Centered>
          }
        />
      }
    >
      {summary.isError && !summary.data ? (
        <ErrorCard message="Could not load your summary." onRetry={() => void summary.refetch()} />
      ) : null}
      {summary.isPending ? <LoadingCard label="Loading your summary" /> : null}
      {summary.data ? <SummaryBody data={summary.data} /> : null}
    </Screen>
  );
}
