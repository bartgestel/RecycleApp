import AsyncStorage from '@react-native-async-storage/async-storage';

import type { QueueData, QueueStorage } from './types';

const KEY = 'staff-queue';

/**
 * Web storage for the staff queue (expo-sqlite on web needs extra server headers). Phones use
 * storage.native.ts, which is SQLite.
 */
export function createQueueStorage(key = KEY): QueueStorage {
  let cache: QueueData | null = null;
  const read = async (): Promise<QueueData> => {
    if (!cache) {
      const raw = await AsyncStorage.getItem(key);
      cache = raw ? (JSON.parse(raw) as QueueData) : { items: [], offlineSince: null };
    }
    return cache;
  };
  const write = (data: QueueData) => AsyncStorage.setItem(key, JSON.stringify(data));

  return {
    async load() {
      const data = await read();
      return { items: data.items.map((h) => ({ ...h })), offlineSince: data.offlineSince };
    },
    async add(h) {
      const data = await read();
      if (data.items.some((x) => x.id === h.id)) return;
      data.items.push({ ...h });
      await write(data);
    },
    async markSynced(id) {
      const data = await read();
      data.items = data.items.map((h) => (h.id === id ? { ...h, synced: true } : h));
      await write(data);
    },
    async setOfflineSince(at) {
      const data = await read();
      data.offlineSince = at;
      await write(data);
    },
  };
}
