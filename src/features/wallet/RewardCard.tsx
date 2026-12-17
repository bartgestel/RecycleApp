import { View } from 'react-native';

import { Button, Card, Pill, ProgressBar, Text } from '@/ui';
import { Centered } from './Centered';
import type { RewardView } from './format';

type Props = { view: RewardView; onClaim: () => void; claiming: boolean };

/** Reward with progress. Shows a Claim button once the wallet can afford it. */
export function RewardCard({ view, onClaim, claiming }: Props) {
  const { reward, affordable, progress, subtitle, progressLabel, accent } = view;
  return (
    <Card gap={10} padding={12} contentStyle={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text variant="bodyStrong">{reward.title}</Text>
          <Text variant="small" weight="500" muted>
            {subtitle}
          </Text>
        </View>
        {affordable ? (
          <Button
            label="Claim"
            onPress={onClaim}
            disabled={claiming}
            height={40}
            fontSize={14}
            accessibilityHint={`Spends ${subtitle.split(' · ')[0].toLowerCase()}`}
          />
        ) : (
          <Centered>
            <Pill bg={accent} accessibilityLabel={`${progressLabel} collected`}>
              {progressLabel}
            </Pill>
          </Centered>
        )}
      </View>
      <ProgressBar value={progress} label={reward.title} fill={accent} height={14} />
    </Card>
  );
}
