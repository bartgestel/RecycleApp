import type {
  CheckInRepo,
  FestivalRepo,
  HandInRepo,
  NfcReader,
  TournamentProvider,
  WalletRepo,
} from '../interfaces';
import type { MockBackend } from './MockBackend';
import * as seed from './seed';

/** Small artificial delay so loading states are exercised. Zero in tests. */
const LATENCY_MS = process.env.NODE_ENV === 'test' ? 0 : 80;
const later = <T>(value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), LATENCY_MS));

export function mockFestivalRepo(backend: MockBackend): FestivalRepo {
  return {
    me: () => later(seed.ME),
    stations: () => later(seed.stations),
    station: (id) => later(seed.stations.find((s) => s.id === id) ?? null),
    meetPoints: () => later(seed.meetPoints),
    acts: () => later(seed.acts),
    act: (id) => later(seed.acts.find((a) => a.id === id) ?? null),
    activities: () => later(seed.activities),
    activity: (id) => later(seed.activities.find((a) => a.id === id) ?? null),
    teams: () => later(backend.teams.map((t) => ({ ...t }))),
    friends: () => later(seed.friends),
    quests: () => later(seed.quests),
    rewards: () => later(seed.rewards),
    packList: () => later(seed.packList),
  };
}

export function mockWalletRepo(backend: MockBackend): WalletRepo {
  return {
    wallet: (braceletId) => later(backend.wallet(braceletId)),
    claim: async (braceletId, rewardId) => {
      const reward = seed.rewards.find((r) => r.id === rewardId);
      if (!reward) throw new Error('Unknown reward');
      return later(backend.claim(braceletId, reward));
    },
  };
}

export function mockHandInRepo(backend: MockBackend): HandInRepo {
  return {
    submit: (handIn) => later(backend.submitHandIn(handIn)),
    forBracelet: (braceletId) => later(backend.handInsFor(braceletId)),
  };
}

export function mockCheckInRepo(backend: MockBackend): CheckInRepo {
  return {
    active: () => later(backend.activeCheckIns()),
    checkIn: (userId, meetPointId) => later(backend.checkIn(userId, meetPointId)),
    checkOut: (userId) => later(backend.checkOut(userId)),
  };
}

export function mockTournamentProvider(): TournamentProvider {
  return {
    bracket: (activityId) => later(seed.brackets.find((b) => b.activityId === activityId) ?? null),
  };
}

/** Simulates a bracelet tap after a short pause. Used in Expo Go and on web. */
export function mockNfcReader(braceletId = seed.ME.braceletId, delayMs = 600): NfcReader {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return {
    isSupported: async () => true,
    readBracelet: () =>
      new Promise((resolve) => {
        timer = setTimeout(
          () => resolve(braceletId),
          process.env.NODE_ENV === 'test' ? 0 : delayMs,
        );
      }),
    cancel: async () => {
      if (timer) clearTimeout(timer);
      timer = null;
    },
  };
}
