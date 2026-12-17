import type { ItemType } from '@/domain/types';

export interface StationTotal {
  stationId: string;
  name: string;
  count: number;
}

export interface FestivalOverview {
  /** Hand-ins sorted today, per item type. */
  totals: Record<ItemType, number>;
  updatedAt: string;
  /** Busiest stations, most hand-ins first. */
  busiest: StationTotal[];
}

/** Organizer side of the festival backend. Mocked until the backend exists. */
export interface OrganizerRepo {
  overview(): Promise<FestivalOverview>;
}

// Sample content from the Organizer design. "updated 12:02" festival time (UTC+2).
const seedOverview: FestivalOverview = {
  totals: { trashBag: 1640, canBag: 540, ashtray: 160 },
  updatedAt: '2027-07-17T10:02:00.000Z',
  busiest: [
    { stationId: 's2', name: 'Food court', count: 612 },
    { stationId: 's1', name: 'Main gate', count: 488 },
    { stationId: 's3', name: 'Camping East', count: 401 },
  ],
};

export function mockOrganizerRepo(): OrganizerRepo {
  return {
    overview: async () => ({
      ...seedOverview,
      totals: { ...seedOverview.totals },
      busiest: seedOverview.busiest.map((s) => ({ ...s })),
    }),
  };
}

let instance: OrganizerRepo | null = null;

export function organizerRepo(): OrganizerRepo {
  if (!instance) instance = mockOrganizerRepo();
  return instance;
}
