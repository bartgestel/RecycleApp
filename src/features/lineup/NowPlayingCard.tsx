import { View } from 'react-native';

import { formatTime } from '@/domain/time';
import type { Act } from '@/domain/types';
import { colors } from '@/theme';
import { Card, HeartToggle, Pill, ProgressBar, Text } from '@/ui';
import { setProgress } from './logic';
import { useSavedAct } from './useSavedActs';

type Props = { act: Act; at: Date; onPress: () => void };

/** Yellow hero card for the act on stage right now. */
export function NowPlayingCard({ act, at, onPress }: Props) {
  const [saved, toggle] = useSavedAct(act.id);
  const meta = `${act.stage} · ${formatTime(act.start)} to ${formatTime(act.end)} · ${act.walkMinutes} min walk`;
  return (
    <Card
      bg={colors.yellow}
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel={`Playing now: ${act.name}, ${meta}`}
      contentStyle={{ gap: 8 }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View>
          <Pill bg={colors.orange}>PLAYING NOW</Pill>
        </View>
        <HeartToggle saved={saved} onToggle={toggle} label={`Save ${act.name} to my plan`} />
      </View>
      <Text variant="stat" weight="800" style={{ lineHeight: 35 }}>
        {act.name}
      </Text>
      <Text>{meta}</Text>
      <ProgressBar
        value={setProgress(act, at)}
        label="Set progress"
        fill={colors.ink}
        height={14}
      />
    </Card>
  );
}
