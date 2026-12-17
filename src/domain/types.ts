// Domain model for the festival recycle app. UI code only sees these types.

export type ItemType = 'trashBag' | 'canBag' | 'ashtray';

export interface Station {
  id: string;
  name: string;
  /** Short name used in titles and history, e.g. "Food court". */
  shortName: string;
  /** Normalised 0..1 position on the stylised map. */
  x: number;
  y: number;
  open: boolean;
  /** Local festival time, "HH:mm". */
  closesAt: string;
  queueMinutes: number;
  walkMinutes: number;
}

export interface MeetPoint {
  id: string;
  name: string;
  x: number;
  y: number;
  walkMinutes: number;
}

/** Expires 2 hours after `at`. This is not live location. */
export interface CheckIn {
  userId: string;
  meetPointId: string;
  at: string;
  expiresAt: string;
}

export type TeamName = 'Blue' | 'Orange' | 'Pink' | 'Lime' | 'Violet';

export interface Team {
  id: string;
  name: TeamName;
  bags: number;
  goal: number;
}

/** A hand-in at a station. `id` is a client generated UUID, so syncing is idempotent. */
export interface HandIn {
  id: string;
  braceletId: string;
  stationId: string;
  item: ItemType;
  at: string;
  synced: boolean;
}

export type TransactionKind = 'ticket' | 'munten';

export interface Transaction {
  id: string;
  kind: TransactionKind;
  /** Positive for earnings, negative for spending. */
  amount: number;
  title: string;
  /** Where or what, e.g. "Food court" or "drink". */
  place: string;
  at: string;
  /** Set when the transaction came from a hand-in. */
  item?: ItemType;
}

export interface WalletState {
  munten: number;
  tickets: number;
  history: Transaction[];
}

export interface RewardCost {
  tickets?: number;
  munten?: number;
}

export interface Reward {
  id: string;
  title: string;
  cost: RewardCost;
  sub: string;
}

export type StageName = 'Main stage' | 'Garden stage' | 'Tent 3';

export interface Act {
  id: string;
  name: string;
  stage: StageName;
  start: string;
  end: string;
  kind: 'music' | 'activity';
  walkMinutes: number;
  crowd: 'quiet' | 'busy' | 'packed';
  /** Friend user ids that saved this act. */
  friendsGoing: string[];
}

export interface Activity {
  id: string;
  title: string;
  venue: string;
  start: string;
  capacity: number;
  registered: number;
  kind: 'chess' | 'gaming' | 'sport';
  blurb: string;
  status: 'open' | 'liveSoon' | 'full';
}

export interface Trip {
  depart: string;
  arrive: string;
  durationMin: number;
  legs: string;
  source: 'ns' | '9292';
  changes: number;
  fastest?: boolean;
}

export interface Departure {
  id: string;
  title: string;
  time: string;
  where: string;
  delayMin: number;
  source: 'ns' | '9292' | 'festival';
}

export interface WeatherDay {
  date: string;
  code: number;
  tempMax: number;
  rainProbability: number;
}

export interface PackItem {
  id: string;
  label: string;
  hint?: string;
  packed: boolean;
}

export interface Friend {
  id: string;
  name: string;
  initial: string;
  color: string;
}

export interface Quest {
  id: string;
  title: string;
  sub?: string;
  progress: number;
  target: number;
  reward?: RewardCost;
}

export interface BracketRound {
  name: string;
  matches: number;
  start: string;
}

export interface Bracket {
  activityId: string;
  firstMatch: { opponent: string; round: string; board: number; start: string } | null;
  rounds: BracketRound[];
}

export interface Visitor {
  userId: string;
  braceletId: string;
  teamId: string;
  name: string;
}
