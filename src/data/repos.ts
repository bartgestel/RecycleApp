import type {
  CheckInRepo,
  FestivalRepo,
  HandInRepo,
  NfcReader,
  TournamentProvider,
  TransitProvider,
  WalletRepo,
  WeatherProvider,
} from './interfaces';
import { MockBackend } from './mock/MockBackend';
import {
  mockCheckInRepo,
  mockFestivalRepo,
  mockHandInRepo,
  mockTournamentProvider,
  mockWalletRepo,
} from './mock/repos';
import { createNfcReader } from './providers/nfc';
import { backendTransit } from './providers/transit';
import { openMeteoWeather } from './providers/weather';

export interface Repos {
  festival: FestivalRepo;
  wallet: WalletRepo;
  handIns: HandInRepo;
  checkIns: CheckInRepo;
  weather: WeatherProvider;
  transit: TransitProvider;
  tournaments: TournamentProvider;
  nfc: NfcReader;
}

/** Builds the mock-backed repositories. Swap implementations here when the backend exists. */
export function createRepos(backend = new MockBackend()): Repos {
  return {
    festival: mockFestivalRepo(backend),
    wallet: mockWalletRepo(backend),
    handIns: mockHandInRepo(backend),
    checkIns: mockCheckInRepo(backend),
    weather: openMeteoWeather(),
    transit: backendTransit(),
    tournaments: mockTournamentProvider(),
    nfc: createNfcReader(),
  };
}

let instance: Repos | null = null;

export function repos(): Repos {
  if (!instance) instance = createRepos();
  return instance;
}

/** Test helper: replace the shared repositories. */
export function setRepos(next: Repos | null): void {
  instance = next;
}
