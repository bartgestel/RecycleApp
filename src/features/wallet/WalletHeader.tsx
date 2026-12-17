import { router } from 'expo-router';

import { now } from '@/domain/clock';
import { Header, Pill } from '@/ui';
import { Centered } from './Centered';
import { festivalDayLabel } from './format';

export type WalletTab = 'munten' | 'tickets' | 'rewards';

/** "Wallet" title with the festival day pill. */
export function WalletHeader() {
  const day = festivalDayLabel(now());
  return (
    <Header
      title="Wallet"
      right={
        day ? (
          <Centered>
            <Pill shadow>{day}</Pill>
          </Centered>
        ) : undefined
      }
    />
  );
}

export const walletTabs: { key: WalletTab; label: string }[] = [
  { key: 'munten', label: 'Munten' },
  { key: 'tickets', label: 'Tickets' },
  { key: 'rewards', label: 'Rewards' },
];

export function goToWalletTab(key: WalletTab): void {
  router.replace(`/wallet/${key}`);
}
