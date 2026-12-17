import { MockBackend } from '@/data/mock/MockBackend';
import type { HandIn } from '@/domain/types';
import { startAutoSync } from '../queue/autoSync';
import { backoffDelay } from '../queue/backoff';
import { manualConnectivity, OfflineError } from '../queue/connectivity';
import { HandInQueue } from '../queue/HandInQueue';
import { memoryStorage } from '../queue/memoryStorage';

const handIn = (id: string): HandIn => ({
  id,
  braceletId: '4F2A',
  stationId: 's2',
  item: 'trashBag',
  at: '2027-07-17T15:20:00.000Z',
  synced: false,
});

/** Lets pending promises (storage writes, submits) settle under fake timers. */
const flush = async () => {
  for (let i = 0; i < 10; i++) await Promise.resolve();
};

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe('backoffDelay', () => {
  it('doubles and caps at a minute', () => {
    expect([1, 2, 3, 4].map((n) => backoffDelay(n))).toEqual([2000, 4000, 8000, 16000]);
    expect(backoffDelay(20)).toBe(60_000);
  });
});

describe('startAutoSync', () => {
  function setup() {
    const backend = new MockBackend();
    const net = manualConnectivity(false);
    const submit = jest.fn(async (h: HandIn) => {
      if (!net.isOnline()) throw new OfflineError();
      return backend.submitHandIn(h);
    });
    const storage = memoryStorage();
    const queue = new HandInQueue(storage, submit);
    const stop = startAutoSync(queue, net);
    return { backend, net, submit, queue, storage, stop };
  }

  it('records when the signal was lost and syncs on reconnect', async () => {
    const { net, queue, backend, stop } = setup();
    const before = backend.wallet('4F2A').tickets;
    await queue.enqueue(handIn('a'));
    await flush();
    expect(queue.snapshot().offlineSince).not.toBeNull();
    expect(queue.snapshot().pending).toBe(1);

    net.set(true);
    await flush();

    expect(queue.snapshot().pending).toBe(0);
    expect(queue.snapshot().offlineSince).toBeNull();
    expect(backend.wallet('4F2A').tickets).toBe(before + 1);
    stop();
  });

  it('syncs a hand-in confirmed while online right away', async () => {
    const { net, queue, submit, stop } = setup();
    net.set(true);
    await flush();
    await queue.enqueue(handIn('a'));
    await flush();
    expect(submit).toHaveBeenCalledTimes(1);
    expect(queue.snapshot().pending).toBe(0);
    stop();
  });

  it('retries with backoff after a failure', async () => {
    const backend = new MockBackend();
    const net = manualConnectivity(true);
    let failures = 2;
    const submit = jest.fn(async (h: HandIn) => {
      if (failures > 0) {
        failures -= 1;
        throw new Error('Server error');
      }
      return backend.submitHandIn(h);
    });
    const queue = new HandInQueue(memoryStorage(), submit);
    const stop = startAutoSync(queue, net);
    await queue.enqueue(handIn('a'));
    await flush();
    expect(submit).toHaveBeenCalledTimes(1);

    jest.advanceTimersByTime(1999);
    await flush();
    expect(submit).toHaveBeenCalledTimes(1);

    jest.advanceTimersByTime(1);
    await flush();
    expect(submit).toHaveBeenCalledTimes(2);

    jest.advanceTimersByTime(4000);
    await flush();
    expect(submit).toHaveBeenCalledTimes(3);
    expect(queue.snapshot().pending).toBe(0);
    stop();
  });

  it('flapping signal never double counts', async () => {
    const { net, queue, backend, stop } = setup();
    const before = backend.wallet('4F2A').tickets;
    await queue.enqueue(handIn('a'));
    await queue.enqueue(handIn('b'));
    net.set(true);
    net.set(false);
    net.set(true);
    await flush();
    await queue.sync();
    expect(backend.wallet('4F2A').tickets).toBe(before + 2);
    stop();
  });

  it('picks up items left in storage after a restart', async () => {
    const backend = new MockBackend();
    const storage = memoryStorage({ items: [handIn('a'), handIn('b')] });
    const net = manualConnectivity(true);
    const queue = new HandInQueue(storage, (h) => Promise.resolve(backend.submitHandIn(h)));
    const before = backend.wallet('4F2A').tickets;

    const stop = startAutoSync(queue, net);
    await flush();

    expect(queue.snapshot().pending).toBe(0);
    expect(storage.data.items.every((h) => h.synced)).toBe(true);
    expect(backend.wallet('4F2A').tickets).toBe(before + 2);
    stop();
  });
});
