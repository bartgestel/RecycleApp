import { history, rewards } from '@/data/mock/seed';
import { colors } from '@/theme';
import {
  entriesLabel,
  festivalDayLabel,
  festivalDayNumber,
  formatCount,
  percent,
  rewardViews,
  signedAmount,
  transactionsOf,
} from '../format';

describe('festival day', () => {
  it('counts days in festival local time', () => {
    expect(festivalDayNumber(new Date('2027-07-16T10:00:00Z'))).toBe(1);
    expect(festivalDayNumber(new Date('2027-07-17T15:20:00Z'))).toBe(2);
    // 23:30 UTC on Saturday is already Sunday 01:30 at the festival.
    expect(festivalDayNumber(new Date('2027-07-17T23:30:00Z'))).toBe(3);
  });

  it('labels only festival days', () => {
    expect(festivalDayLabel(new Date('2027-07-17T15:20:00Z'))).toBe('Day 2');
    expect(festivalDayLabel(new Date('2027-07-15T10:00:00Z'))).toBeNull();
    expect(festivalDayLabel(new Date('2027-07-19T10:00:00Z'))).toBeNull();
  });
});

describe('formatting', () => {
  it('signs amounts', () => {
    expect(signedAmount(5)).toBe('+5');
    expect(signedAmount(-3)).toBe('-3');
  });

  it('groups thousands', () => {
    expect(formatCount(2340)).toBe('2,340');
    expect(formatCount(1234567)).toBe('1,234,567');
    expect(formatCount(87)).toBe('87');
  });

  it('computes percentages and entries', () => {
    expect(percent(2340, 3000)).toBe(78);
    expect(percent(1, 0)).toBe(0);
    expect(entriesLabel(4)).toBe('4 entries');
    expect(entriesLabel(1)).toBe('1 entry');
  });

  it('filters transactions by currency, newest first', () => {
    const tickets = transactionsOf(history, 'ticket');
    expect(tickets.map((t) => t.place)).toEqual(['Food court', 'Main gate', 'Camping East']);
    const munten = transactionsOf(history, 'munten');
    expect(munten.map((t) => t.title)).toEqual(['Bottle refill', 'Bag of cans', 'Garden bar']);
  });
});

describe('rewardViews', () => {
  const views = rewardViews(rewards, { munten: 18, tickets: 4 });

  it('matches the Rewards design', () => {
    expect(views.map((v) => v.subtitle)).toEqual([
      'Costs 5 Munten · you have 18',
      'Ticket discount, 6 tickets',
      'Merch stand, 10 tickets',
      'Unlocks at 8 tickets',
    ]);
    expect(views.map((v) => v.progressLabel)).toEqual(['5 of 5', '4 of 6', '4 of 10', '4 of 8']);
    expect(views.map((v) => v.accent)).toEqual([
      colors.mint,
      colors.yellow,
      colors.pink,
      colors.orange,
    ]);
    expect(views.map((v) => v.affordable)).toEqual([true, false, false, false]);
  });

  it('unlocks a ticket reward once there are enough tickets', () => {
    const rich = rewardViews(rewards, { munten: 0, tickets: 8 });
    expect(rich.map((v) => v.affordable)).toEqual([false, true, false, true]);
    expect(rich[0].progress).toBe(0);
  });
});
