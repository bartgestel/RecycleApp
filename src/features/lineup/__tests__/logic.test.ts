import { acts, activities } from '@/data/mock/seed';
import { DEMO_NOW } from '@/domain/clock';
import type { Activity } from '@/domain/types';
import {
  activityBadge,
  activityStatusBadge,
  friendsGoingLabel,
  groupLineup,
  isLive,
  matchesLabel,
  setProgress,
  setStatusLabel,
} from '../logic';

const at = new Date(DEMO_NOW); // Sat 17:20
const paper = acts.find((a) => a.id === 'paper-tigers')!;

describe('groupLineup', () => {
  it('matches the design at Sat 17:20', () => {
    const g = groupLineup(acts, at);
    expect(g.now?.name).toBe('Paper Tigers');
    expect(g.upNext.map((a) => a.name)).toEqual(['Gaming finals', 'DJ Kora']);
    expect(g.later.map((a) => a.name)).toEqual(['Velvet Static']);
  });

  it('drops acts that already ended', () => {
    const g = groupLineup(acts, new Date('2027-07-17T19:30:00.000Z'));
    expect(g.now?.name).toBe('Velvet Static');
    expect(g.upNext).toEqual([]);
    expect(g.later).toEqual([]);
  });

  it('has no now card between sets', () => {
    const g = groupLineup(acts, new Date('2027-07-17T13:00:00.000Z'));
    expect(g.now).toBeNull();
    expect(g.upNext[0]?.name).toBe('Paper Tigers');
  });
});

describe('set timing', () => {
  it('reports progress and time left', () => {
    expect(isLive(paper, at)).toBe(true);
    expect(setProgress(paper, at)).toBeCloseTo(20 / 75);
    expect(setStatusLabel(paper, at)).toBe('Ends in 55 min');
  });

  it('handles sets that have not started or have ended', () => {
    const before = new Date('2027-07-17T13:30:00.000Z');
    expect(setProgress(paper, before)).toBe(0);
    expect(setStatusLabel(paper, before)).toBe('Starts in 1 h 30 min');
    const after = new Date('2027-07-17T17:00:00.000Z');
    expect(setProgress(paper, after)).toBe(1);
    expect(setStatusLabel(paper, after)).toBe('Ended');
    expect(isLive(paper, after)).toBe(false);
  });
});

describe('activity badges', () => {
  const byId = (id: string) => activities.find((a) => a.id === id)!;

  it('matches the design', () => {
    expect(activityBadge(byId('chess')).label).toBe('4 spots');
    expect(activityBadge(byId('gaming')).label).toBe('Live soon');
    expect(activityBadge(byId('football')).label).toBe('Open');
    expect(activityStatusBadge(byId('chess')).label).toBe('Open');
  });

  it('shows full and a single spot', () => {
    const chess: Activity = byId('chess');
    expect(activityBadge({ ...chess, registered: 16 }).label).toBe('Full');
    expect(activityBadge({ ...chess, registered: 15 }).label).toBe('1 spot');
    expect(activityStatusBadge({ ...chess, status: 'full' }).label).toBe('Full');
  });
});

describe('labels', () => {
  it('lists friends going', () => {
    expect(friendsGoingLabel([])).toBe('No friends going yet');
    expect(friendsGoingLabel(['Sam'])).toBe('Sam is going');
    expect(friendsGoingLabel(['Sam', 'Noor'])).toBe('Sam and Noor are going');
    expect(friendsGoingLabel(['Sam', 'Noor', 'Luca'])).toBe('Sam, Noor and Luca are going');
  });

  it('counts matches', () => {
    expect(matchesLabel(1)).toBe('1 match');
    expect(matchesLabel(8)).toBe('8 matches');
  });
});
