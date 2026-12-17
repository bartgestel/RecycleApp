import { minutesBetween } from '@/domain/time';
import type { Act, Activity, StageName } from '@/domain/types';
import { colors } from '@/theme';

/** Acts that start within this window are shown under "Up next". */
export const UP_NEXT_WINDOW_MIN = 180;

/** Below this many places left, an open activity shows "N spots" instead of "Open". */
export const FEW_SPOTS = 5;

export interface LineupGroups {
  now: Act | null;
  upNext: Act[];
  later: Act[];
}

const byStart = (a: Act, b: Act) => new Date(a.start).getTime() - new Date(b.start).getTime();

export function isLive(act: Pick<Act, 'start' | 'end'>, at: Date): boolean {
  return minutesBetween(act.start, at) >= 0 && minutesBetween(at, act.end) > 0;
}

/** Splits the lineup into the act playing now, acts up next and later acts. Past acts drop out. */
export function groupLineup(acts: Act[], at: Date): LineupGroups {
  const sorted = [...acts].sort(byStart);
  const now = sorted.find((a) => a.kind === 'music' && isLive(a, at)) ?? null;
  const upcoming = sorted.filter((a) => a !== now && minutesBetween(at, a.start) > 0);
  return {
    now,
    upNext: upcoming.filter((a) => minutesBetween(at, a.start) <= UP_NEXT_WINDOW_MIN),
    later: upcoming.filter((a) => minutesBetween(at, a.start) > UP_NEXT_WINDOW_MIN),
  };
}

/** Share of the set that has been played, 0..1. */
export function setProgress(act: Pick<Act, 'start' | 'end'>, at: Date): number {
  const total = minutesBetween(act.start, act.end);
  if (total <= 0) return 0;
  return Math.max(0, Math.min(1, minutesBetween(act.start, at) / total));
}

/** "Ends in 55 min", "Starts in 20 min" or "Ended". */
export function setStatusLabel(act: Pick<Act, 'start' | 'end'>, at: Date): string {
  const toStart = minutesBetween(at, act.start);
  if (toStart > 0) return `Starts in ${durationLabel(toStart)}`;
  const toEnd = minutesBetween(at, act.end);
  if (toEnd > 0) return `Ends in ${durationLabel(toEnd)}`;
  return 'Ended';
}

function durationLabel(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

/** Left accent of a lineup row, per stage (matches the Lineup design). */
export const stageAccent: Record<StageName, string> = {
  'Main stage': colors.yellow,
  'Garden stage': colors.pink,
  'Tent 3': colors.mint,
};

export const crowdLabel: Record<Act['crowd'], string> = {
  quiet: 'quiet',
  busy: 'busy',
  packed: 'packed',
};

export function spotsLeft(activity: Pick<Activity, 'capacity' | 'registered'>): number {
  return Math.max(0, activity.capacity - activity.registered);
}

export interface Badge {
  label: string;
  bg: string;
}

/** Status pill on an activity card. */
export function activityBadge(activity: Activity): Badge {
  if (activity.status === 'liveSoon') return { label: 'Live soon', bg: colors.yellow };
  const left = spotsLeft(activity);
  if (activity.status === 'full' || left === 0) return { label: 'Full', bg: colors.white };
  if (left <= FEW_SPOTS)
    return { label: `${left} ${left === 1 ? 'spot' : 'spots'}`, bg: colors.mint };
  return { label: 'Open', bg: colors.mint };
}

/** Status pill on the activity detail header: open, live soon or full. */
export function activityStatusBadge(activity: Activity): Badge {
  if (activity.status === 'liveSoon') return { label: 'Live soon', bg: colors.yellow };
  if (activity.status === 'full' || spotsLeft(activity) === 0) {
    return { label: 'Full', bg: colors.white };
  }
  return { label: 'Open', bg: colors.mint };
}

/** "Sam and Noor are going", "Sam, Noor and Luca are going". */
export function friendsGoingLabel(names: string[]): string {
  if (names.length === 0) return 'No friends going yet';
  if (names.length === 1) return `${names[0]} is going`;
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]} are going`;
}

export function matchesLabel(n: number): string {
  return `${n} ${n === 1 ? 'match' : 'matches'}`;
}
