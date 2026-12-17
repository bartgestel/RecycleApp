import type { HandIn, ItemType } from '@/domain/types';
import { STAFF_STATION_ID } from '../config';

// The 14 waiting hand-ins from the Staff station design. Festival time is UTC+2.
const rows: [string, string, ItemType][] = [
  ['14:53', 'A1D4', 'trashBag'],
  ['14:55', '7C21', 'canBag'],
  ['14:58', 'E90B', 'trashBag'],
  ['15:01', '2B6F', 'trashBag'],
  ['15:03', 'D417', 'ashtray'],
  ['15:06', '58AE', 'trashBag'],
  ['15:08', 'C3F9', 'canBag'],
  ['15:10', '1E7D', 'trashBag'],
  ['15:12', '9A02', 'trashBag'],
  ['15:15', '64BC', 'canBag'],
  ['15:17', 'F0E3', 'trashBag'],
  ['15:19', '33B7', 'ashtray'],
  ['15:22', '91C0', 'canBag'],
  ['15:24', '4F2A', 'trashBag'],
];

export const demoQueue: HandIn[] = rows.map(([utc, braceletId, item], i) => ({
  id: `demo-${i + 1}`,
  braceletId,
  stationId: STAFF_STATION_ID,
  item,
  at: `2027-07-17T${utc}:00.000Z`,
  synced: false,
}));

/** "No signal since 16:52" */
export const demoOfflineSince = '2027-07-17T14:52:00.000Z';
