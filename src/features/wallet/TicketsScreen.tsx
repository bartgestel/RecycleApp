import { ArrowRight, Trophy } from 'lucide-react-native';
import { router } from 'expo-router';

import { festivalEnded } from '@/domain/clock';
import { rules } from '@/domain/rules';
import { useWallet } from '@/data/queries';
import { colors } from '@/theme';
import { Card, EmptyCard, ErrorCard, Icon, IconBox, LoadingCard, Row, Screen, Text } from '@/ui';
import { BraceletCard } from './BraceletCard';
import { TransactionRow } from './TransactionRow';
import { WalletHeader } from './WalletHeader';
import { WalletTabs } from './WalletTabs';
import { entriesLabel, transactionsOf } from './format';

export function TicketsScreen() {
  const wallet = useWallet();
  const tickets = wallet.data ? transactionsOf(wallet.data.history, 'ticket') : [];
  const ended = festivalEnded();

  return (
    <Screen header={<WalletHeader />}>
      <WalletTabs value="tickets" />
      <BraceletCard />

      {ended ? (
        <Row
          title="See your festival summary"
          subtitle="Draw result and your team result"
          bg={colors.mint}
          gap={12}
          left={<IconBox icon={Trophy} bg={colors.yellow} />}
          right={<Icon icon={ArrowRight} />}
          onPress={() => router.navigate('/summary')}
        />
      ) : null}

      <Card bg={colors.yellow} padding={16} contentStyle={{ gap: 6 }}>
        <Text variant="small">{`${rules.draw.day} draw, ${rules.draw.time}`.toUpperCase()}</Text>
        <Text variant="stat" size={30}>
          {wallet.data ? entriesLabel(wallet.data.tickets) : '... entries'}
        </Text>
        <Text>Every ticket is one entry for next year&apos;s ticket discounts and merch.</Text>
      </Card>

      {wallet.isError ? (
        <ErrorCard
          message="Could not refresh your tickets. Showing the last known entries."
          onRetry={() => void wallet.refetch()}
        />
      ) : null}
      {wallet.isPending ? <LoadingCard label="Loading your tickets" /> : null}
      {wallet.data && tickets.length === 0 ? (
        <EmptyCard title="Hand in a full trash bag or ashtray to earn your first ticket." />
      ) : null}
      {tickets.map((t) => (
        <TransactionRow key={t.id} transaction={t} />
      ))}
    </Screen>
  );
}
