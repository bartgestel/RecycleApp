import { repos } from '@/data/repos';
import { demoMode } from '../config';
import { appConnectivity } from './appConnectivity';
import { OfflineError } from './connectivity';
import { demoOfflineSince, demoQueue } from './demoSeed';
import { HandInQueue } from './HandInQueue';
import { createQueueStorage } from './storage';

let queue: HandInQueue | null = null;

/** Fills an empty queue with the hand-ins from the designs, once, in demo mode. */
async function seedDemo(q: HandInQueue): Promise<void> {
  await q.ready();
  if (q.snapshot().items.length > 0) return;
  for (const h of demoQueue) await q.enqueue(h);
  if (!appConnectivity().isOnline()) await q.setOfflineSince(demoOfflineSince);
}

/** The staff phone's queue. Hand-ins go to the backend through the idempotent HandInRepo. */
export function staffQueue(): HandInQueue {
  if (!queue) {
    queue = new HandInQueue(createQueueStorage(), async (handIn) => {
      if (!appConnectivity().isOnline()) throw new OfflineError();
      return repos().handIns.submit(handIn);
    });
    if (demoMode) void seedDemo(queue);
    else void queue.ready();
  }
  return queue;
}
