import { useIsFocused } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { now } from '@/domain/clock';
import type { HandIn, ItemType } from '@/domain/types';
import { newId } from '@/domain/id';
import { repos } from './repos';

export const keys = {
  me: ['me'] as const,
  stations: ['stations'] as const,
  station: (id: string) => ['station', id] as const,
  meetPoints: ['meetPoints'] as const,
  teams: ['teams'] as const,
  friends: ['friends'] as const,
  checkIns: ['checkIns'] as const,
  wallet: (braceletId: string) => ['wallet', braceletId] as const,
  handIns: (braceletId: string) => ['handIns', braceletId] as const,
  rewards: ['rewards'] as const,
  quests: ['quests'] as const,
  acts: ['acts'] as const,
  act: (id: string) => ['act', id] as const,
  activities: ['activities'] as const,
  activity: (id: string) => ['activity', id] as const,
  bracket: (id: string) => ['bracket', id] as const,
  weather: ['weather'] as const,
  trips: (from: string) => ['trips', from] as const,
  departures: ['departures'] as const,
  packList: ['packList'] as const,
};

const MIN = 60_000;

export const useMe = () => useQuery({ queryKey: keys.me, queryFn: () => repos().festival.me() });
export const useStations = () =>
  useQuery({ queryKey: keys.stations, queryFn: () => repos().festival.stations() });
export const useStation = (id: string) =>
  useQuery({ queryKey: keys.station(id), queryFn: () => repos().festival.station(id) });
export const useMeetPoints = () =>
  useQuery({ queryKey: keys.meetPoints, queryFn: () => repos().festival.meetPoints() });
export const useTeams = () =>
  useQuery({ queryKey: keys.teams, queryFn: () => repos().festival.teams() });
export const useFriends = () =>
  useQuery({ queryKey: keys.friends, queryFn: () => repos().festival.friends() });
export const useCheckIns = () =>
  useQuery({ queryKey: keys.checkIns, queryFn: () => repos().checkIns.active() });
export const useRewards = () =>
  useQuery({ queryKey: keys.rewards, queryFn: () => repos().festival.rewards() });
export const useQuests = () =>
  useQuery({ queryKey: keys.quests, queryFn: () => repos().festival.quests() });
export const useActs = () =>
  useQuery({ queryKey: keys.acts, queryFn: () => repos().festival.acts() });
export const useAct = (id: string) =>
  useQuery({ queryKey: keys.act(id), queryFn: () => repos().festival.act(id) });
export const useActivities = () =>
  useQuery({ queryKey: keys.activities, queryFn: () => repos().festival.activities() });
export const useActivity = (id: string) =>
  useQuery({ queryKey: keys.activity(id), queryFn: () => repos().festival.activity(id) });
export const useBracket = (id: string) =>
  useQuery({ queryKey: keys.bracket(id), queryFn: () => repos().tournaments.bracket(id) });
export const usePackList = () =>
  useQuery({ queryKey: keys.packList, queryFn: () => repos().festival.packList() });

export function useWallet() {
  const me = useMe();
  const braceletId = me.data?.braceletId ?? '';
  return useQuery({
    queryKey: keys.wallet(braceletId),
    queryFn: () => repos().wallet.wallet(braceletId),
    enabled: !!braceletId,
  });
}

export function useMyHandIns() {
  const me = useMe();
  const braceletId = me.data?.braceletId ?? '';
  return useQuery({
    queryKey: keys.handIns(braceletId),
    queryFn: () => repos().handIns.forBracelet(braceletId),
    enabled: !!braceletId,
  });
}

/** Weather is cached for 30 minutes. */
export const useWeather = () =>
  useQuery({
    queryKey: keys.weather,
    queryFn: () => repos().weather.forecast(),
    staleTime: 30 * MIN,
    gcTime: 60 * MIN,
  });

export const useTrips = (from: string) =>
  useQuery({
    queryKey: keys.trips(from),
    queryFn: () => repos().transit.tripsToFestival(from),
    staleTime: 5 * MIN,
  });

/** Departures refresh every 30 seconds while the screen is focused. */
export function useDepartures() {
  const focused = useIsFocused();
  return useQuery({
    queryKey: keys.departures,
    queryFn: () => repos().transit.departuresHome(),
    staleTime: 30_000,
    refetchInterval: focused ? 30_000 : false,
  });
}

export function useCheckInMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, meetPointId }: { userId: string; meetPointId: string }) =>
      repos().checkIns.checkIn(userId, meetPointId),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.checkIns }),
  });
}

export function useCheckOutMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => repos().checkIns.checkOut(userId),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.checkIns }),
  });
}

export function useClaimMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ braceletId, rewardId }: { braceletId: string; rewardId: string }) =>
      repos().wallet.claim(braceletId, rewardId),
    onSuccess: (_w, { braceletId }) => qc.invalidateQueries({ queryKey: keys.wallet(braceletId) }),
  });
}

/** Invalidates everything a hand-in changes: wallet, history and team totals. */
export function invalidateAfterHandIn(
  qc: ReturnType<typeof useQueryClient>,
  braceletId: string,
): Promise<void> {
  return Promise.all([
    qc.invalidateQueries({ queryKey: keys.wallet(braceletId) }),
    qc.invalidateQueries({ queryKey: keys.handIns(braceletId) }),
    qc.invalidateQueries({ queryKey: keys.teams }),
  ]).then(() => undefined);
}

/** Visitor flow: tap the bracelet at a station and hand in an item. */
export function useBraceletHandIn() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ stationId, item }: { stationId: string; item: ItemType }) => {
      const braceletId = await repos().nfc.readBracelet();
      const handIn: HandIn = {
        id: newId(),
        braceletId,
        stationId,
        item,
        at: now().toISOString(),
        synced: false,
      };
      await repos().handIns.submit(handIn);
      return handIn;
    },
    onSuccess: (h) => invalidateAfterHandIn(qc, h.braceletId),
  });
}
