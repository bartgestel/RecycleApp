import { now } from '@/domain/clock';
import {
  canAfford,
  checkInExpiry,
  isCheckInActive,
  itemLabels,
  rewardFor,
  rules,
} from '@/domain/rules';
import type { CheckIn, HandIn, Reward, Team, Transaction, WalletState } from '@/domain/types';
import * as seed from './seed';

type Ledger = { munten: number; tickets: number; history: Transaction[] };

/**
 * In-memory stand-in for the festival backend. Holds wallets, teams, hand-ins and check-ins.
 * All mock repositories share one instance so the core loop updates every screen.
 */
export class MockBackend {
  readonly teams: Team[];
  private readonly wallets = new Map<string, Ledger>();
  private readonly braceletTeam = new Map<string, string>();
  private readonly handIns = new Map<string, HandIn>();
  private checkIns: CheckIn[];
  private txSeq = 0;

  constructor() {
    this.teams = seed.teams.map((t) => ({ ...t }));
    this.wallets.set(seed.ME.braceletId, {
      munten: seed.wallet.munten,
      tickets: seed.wallet.tickets,
      history: seed.history.map((t) => ({ ...t })),
    });
    this.braceletTeam.set(seed.ME.braceletId, seed.ME.teamId);
    for (const h of seed.myHandIns) this.handIns.set(h.id, { ...h });
    this.checkIns = seed.checkIns.map((c) => ({ ...c }));
  }

  private ledger(braceletId: string): Ledger {
    let l = this.wallets.get(braceletId);
    if (!l) {
      l = { munten: 0, tickets: 0, history: [] };
      this.wallets.set(braceletId, l);
    }
    return l;
  }

  wallet(braceletId: string): WalletState {
    const l = this.ledger(braceletId);
    return {
      munten: l.munten,
      tickets: l.tickets,
      history: [...l.history].sort((a, b) => b.at.localeCompare(a.at)),
    };
  }

  /** Idempotent by id. Credits the wallet and the team exactly once. */
  submitHandIn(handIn: HandIn): boolean {
    if (this.handIns.has(handIn.id)) return false;
    this.handIns.set(handIn.id, { ...handIn, synced: true });

    const reward = rewardFor(handIn.item);
    const l = this.ledger(handIn.braceletId);
    const place = seed.stations.find((s) => s.id === handIn.stationId)?.shortName ?? 'Station';
    if (reward.tickets) {
      l.tickets += reward.tickets;
      l.history.push({
        id: `tx-${++this.txSeq}`,
        kind: 'ticket',
        amount: reward.tickets,
        title: `${itemLabels[handIn.item].short} handed in`,
        place,
        at: handIn.at,
        item: handIn.item,
      });
    }
    if (reward.munten) {
      l.munten += reward.munten;
      l.history.push({
        id: `tx-${++this.txSeq}`,
        kind: 'munten',
        amount: reward.munten,
        title: itemLabels[handIn.item].short,
        place,
        at: handIn.at,
        item: handIn.item,
      });
    }

    const teamId = this.braceletTeam.get(handIn.braceletId);
    const team = this.teams.find((t) => t.id === teamId);
    if (team) team.bags += rules.teamBagsPerHandIn;
    return true;
  }

  handInsFor(braceletId: string): HandIn[] {
    return [...this.handIns.values()]
      .filter((h) => h.braceletId === braceletId)
      .sort((a, b) => b.at.localeCompare(a.at));
  }

  claim(braceletId: string, reward: Reward): WalletState {
    const l = this.ledger(braceletId);
    if (!canAfford(l, reward.cost)) throw new Error('Not enough to claim this reward');
    const at = now().toISOString();
    if (reward.cost.munten) {
      l.munten -= reward.cost.munten;
      l.history.push({
        id: `tx-${++this.txSeq}`,
        kind: 'munten',
        amount: -reward.cost.munten,
        title: reward.title,
        place: 'reward',
        at,
      });
    }
    if (reward.cost.tickets) {
      l.tickets -= reward.cost.tickets;
      l.history.push({
        id: `tx-${++this.txSeq}`,
        kind: 'ticket',
        amount: -reward.cost.tickets,
        title: reward.title,
        place: 'reward',
        at,
      });
    }
    return this.wallet(braceletId);
  }

  activeCheckIns(): CheckIn[] {
    const t = now();
    return this.checkIns.filter((c) => isCheckInActive(c.expiresAt, t));
  }

  checkIn(userId: string, meetPointId: string): CheckIn {
    const at = now().toISOString();
    const c: CheckIn = { userId, meetPointId, at, expiresAt: checkInExpiry(at) };
    this.checkIns = [...this.checkIns.filter((x) => x.userId !== userId), c];
    return c;
  }

  checkOut(userId: string): void {
    this.checkIns = this.checkIns.filter((x) => x.userId !== userId);
  }
}
