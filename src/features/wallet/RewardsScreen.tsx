import { useState } from 'react';

import { useClaimMutation, useMe, useRewards, useWallet } from '@/data/queries';
import { colors } from '@/theme';
import { Card, ErrorCard, LoadingCard, Screen, Text } from '@/ui';
import { RewardCard } from './RewardCard';
import { WalletHeader } from './WalletHeader';
import { WalletTabs } from './WalletTabs';
import { rewardViews } from './format';

export function RewardsScreen() {
  const me = useMe();
  const wallet = useWallet();
  const rewards = useRewards();
  const claim = useClaimMutation();
  const [claimed, setClaimed] = useState<string | null>(null);

  const views = wallet.data && rewards.data ? rewardViews(rewards.data, wallet.data) : [];

  const onClaim = (rewardId: string, title: string) => {
    const braceletId = me.data?.braceletId;
    if (!braceletId) return;
    setClaimed(null);
    claim.mutate({ braceletId, rewardId }, { onSuccess: () => setClaimed(title) });
  };

  return (
    <Screen header={<WalletHeader />}>
      <WalletTabs value="rewards" />

      {claimed ? (
        <Card bg={colors.mint} padding={12} gap={10}>
          <Text variant="bodyStrong" accessibilityLiveRegion="polite">
            {`${claimed} claimed. Show your bracelet to collect it.`}
          </Text>
        </Card>
      ) : null}
      {claim.isError ? (
        <ErrorCard message="That did not work. Your balance has not changed." />
      ) : null}
      {wallet.isError || rewards.isError ? (
        <ErrorCard
          message="Could not refresh rewards."
          onRetry={() => {
            void wallet.refetch();
            void rewards.refetch();
          }}
        />
      ) : null}
      {wallet.isPending || rewards.isPending ? <LoadingCard label="Loading rewards" /> : null}

      {views.map((v) => (
        <RewardCard
          key={v.reward.id}
          view={v}
          claiming={claim.isPending}
          onClaim={() => onClaim(v.reward.id, v.reward.title)}
        />
      ))}
    </Screen>
  );
}
