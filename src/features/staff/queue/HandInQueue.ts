import { now } from '@/domain/clock';
import type { HandIn } from '@/domain/types';
import type { QueueSnapshot, QueueStorage, SyncResult } from './types';

/** Sends one hand-in to the backend. Must be idempotent by `HandIn.id`. */
export type SubmitHandIn = (handIn: HandIn) => Promise<unknown>;

type Listener = () => void;
type SyncListener = (synced: HandIn[]) => void;

function message(e: unknown): string {
  return e instanceof Error ? e.message : 'Sync failed';
}

/**
 * Offline-first queue for staff hand-ins. Confirming writes to local storage first, so it works
 * without signal. `sync()` sends unsynced items in order and is safe to call at any time: calls
 * that overlap share one run, and the backend ignores ids it has already seen.
 */
export class HandInQueue {
  private items: HandIn[] = [];
  private offlineSince: string | null = null;
  private loaded = false;
  private loading: Promise<void> | null = null;
  private running: Promise<SyncResult> | null = null;
  private lastSyncAt: string | null = null;
  private lastError: string | null = null;
  private snap: QueueSnapshot;
  private readonly listeners = new Set<Listener>();
  private readonly syncListeners = new Set<SyncListener>();

  constructor(
    private readonly storage: QueueStorage,
    private readonly submit: SubmitHandIn,
  ) {
    this.snap = this.buildSnapshot();
  }

  /** Loads the stored queue once. Every other method waits for it. */
  ready(): Promise<void> {
    if (!this.loading) {
      this.loading = this.storage.load().then((data) => {
        this.items = data.items.map((h) => ({ ...h }));
        this.offlineSince = data.offlineSince;
        this.loaded = true;
        this.emit();
      });
    }
    return this.loading;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Called with the hand-ins that reached the backend after each successful step of a sync. */
  onSynced(listener: SyncListener): () => void {
    this.syncListeners.add(listener);
    return () => this.syncListeners.delete(listener);
  }

  /** Stable snapshot for React (useSyncExternalStore). */
  snapshot(): QueueSnapshot {
    return this.snap;
  }

  pendingItems(): HandIn[] {
    return this.items.filter((h) => !h.synced);
  }

  /** Saves a hand-in on this phone. Confirming the same id twice keeps one item. */
  async enqueue(handIn: HandIn): Promise<void> {
    await this.ready();
    if (this.items.some((h) => h.id === handIn.id)) return;
    const item = { ...handIn, synced: false };
    await this.storage.add(item);
    this.items.push(item);
    this.emit();
  }

  async setOfflineSince(at: string | null): Promise<void> {
    await this.ready();
    if (this.offlineSince === at) return;
    this.offlineSince = at;
    await this.storage.setOfflineSince(at);
    this.emit();
  }

  /** Sends unsynced hand-ins oldest first. Stops at the first failure so order is kept. */
  sync(): Promise<SyncResult> {
    if (!this.running) {
      this.running = this.run().finally(() => {
        this.running = null;
        this.emit();
      });
      this.emit();
    }
    return this.running;
  }

  private async run(): Promise<SyncResult> {
    await this.ready();
    const synced: HandIn[] = [];
    for (const item of this.pendingItems()) {
      try {
        await this.submit(item);
        await this.storage.markSynced(item.id);
      } catch (e) {
        this.lastError = message(e);
        this.notifySynced(synced);
        return { synced, error: this.lastError };
      }
      const done = { ...item, synced: true };
      this.items = this.items.map((h) => (h.id === item.id ? done : h));
      synced.push(done);
      this.emit();
    }
    this.lastError = null;
    this.lastSyncAt = now().toISOString();
    this.notifySynced(synced);
    return { synced };
  }

  private notifySynced(synced: HandIn[]): void {
    if (synced.length === 0) return;
    for (const l of this.syncListeners) l(synced);
  }

  private buildSnapshot(): QueueSnapshot {
    return {
      loaded: this.loaded,
      items: [...this.items],
      pending: this.items.filter((h) => !h.synced).length,
      offlineSince: this.offlineSince,
      syncing: this.running !== null,
      lastSyncAt: this.lastSyncAt,
      lastError: this.lastError,
    };
  }

  private emit(): void {
    this.snap = this.buildSnapshot();
    for (const l of this.listeners) l();
  }
}
