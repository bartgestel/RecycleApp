import { MockBackend } from '@/data/mock/MockBackend';
import type { HandIn } from '@/domain/types';
import { OfflineError } from '../queue/connectivity';
import { HandInQueue } from '../queue/HandInQueue';
import { memoryStorage } from '../queue/memoryStorage';

const handIn = (id: string, item: HandIn['item'] = 'trashBag'): HandIn => ({
  id,
  braceletId: '4F2A',
  stationId: 's2',
  item,
  at: '2027-07-17T15:20:00.000Z',
  synced: false,
});

/** A backend that is reachable only while `online.value` is true. */
function setup(storage = memoryStorage()) {
  const backend = new MockBackend();
  const online = { value: false };
  const submit = jest.fn(async (h: HandIn) => {
    if (!online.value) throw new OfflineError();
    return backend.submitHandIn(h);
  });
  const queue = new HandInQueue(storage, submit);
  return { backend, online, submit, queue, storage };
}

const tickets = (b: MockBackend) => b.wallet('4F2A').tickets;
const orangeBags = (b: MockBackend) => b.teams.find((t) => t.id === 'orange')!.bags;

describe('HandInQueue', () => {
  it('saves a confirmed hand-in with no signal and keeps it waiting', async () => {
    const { queue, backend, storage } = setup();
    const before = tickets(backend);

    await queue.enqueue(handIn('a'));
    const result = await queue.sync();

    expect(result.error).toBe('No signal');
    expect(queue.snapshot().pending).toBe(1);
    expect(storage.data.items).toHaveLength(1);
    expect(storage.data.items[0].synced).toBe(false);
    expect(tickets(backend)).toBe(before);
  });

  it('credits the wallet and team once the signal is back', async () => {
    const { queue, backend, online } = setup();
    const before = { t: tickets(backend), bags: orangeBags(backend) };
    await queue.enqueue(handIn('a'));
    await queue.enqueue(handIn('b', 'ashtray'));

    online.value = true;
    const result = await queue.sync();

    expect(result.synced.map((h) => h.id)).toEqual(['a', 'b']);
    expect(queue.snapshot().pending).toBe(0);
    expect(tickets(backend)).toBe(before.t + 2);
    expect(orangeBags(backend)).toBe(before.bags + 2);
  });

  it('never double counts when a sync runs twice', async () => {
    const { queue, backend, online, submit } = setup();
    const before = tickets(backend);
    await queue.enqueue(handIn('a'));
    online.value = true;

    const [first, second] = await Promise.all([queue.sync(), queue.sync()]);
    await queue.sync();

    expect(first).toBe(second);
    expect(submit).toHaveBeenCalledTimes(1);
    expect(tickets(backend)).toBe(before + 1);
  });

  it('does not double count when the app dies between submit and saving the synced flag', async () => {
    const storage = memoryStorage();
    const { queue, backend, online } = setup(storage);
    const before = tickets(backend);
    await queue.enqueue(handIn('a'));
    online.value = true;
    const markSynced = jest
      .spyOn(storage, 'markSynced')
      .mockRejectedValueOnce(new Error('App killed'));

    expect((await queue.sync()).error).toBe('App killed');
    markSynced.mockRestore();

    // Restart: a new queue over the same storage sends the item again.
    const restarted = new HandInQueue(storage, async (h) => backend.submitHandIn(h));
    await restarted.sync();

    expect(restarted.snapshot().pending).toBe(0);
    expect(tickets(backend)).toBe(before + 1);
  });

  it('keeps queued items across an app restart and syncs them later', async () => {
    const storage = memoryStorage();
    const first = setup(storage);
    await first.queue.enqueue(handIn('a'));
    await first.queue.enqueue(handIn('b', 'canBag'));
    await first.queue.setOfflineSince('2027-07-17T14:52:00.000Z');

    const backend = first.backend;
    const munten = backend.wallet('4F2A').munten;
    const restarted = new HandInQueue(storage, (h) => Promise.resolve(backend.submitHandIn(h)));
    await restarted.ready();

    expect(restarted.snapshot().pending).toBe(2);
    expect(restarted.snapshot().offlineSince).toBe('2027-07-17T14:52:00.000Z');

    await restarted.sync();
    expect(restarted.snapshot().pending).toBe(0);
    expect(backend.wallet('4F2A').munten).toBe(munten + 5);
  });

  it('sends items in order and stops at the first failure', async () => {
    const sent: string[] = [];
    let fail = true;
    const q = new HandInQueue(memoryStorage(), async (h) => {
      if (h.id === 'b' && fail) throw new Error('Server error');
      sent.push(h.id);
    });
    await q.enqueue(handIn('a'));
    await q.enqueue(handIn('b'));
    await q.enqueue(handIn('c'));

    const result = await q.sync();
    expect(result.error).toBe('Server error');
    expect(sent).toEqual(['a']);
    expect(q.pendingItems().map((h) => h.id)).toEqual(['b', 'c']);

    fail = false;
    await q.sync();
    expect(sent).toEqual(['a', 'b', 'c']);
    expect(q.snapshot().pending).toBe(0);
  });

  it('keeps one item when the same hand-in is confirmed twice', async () => {
    const { queue } = setup();
    await queue.enqueue(handIn('a'));
    await queue.enqueue(handIn('a'));
    expect(queue.snapshot().items).toHaveLength(1);
  });

  it('tells listeners which hand-ins reached the backend', async () => {
    const { queue, online } = setup();
    const heard = jest.fn();
    queue.onSynced(heard);
    await queue.enqueue(handIn('a'));
    online.value = true;
    await queue.sync();
    expect(heard).toHaveBeenCalledWith([expect.objectContaining({ id: 'a', synced: true })]);
  });
});
