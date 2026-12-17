import type { HandIn, ItemType, Reward, RewardCost, Team, WalletState } from './types';

/** Economy rules. Change values here, never in components. */
export const rules = {
  rewards: {
    trashBag: { tickets: 1 },
    ashtray: { tickets: 1 },
    canBag: { munten: 5 },
  } satisfies Record<ItemType, RewardCost>,
  teamBagsPerHandIn: 1,
  teamGoal: 200,
  festivalGoal: 3000,
  checkInHours: 2,
  /** Sunday draw, local festival time. */
  draw: { day: 'Sunday', time: '21:00' },
} as const;

export const itemLabels: Record<ItemType, { short: string; long: string; staff: string }> = {
  trashBag: { short: 'Trash bag', long: 'Full trash bag', staff: 'Trash bag' },
  canBag: { short: 'Bag of cans', long: 'Bag of cans', staff: 'Cans' },
  ashtray: { short: 'Ashtray', long: 'Full portable ashtray', staff: 'Ashtray' },
};

export function rewardFor(item: ItemType): RewardCost {
  return rules.rewards[item];
}

/** "+1 ticket", "+5 Munten". */
export function rewardLabel(cost: RewardCost): string {
  const parts: string[] = [];
  if (cost.tickets) parts.push(`+${cost.tickets} ticket${cost.tickets === 1 ? '' : 's'}`);
  if (cost.munten) parts.push(`+${cost.munten} Munten`);
  return parts.join(', ');
}

export function canAfford(
  wallet: Pick<WalletState, 'munten' | 'tickets'>,
  cost: RewardCost,
): boolean {
  return (cost.tickets ?? 0) <= wallet.tickets && (cost.munten ?? 0) <= wallet.munten;
}

/** Progress towards a reward, 0..1, measured in its main currency. */
export function rewardProgress(
  wallet: Pick<WalletState, 'munten' | 'tickets'>,
  reward: Reward,
): number {
  if (reward.cost.tickets) return Math.min(1, wallet.tickets / reward.cost.tickets);
  if (reward.cost.munten) return Math.min(1, wallet.munten / reward.cost.munten);
  return 1;
}

const HOUR_MS = 60 * 60 * 1000;

export function checkInExpiry(at: string): string {
  return new Date(new Date(at).getTime() + rules.checkInHours * HOUR_MS).toISOString();
}

export function isCheckInActive(expiresAt: string, now: Date): boolean {
  return new Date(expiresAt).getTime() > now.getTime();
}

export function teamProgress(team: Pick<Team, 'bags' | 'goal'>): number {
  return team.goal > 0 ? Math.min(1, team.bags / team.goal) : 0;
}

/** Teams sorted by progress, best first. */
export function rankTeams<T extends Pick<Team, 'bags' | 'goal'>>(teams: T[]): T[] {
  return [...teams].sort((a, b) => teamProgress(b) - teamProgress(a));
}

export function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] ?? s[v] ?? s[0]}`;
}

/**
 * Applies hand-ins to a ledger exactly once per id. Returns only the hand-ins that were new,
 * so a sync that runs twice never double counts.
 */
export function dedupeHandIns(seen: ReadonlySet<string>, incoming: HandIn[]): HandIn[] {
  const fresh: HandIn[] = [];
  const local = new Set(seen);
  for (const h of incoming) {
    if (local.has(h.id)) continue;
    local.add(h.id);
    fresh.push(h);
  }
  return fresh;
}
