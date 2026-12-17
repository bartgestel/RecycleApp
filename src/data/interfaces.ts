import type {
  Act,
  Activity,
  Bracket,
  CheckIn,
  Departure,
  Friend,
  HandIn,
  MeetPoint,
  PackItem,
  Quest,
  Reward,
  Station,
  Team,
  Trip,
  Visitor,
  WalletState,
  WeatherDay,
} from '@/domain/types';

// Repository interfaces. The UI only talks to these. Mock implementations live in ./mock,
// real implementations will call the festival backend at EXPO_PUBLIC_API_URL.

export interface FestivalRepo {
  me(): Promise<Visitor>;
  stations(): Promise<Station[]>;
  station(id: string): Promise<Station | null>;
  meetPoints(): Promise<MeetPoint[]>;
  acts(): Promise<Act[]>;
  act(id: string): Promise<Act | null>;
  activities(): Promise<Activity[]>;
  activity(id: string): Promise<Activity | null>;
  teams(): Promise<Team[]>;
  friends(): Promise<Friend[]>;
  quests(): Promise<Quest[]>;
  rewards(): Promise<Reward[]>;
  packList(): Promise<PackItem[]>;
}

export interface WalletRepo {
  wallet(braceletId: string): Promise<WalletState>;
  /** Spend a reward. Rejects when the wallet cannot afford it. */
  claim(braceletId: string, rewardId: string): Promise<WalletState>;
}

export interface HandInRepo {
  /** Idempotent by HandIn.id. Returns true when the hand-in was new. */
  submit(handIn: HandIn): Promise<boolean>;
  /** Hand-ins received for a bracelet, newest first. */
  forBracelet(braceletId: string): Promise<HandIn[]>;
}

export interface CheckInRepo {
  /** Active (not expired) check-ins of the user and their friends. */
  active(): Promise<CheckIn[]>;
  checkIn(userId: string, meetPointId: string): Promise<CheckIn>;
  checkOut(userId: string): Promise<void>;
}

export interface WeatherProvider {
  /** Daily forecast for the festival days. */
  forecast(): Promise<WeatherDay[]>;
}

export interface TransitProvider {
  tripsToFestival(from: string): Promise<Trip[]>;
  departuresHome(): Promise<Departure[]>;
}

export interface TournamentProvider {
  bracket(activityId: string): Promise<Bracket | null>;
}

export interface NfcReader {
  isSupported(): Promise<boolean>;
  /** Waits for a bracelet tap and returns its id, e.g. "4F2A". */
  readBracelet(): Promise<string>;
  cancel(): Promise<void>;
}
