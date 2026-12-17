import type { HandIn, ItemType } from '@/domain/types';

export function countByItem(items: readonly Pick<HandIn, 'item'>[]): Record<ItemType, number> {
  const counts: Record<ItemType, number> = { trashBag: 0, canBag: 0, ashtray: 0 };
  for (const h of items) counts[h.item] += 1;
  return counts;
}

/** Bags take room on the stack. Ashtrays are emptied into a bin. */
export function bagCount(items: readonly Pick<HandIn, 'item'>[]): number {
  const c = countByItem(items);
  return c.trashBag + c.canBag;
}
