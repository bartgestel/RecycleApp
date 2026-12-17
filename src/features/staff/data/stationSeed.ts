import type { ItemType } from '@/domain/types';
import { demoQueue } from '../queue/demoSeed';
import { countByItem } from '../counts';

/** Counts on the Staff station design (214, 96, 31) include the 14 demo hand-ins in the queue. */
const designCounts: Record<ItemType, number> = { trashBag: 214, canBag: 96, ashtray: 31 };
const demo = countByItem(demoQueue);

/** Hand-ins the backend already had for the station before this phone's queue. */
export const stationBaseCounts: Record<ItemType, number> = {
  trashBag: designCounts.trashBag - demo.trashBag,
  canBag: designCounts.canBag - demo.canBag,
  ashtray: designCounts.ashtray - demo.ashtray,
};

/** Full bags the stack holds before it must be picked up. 32 of 40 is the design's 80%. */
export const STACK_CAPACITY = 40;
export const stackBaseBags = 32 - demo.trashBag - demo.canBag;
