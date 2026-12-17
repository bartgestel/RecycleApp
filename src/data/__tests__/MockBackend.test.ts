import { MockBackend } from '../mock/MockBackend';
import type { HandIn } from '@/domain/types';

const handIn = (id: string, item: HandIn['item'] = 'trashBag'): HandIn => ({
  id,
  braceletId: '4F2A',
  stationId: 's2',
  item,
  at: '2027-07-17T15:24:00.000Z',
  synced: false,
});

describe('MockBackend', () => {
  it('credits a ticket and a team bag for a trash bag', () => {
    const b = new MockBackend();
    const before = b.wallet('4F2A');
    const team = b.teams.find((t) => t.id === 'orange')!.bags;

    expect(b.submitHandIn(handIn('x1'))).toBe(true);

    const after = b.wallet('4F2A');
    expect(after.tickets).toBe(before.tickets + 1);
    expect(after.munten).toBe(before.munten);
    expect(b.teams.find((t) => t.id === 'orange')!.bags).toBe(team + 1);
    expect(after.history[0]).toMatchObject({ title: 'Trash bag handed in', place: 'Food court' });
  });

  it('credits 5 Munten for a bag of cans', () => {
    const b = new MockBackend();
    const before = b.wallet('4F2A').munten;
    b.submitHandIn(handIn('x2', 'canBag'));
    expect(b.wallet('4F2A').munten).toBe(before + 5);
  });

  it('never double counts the same hand-in id', () => {
    const b = new MockBackend();
    const before = b.wallet('4F2A').tickets;
    b.submitHandIn(handIn('dup'));
    expect(b.submitHandIn(handIn('dup'))).toBe(false);
    expect(b.wallet('4F2A').tickets).toBe(before + 1);
  });

  it('claims affordable rewards only', () => {
    const b = new MockBackend();
    const drink = { id: 'r1', title: 'Free drink', cost: { munten: 5 }, sub: '' };
    const hoodie = { id: 'r3', title: 'Festival hoodie', cost: { tickets: 10 }, sub: '' };
    expect(b.claim('4F2A', drink).munten).toBe(13);
    expect(() => b.claim('4F2A', hoodie)).toThrow();
  });

  it('replaces a user check-in and expires it', () => {
    const b = new MockBackend();
    const c = b.checkIn('me', 'm1');
    expect(b.activeCheckIns().filter((x) => x.userId === 'me')).toEqual([c]);
    b.checkIn('me', 'm2');
    expect(b.activeCheckIns().filter((x) => x.userId === 'me')).toHaveLength(1);
    b.checkOut('me');
    expect(b.activeCheckIns().some((x) => x.userId === 'me')).toBe(false);
  });
});
