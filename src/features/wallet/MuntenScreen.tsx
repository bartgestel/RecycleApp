import { Nfc } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { useMe, useWallet } from '@/data/queries';
import { colors } from '@/theme';
import { Button, Card, EmptyCard, ErrorCard, LoadingCard, Screen, SectionTitle, Text } from '@/ui';
import { BraceletCard } from './BraceletCard';
import { BraceletSheet } from './BraceletSheet';
import { TransactionRow } from './TransactionRow';
import { WalletHeader } from './WalletHeader';
import { WalletTabs } from './WalletTabs';
import { transactionsOf } from './format';

export function MuntenScreen() {
  const me = useMe();
  const wallet = useWallet();
  const [showBracelet, setShowBracelet] = useState(false);
  const [topUpHint, setTopUpHint] = useState(false);
  const recent = wallet.data ? transactionsOf(wallet.data.history, 'munten') : [];
  const balance = wallet.data ? `${wallet.data.munten} Munten` : '... Munten';

  return (
    <Screen header={<WalletHeader />}>
      <WalletTabs value="munten" />

      <Card
        bg={colors.yellow}
        padding={0}
        contentStyle={{ paddingVertical: 14, paddingHorizontal: 16, gap: 6 }}
      >
        <Text variant="small">YOUR BALANCE</Text>
        <Text variant="hero" accessibilityLabel={`Balance ${balance}`}>
          {balance}
        </Text>
        <Text>Spend at the bar and food stands</Text>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
          <Button
            label="Top up"
            onPress={() => setTopUpHint(true)}
            height={48}
            style={{ flex: 1 }}
          />
          <Button
            label="Show bracelet"
            icon={Nfc}
            variant="secondary"
            onPress={() => setShowBracelet(true)}
            height={48}
            style={{ flex: 1 }}
          />
        </View>
        {topUpHint ? (
          <Text accessibilityLiveRegion="polite">
            Top up at any Munten booth or bar. Online top up is coming soon.
          </Text>
        ) : null}
      </Card>

      <BraceletCard />

      <SectionTitle>Recent</SectionTitle>
      {wallet.isError ? (
        <ErrorCard
          message="Could not refresh your wallet. Showing the last known balance."
          onRetry={() => void wallet.refetch()}
        />
      ) : null}
      {wallet.isPending ? <LoadingCard label="Loading your wallet" /> : null}
      {wallet.data && recent.length === 0 ? (
        <EmptyCard title="No Munten spent or earned yet." />
      ) : null}
      {recent.map((t) => (
        <TransactionRow key={t.id} transaction={t} />
      ))}

      <BraceletSheet
        visible={showBracelet}
        braceletId={me.data?.braceletId ?? ''}
        onClose={() => setShowBracelet(false)}
      />
    </Screen>
  );
}
