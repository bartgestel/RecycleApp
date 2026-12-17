import {
  canAfford,
  checkInExpiry,
  dedupeHandIns,
  isCheckInActive,
  ordinal,
  rankTeams,
  rewardFor,
  rewardLabel,
  rewardProgress,
  teamProgress,
} from '../rules';
import type { HandIn, Reward } from '../types';

describe('economy rules', () => {
  it('rewards each item type', () => {
    expect(rewardFor('trashBag')).toEqual({ tickets: 1 });
    expect(rewardFor('ashtray')).toEqual({ tickets: 1 });
    expect(rewardFor('canBag')).toEqual({ munten: 5 });
  });

  it('labels rewards', () => {
    expect(rewardLabel({ tickets: 1 })).toBe('+1 ticket');
    expect(rewardLabel({ tickets: 2 })).toBe('+2 tickets');
    expect(rewardLabel({ munten: 5 })).toBe('+5 Munten');
  });

  it('checks affordability', () => {
    const wallet = { munten: 18, tickets: 4 };
    expect(canAfford(wallet, { munten: 5 })).toBe(true);
    expect(canAfford(wallet, { tickets: 6 })).toBe(false);
    expect(canAfford(wallet, { tickets: 4 })).toBe(true);
  });

  it('measures reward progress', () => {
    const hoodie: Reward = { id: 'r3', title: 'Festival hoodie', cost: { tickets: 10 }, sub: '' };
    expect(rewardProgress({ munten: 0, tickets: 4 }, hoodie)).toBeCloseTo(0.4);
    expect(rewardProgress({ munten: 0, tickets: 12 }, hoodie)).toBe(1);
  });
});

describe('check-ins', () => {
  it('expire after 2 hours', () => {
    const at = '2027-07-17T15:00:00.000Z';
    const exp = checkInExpiry(at);
    expect(exp).toBe('2027-07-17T17:00:00.000Z');
    expect(isCheckInActive(exp, new Date('2027-07-17T16:59:00.000Z'))).toBe(true);
    expect(isCheckInActive(exp, new Date('2027-07-17T17:00:00.000Z'))).toBe(false);
  });
});

describe('teams', () => {
  it('ranks by progress', () => {
    const ranked = rankTeams([
      { id: 'a', bags: 50, goal: 200 },
      { id: 'b', bags: 150, goal: 200 },
    ]);
    expect(ranked.map((t) => t.id)).toEqual(['b', 'a']);
    expect(teamProgress({ bags: 124, goal: 200 })).toBeCloseTo(0.62);
  });

  it('formats ordinals', () => {
    expect([1, 2, 3, 4, 11, 12, 21, 22].map(ordinal)).toEqual([
      '1st',
      '2nd',
      '3rd',
      '4th',
      '11th',
      '12th',
      '21st',
      '22nd',
    ]);
  });
});

describe('hand-in idempotency', () => {
  const h = (id: string): HandIn => ({
    id,
    braceletId: '4F2A',
    stationId: 's2',
    item: 'trashBag',
    at: '2027-07-17T15:24:00.000Z',
    synced: false,
  });

  it('drops hand-ins already seen and duplicates within a batch', () => {
    const fresh = dedupeHandIns(new Set(['a']), [h('a'), h('b'), h('b'), h('c')]);
    expect(fresh.map((x) => x.id)).toEqual(['b', 'c']);
  });
});
