import type { HandIn } from '@/domain/types';

/** What the queue keeps on the phone. Survives app restarts. */
export interface QueueData {
  /** Every hand-in confirmed on this phone, oldest first. `synced` flips once the backend has it. */
  items: HandIn[];
  /** When the signal was lost, ISO time. Null while online. */
  offlineSince: string | null;
}

/** Persistence for the offline queue. SQLite on phones, AsyncStorage on web, memory in tests. */
export interface QueueStorage {
  load(): Promise<QueueData>;
  add(handIn: HandIn): Promise<void>;
  markSynced(id: string): Promise<void>;
  setOfflineSince(at: string | null): Promise<void>;
}

export interface QueueSnapshot {
  loaded: boolean;
  items: readonly HandIn[];
  pending: number;
  offlineSince: string | null;
  syncing: boolean;
  lastSyncAt: string | null;
  lastError: string | null;
}

export interface SyncResult {
  synced: HandIn[];
  /** Set when the sync stopped early. Items after the failure stay queued in order. */
  error?: string;
}
