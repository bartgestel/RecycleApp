import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import type { HandIn, ItemType } from '@/domain/types';
import type { QueueStorage } from './types';

type Row = {
  id: string;
  bracelet_id: string;
  station_id: string;
  item: string;
  at: string;
  synced: number;
};

const SCHEMA = `
PRAGMA journal_mode = WAL;
CREATE TABLE IF NOT EXISTS hand_ins (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  id TEXT NOT NULL UNIQUE,
  bracelet_id TEXT NOT NULL,
  station_id TEXT NOT NULL,
  item TEXT NOT NULL,
  at TEXT NOT NULL,
  synced INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS queue_meta (key TEXT PRIMARY KEY NOT NULL, value TEXT);
`;

const toHandIn = (r: Row): HandIn => ({
  id: r.id,
  braceletId: r.bracelet_id,
  stationId: r.station_id,
  item: r.item as ItemType,
  at: r.at,
  synced: r.synced === 1,
});

/** SQLite storage for the staff queue. Rows keep insertion order through `seq`. */
export function createQueueStorage(name = 'staff-queue.db'): QueueStorage {
  let db: Promise<SQLiteDatabase> | null = null;
  const open = () => {
    if (!db) {
      db = openDatabaseAsync(name).then(async (d) => {
        await d.execAsync(SCHEMA);
        return d;
      });
    }
    return db;
  };

  return {
    async load() {
      const d = await open();
      const rows = await d.getAllAsync<Row>('SELECT * FROM hand_ins ORDER BY seq');
      const meta = await d.getFirstAsync<{ value: string | null }>(
        "SELECT value FROM queue_meta WHERE key = 'offlineSince'",
      );
      return { items: rows.map(toHandIn), offlineSince: meta?.value ?? null };
    },
    async add(h) {
      const d = await open();
      await d.runAsync(
        'INSERT OR IGNORE INTO hand_ins (id, bracelet_id, station_id, item, at, synced) VALUES (?, ?, ?, ?, ?, ?)',
        h.id,
        h.braceletId,
        h.stationId,
        h.item,
        h.at,
        h.synced ? 1 : 0,
      );
    },
    async markSynced(id) {
      const d = await open();
      await d.runAsync('UPDATE hand_ins SET synced = 1 WHERE id = ?', id);
    },
    async setOfflineSince(at) {
      const d = await open();
      await d.runAsync(
        "INSERT INTO queue_meta (key, value) VALUES ('offlineSince', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
        at,
      );
    },
  };
}
