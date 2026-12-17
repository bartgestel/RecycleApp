import { repos } from '@/data/repos';
import type { ItemType, TeamName } from '@/domain/types';
import { stackBaseBags, STACK_CAPACITY, stationBaseCounts } from './stationSeed';

export interface BraceletInfo {
  braceletId: string;
  team: TeamName | null;
  /** Hand-ins the backend has for this bracelet. */
  handIns: number;
}

export interface StationStatus {
  stationId: string;
  /** Counts the backend had before this phone's queue. */
  baseCounts: Record<ItemType, number>;
  /** Full bags on the stack before this phone's queue. */
  stackBaseBags: number;
  stackCapacity: number;
  pickupRequested: boolean;
}

/** Staff side of the festival backend. Mocked until the backend exists. */
export interface StaffRepo {
  bracelet(braceletId: string): Promise<BraceletInfo>;
  station(stationId: string): Promise<StationStatus>;
  requestPickup(stationId: string): Promise<void>;
}

const TEAM_ORDER: TeamName[] = ['Blue', 'Orange', 'Pink', 'Lime', 'Violet'];

/** Stable team for bracelets the mock does not know: teams are equal in size. */
function teamFor(braceletId: string): TeamName {
  let h = 0;
  for (const ch of braceletId) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TEAM_ORDER[h % TEAM_ORDER.length];
}

export function mockStaffRepo(): StaffRepo {
  const pickups = new Set<string>();
  return {
    async bracelet(braceletId) {
      const r = repos();
      const [me, teams, handIns] = await Promise.all([
        r.festival.me(),
        r.festival.teams(),
        r.handIns.forBracelet(braceletId),
      ]);
      const team =
        me.braceletId === braceletId
          ? (teams.find((t) => t.id === me.teamId)?.name ?? null)
          : teamFor(braceletId);
      return { braceletId, team, handIns: handIns.length };
    },
    async station(stationId) {
      return {
        stationId,
        baseCounts: { ...stationBaseCounts },
        stackBaseBags,
        stackCapacity: STACK_CAPACITY,
        pickupRequested: pickups.has(stationId),
      };
    },
    async requestPickup(stationId) {
      pickups.add(stationId);
    },
  };
}

let instance: StaffRepo | null = null;

export function staffRepo(): StaffRepo {
  if (!instance) instance = mockStaffRepo();
  return instance;
}
