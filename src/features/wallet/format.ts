import { config } from '@/data/config';
import { canAfford } from '@/domain/rules';
import { FESTIVAL_UTC_OFFSET_MIN } from '@/domain/time';
import type { Reward, Transaction, WalletState } from '@/domain/types';
import { colors } from '@/theme';

const DAY_MS = 86_400_000;

/** Festival day number, 1 on the first day. Days are counted in festival local time (see FESTIVAL_UTC_OFFSET_MIN). */
export function festivalDayNumber(at: Date, start: string = config.festival.startDate): number {
  const localMs = at.getTime() + FESTIVAL_UTC_OFFSET_MIN * 60_000;
  const startMs = new Date(`${start}T00:00:00.000Z`).getTime();
  return Math.floor((localMs - startMs) / DAY_MS) + 1;
}

/** "Day 2" during the festival, null before or after it. */
export function festivalDayLabel(at: Date, days: number = config.festival.days): string | null {
  const n = festivalDayNumber(at);
  return n >= 1 && n <= days ? `Day ${n}` : null;
}

/** "+5", "-3" */
export function signedAmount(amount: number): string {
  return amount > 0 ? `+${amount}` : String(amount);
}

/** "2,340" */
export function formatCount(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function percent(part: number, whole: number): number {
  return whole > 0 ? Math.round((part / whole) * 100) : 0;
}

/** Transactions of one currency, newest first. */
export function transactionsOf(history: Transaction[], kind: Transaction['kind']): Transaction[] {
  return history.filter((t) => t.kind === kind).sort((a, b) => b.at.localeCompare(a.at));
}

/** "Draw" entries: every ticket currently held is one entry. */
export function entriesLabel(tickets: number): string {
  return `${tickets} ${tickets === 1 ? 'entry' : 'entries'}`;
}

const rewardAccents = [colors.yellow, colors.pink, colors.orange] as const;

export interface RewardView {
  reward: Reward;
  affordable: boolean;
  /** 0..1 */
  progress: number;
  subtitle: string;
  /** "4 of 6" */
  progressLabel: string;
  accent: string;
}

/** Builds what a reward card shows. Affordable rewards turn mint and get a Claim button. */
export function rewardViews(
  rewards: Reward[],
  wallet: Pick<WalletState, 'munten' | 'tickets'>,
): RewardView[] {
  let lockedIndex = 0;
  return rewards.map((reward) => {
    const munten = reward.cost.munten ?? 0;
    const tickets = reward.cost.tickets ?? 0;
    const usesTickets = tickets > 0;
    const have = usesTickets ? wallet.tickets : wallet.munten;
    const need = usesTickets ? tickets : munten;
    const affordable = canAfford(wallet, reward.cost);
    const unit = usesTickets ? `${need} tickets` : `${need} Munten`;
    const subtitle = usesTickets
      ? reward.sub.includes(unit)
        ? reward.sub
        : `${reward.sub}, ${unit}`
      : `Costs ${unit} · you have ${wallet.munten}`;
    const accent = affordable ? colors.mint : rewardAccents[lockedIndex++ % rewardAccents.length];
    return {
      reward,
      affordable,
      progress: need > 0 ? Math.min(1, have / need) : 1,
      subtitle,
      progressLabel: `${Math.min(have, need)} of ${need}`,
      accent,
    };
  });
}
