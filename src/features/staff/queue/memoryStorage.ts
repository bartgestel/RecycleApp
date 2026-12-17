import type { HandIn } from '@/domain/types';
import type { QueueData, QueueStorage } from './types';

/** In-memory storage. Used in tests, and shared state survives "restarts" of the queue object. */
export function memoryStorage(initial: Partial<QueueData> = {}): QueueStorage & {
  data: QueueData;
} {
  const data: QueueData = {
    items: (initial.items ?? []).map((h) => ({ ...h })),
    offlineSince: initial.offlineSince ?? null,
  };
  return {
    data,
    load: async () => ({
      items: data.items.map((h) => ({ ...h })),
      offlineSince: data.offlineSince,
    }),
    add: async (handIn: HandIn) => {
      if (!data.items.some((h) => h.id === handIn.id)) data.items.push({ ...handIn });
    },
    markSynced: async (id: string) => {
      const item = data.items.find((h) => h.id === id);
      if (item) item.synced = true;
    },
    setOfflineSince: async (at) => {
      data.offlineSince = at;
    },
  };
}
