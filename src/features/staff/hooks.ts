import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';

import { now } from '@/domain/clock';
import { newId } from '@/domain/id';
import type { HandIn, ItemType } from '@/domain/types';
import { STAFF_STATION_ID } from './config';
import { staffRepo } from './data/StaffRepo';
import { appConnectivity } from './queue/appConnectivity';
import { staffQueue } from './queue/instance';
import type { QueueSnapshot } from './queue/types';

export const staffKeys = {
  bracelet: (id: string) => ['staff', 'bracelet', id] as const,
  station: (id: string) => ['staff', 'station', id] as const,
};

export function useQueue(): QueueSnapshot {
  const q = staffQueue();
  return useSyncExternalStore(
    (cb) => q.subscribe(cb),
    () => q.snapshot(),
    () => q.snapshot(),
  );
}

export function useOnline(): boolean {
  const c = appConnectivity();
  return useSyncExternalStore(
    (cb) => c.subscribe(() => cb()),
    () => c.isOnline(),
    () => c.isOnline(),
  );
}

export const useBraceletInfo = (braceletId: string | null) =>
  useQuery({
    queryKey: staffKeys.bracelet(braceletId ?? ''),
    queryFn: () => staffRepo().bracelet(braceletId ?? ''),
    enabled: !!braceletId,
  });

export const useStationStatus = (stationId = STAFF_STATION_ID) =>
  useQuery({
    queryKey: staffKeys.station(stationId),
    queryFn: () => staffRepo().station(stationId),
  });

export function useRequestPickup(stationId = STAFF_STATION_ID) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => staffRepo().requestPickup(stationId),
    onSuccess: () => qc.invalidateQueries({ queryKey: staffKeys.station(stationId) }),
  });
}

/** Saves the hand-in on this phone. Works without signal; the sync sends it later. */
export function useConfirmHandIn(stationId = STAFF_STATION_ID) {
  return useMutation({
    mutationFn: async ({ braceletId, item }: { braceletId: string; item: ItemType }) => {
      const handIn: HandIn = {
        id: newId(),
        braceletId,
        stationId,
        item,
        at: now().toISOString(),
        synced: false,
      };
      await staffQueue().enqueue(handIn);
      return handIn;
    },
  });
}

export function useSyncNow() {
  return useMutation({ mutationFn: () => staffQueue().sync() });
}
