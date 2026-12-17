import type { TabKey } from '@/ui';

/** Which tab is highlighted for each route inside the (tabs) group. */
const routeTab: Record<string, TabKey> = {
  map: 'map',
  'station/[id]': 'map',
  'check-in': 'map',
  'hand-in': 'map',
  crew: 'crew',
  quests: 'crew',
  wallet: 'wallet',
  summary: 'wallet',
  travel: 'travel',
  packing: 'travel',
  lineup: 'lineup',
  'act/[id]': 'lineup',
  'activity/[id]': 'lineup',
};

export function tabForRoute(routeName: string): TabKey | null {
  return routeTab[routeName] ?? null;
}

export const tabHref = {
  map: '/map',
  crew: '/crew',
  wallet: '/wallet/tickets',
  travel: '/travel',
  lineup: '/lineup',
} as const satisfies Record<TabKey, string>;

/** Routes that live in the tab group but have no tab of their own. */
export const hiddenTabRoutes = [
  'station/[id]',
  'check-in',
  'hand-in',
  'quests',
  'summary',
  'packing',
  'act/[id]',
  'activity/[id]',
] as const;
