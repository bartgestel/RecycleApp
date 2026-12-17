/** Whether the phone can reach the festival backend. */
export interface Connectivity {
  isOnline(): boolean;
  /** Calls the listener now and on every change. Returns an unsubscribe function. */
  subscribe(listener: (online: boolean) => void): () => void;
}

/** Thrown by the submit function when there is no signal, so the queue keeps the item. */
export class OfflineError extends Error {
  constructor() {
    super('No signal');
    this.name = 'OfflineError';
  }
}

/** Manually driven connectivity, for tests. */
export function manualConnectivity(initial = false): Connectivity & { set(online: boolean): void } {
  let online = initial;
  const listeners = new Set<(online: boolean) => void>();
  return {
    isOnline: () => online,
    subscribe(listener) {
      listeners.add(listener);
      listener(online);
      return () => listeners.delete(listener);
    },
    set(next) {
      if (next === online) return;
      online = next;
      for (const l of listeners) l(online);
    },
  };
}
