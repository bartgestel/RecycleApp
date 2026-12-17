import type { HandIn, ItemType } from '@/domain/types';
import { bagCount, countByItem } from './counts';
import type { StationStatus } from './data/StaffRepo';

export interface StationView {
  counts: Record<ItemType, number>;
  /** 0..1 */
  stackLevel: number;
  /** Newest first. */
  recent: HandIn[];
}

/** Combines what the backend knows with the hand-ins on this phone. */
export function stationView(
  status: StationStatus,
  items: readonly HandIn[],
  recentCount = 3,
): StationView {
  const here = items.filter((h) => h.stationId === status.stationId);
  const local = countByItem(here);
  const counts: Record<ItemType, number> = {
    trashBag: status.baseCounts.trashBag + local.trashBag,
    canBag: status.baseCounts.canBag + local.canBag,
    ashtray: status.baseCounts.ashtray + local.ashtray,
  };
  const bags = status.stackBaseBags + bagCount(here);
  const stackLevel = status.stackCapacity > 0 ? Math.min(1, bags / status.stackCapacity) : 0;
  return { counts, stackLevel, recent: here.slice(-recentCount).reverse() };
}
