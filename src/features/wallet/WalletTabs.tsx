import { Segmented } from '@/ui';
import { goToWalletTab, walletTabs, type WalletTab } from './WalletHeader';

/** Munten, Tickets, Rewards segmented control. Each segment is its own route. */
export function WalletTabs({ value }: { value: WalletTab }) {
  return <Segmented options={walletTabs} value={value} onChange={goToWalletTab} label="Wallet" />;
}
