import { now } from '@/domain/clock';
import { backoffDelay } from './backoff';
import type { Connectivity } from './connectivity';
import type { HandInQueue } from './HandInQueue';

type Timers = {
  setTimeout: (fn: () => void, ms: number) => ReturnType<typeof setTimeout>;
  clearTimeout: (t: ReturnType<typeof setTimeout>) => void;
};

const defaultTimers: Timers = {
  setTimeout: (fn, ms) => setTimeout(fn, ms),
  clearTimeout: (t) => clearTimeout(t),
};

/**
 * Background sync. Runs the queue whenever there is signal and something is waiting, and retries
 * with exponential backoff after a failure. Records when the signal was lost. Returns a stop
 * function.
 */
export function startAutoSync(
  queue: HandInQueue,
  connectivity: Connectivity,
  timers: Timers = defaultTimers,
): () => void {
  let online = false;
  let attempt = 0;
  let retry: ReturnType<typeof setTimeout> | null = null;
  let stopped = false;
  let active = false;

  const clearRetry = () => {
    if (retry) timers.clearTimeout(retry);
    retry = null;
  };

  const run = async (): Promise<void> => {
    retry = null;
    if (stopped || active || !online || queue.pendingItems().length === 0) return;
    active = true;
    const result = await queue.sync();
    active = false;
    if (stopped || !online) return;
    if (result.error) {
      attempt += 1;
      retry = timers.setTimeout(() => void run(), backoffDelay(attempt));
      return;
    }
    attempt = 0;
    // Hand-ins confirmed while the sync ran.
    if (queue.pendingItems().length > 0) void run();
  };

  /** Starts a run unless one is active or a retry is already scheduled. */
  const kick = () => {
    if (!online || active || retry || queue.snapshot().syncing) return;
    if (queue.pendingItems().length === 0) return;
    void run();
  };

  const offConnectivity = connectivity.subscribe((next) => {
    online = next;
    clearRetry();
    attempt = 0;
    void queue.ready().then(() => {
      if (stopped) return;
      if (next) {
        void queue.setOfflineSince(null);
        kick();
      } else if (!queue.snapshot().offlineSince) {
        void queue.setOfflineSince(now().toISOString());
      }
    });
  });
  const offQueue = queue.subscribe(kick);

  return () => {
    stopped = true;
    clearRetry();
    offConnectivity();
    offQueue();
  };
}
