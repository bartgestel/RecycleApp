import { useMemo } from 'react';

import { now } from '@/domain/clock';
import type { CheckIn, Friend, MeetPoint } from '@/domain/types';
import { useCheckIns, useFriends, useMe, useMeetPoints, useStations } from '@/data/queries';

export type FriendAt = { friend: Friend; meetPoint: MeetPoint; checkIn: CheckIn };

/** Joins check-ins with friends and meet points for the map, check-in and crew screens. */
export function useCrewLocations() {
  const me = useMe();
  const friends = useFriends();
  const meetPoints = useMeetPoints();
  const checkIns = useCheckIns();

  const mps = meetPoints.data ?? [];
  const all = checkIns.data ?? [];
  const friendsAt: FriendAt[] = [];
  for (const c of all) {
    const friend = friends.data?.find((f) => f.id === c.userId);
    const meetPoint = mps.find((m) => m.id === c.meetPointId);
    if (friend && meetPoint) friendsAt.push({ friend, meetPoint, checkIn: c });
  }
  friendsAt.sort((a, b) => b.checkIn.at.localeCompare(a.checkIn.at));
  const mine = all.find((c) => c.userId === me.data?.userId) ?? null;
  return {
    meetPoints: mps,
    friends: friends.data ?? [],
    friendsAt,
    mine,
    myMeetPoint: mine ? (mps.find((m) => m.id === mine.meetPointId) ?? null) : null,
    now: now(),
    isLoading: meetPoints.isLoading || checkIns.isLoading || friends.isLoading,
    isError: meetPoints.isError || checkIns.isError || friends.isError,
  };
}

export function useNearestStations() {
  const stations = useStations();
  const sorted = useMemo(
    () =>
      [...(stations.data ?? [])]
        .filter((s) => s.open)
        .sort((a, b) => a.walkMinutes - b.walkMinutes),
    [stations.data],
  );
  return { ...stations, all: stations.data ?? [], nearest: sorted };
}
