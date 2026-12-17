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
  Transaction,
  Trip,
  Visitor,
  WeatherDay,
} from '@/domain/types';
import { avatars, festivalMap } from '@/theme';

// Sample content from the designs. Times are UTC; the festival runs at UTC+2.
// Fri = 2027-07-16, Sat = 2027-07-17, Sun = 2027-07-18.

export const ME: Visitor = { userId: 'me', braceletId: '4F2A', teamId: 'orange', name: 'You' };

const stationMeta: Record<string, Omit<Station, 'id' | 'name' | 'x' | 'y' | 'open'>> = {
  s1: { shortName: 'Main gate', closesAt: '02:00', queueMinutes: 4, walkMinutes: 5 },
  s2: { shortName: 'Food court', closesAt: '23:00', queueMinutes: 2, walkMinutes: 2 },
  s3: { shortName: 'Camping East', closesAt: '23:00', queueMinutes: 6, walkMinutes: 7 },
  s4: { shortName: 'Stage South', closesAt: '17:00', queueMinutes: 0, walkMinutes: 6 },
  s5: { shortName: 'Camping West', closesAt: '01:00', queueMinutes: 3, walkMinutes: 8 },
};

export const stations: Station[] = festivalMap.stations.map((s) => ({
  id: s.id,
  name: s.name,
  x: s.x,
  y: s.y,
  open: s.open,
  ...stationMeta[s.id],
}));

const meetWalk: Record<string, number> = { m1: 3, m2: 6, m3: 4 };

export const meetPoints: MeetPoint[] = festivalMap.meetPoints.map((m) => ({
  id: m.id,
  name: m.name,
  x: m.x,
  y: m.y,
  walkMinutes: meetWalk[m.id] ?? 5,
}));

export const friends: Friend[] = [
  { id: 'sam', name: 'Sam', initial: 'S', color: avatars.S },
  { id: 'noor', name: 'Noor', initial: 'N', color: avatars.N },
  { id: 'luca', name: 'Luca', initial: 'L', color: avatars.L },
];

const checkIn = (userId: string, meetPointId: string, at: string): CheckIn => ({
  userId,
  meetPointId,
  at,
  expiresAt: new Date(new Date(at).getTime() + 2 * 3600_000).toISOString(),
});

export const checkIns: CheckIn[] = [
  checkIn('sam', 'm1', '2027-07-17T15:15:00.000Z'),
  checkIn('noor', 'm2', '2027-07-17T15:08:00.000Z'),
  checkIn('luca', 'm3', '2027-07-17T14:55:00.000Z'),
];

export const teams: Team[] = [
  { id: 'blue', name: 'Blue', bags: 156, goal: 200 },
  { id: 'orange', name: 'Orange', bags: 124, goal: 200 },
  { id: 'pink', name: 'Pink', bags: 110, goal: 200 },
  { id: 'lime', name: 'Lime', bags: 82, goal: 200 },
  { id: 'violet', name: 'Violet', bags: 66, goal: 200 },
];

export const wallet = { munten: 18, tickets: 4 };

export const history: Transaction[] = [
  {
    id: 't1',
    kind: 'munten',
    amount: 5,
    title: 'Bottle refill',
    place: 'Refill point',
    at: '2027-07-17T14:40:00.000Z',
  },
  {
    id: 't2',
    kind: 'ticket',
    amount: 1,
    title: 'Trash bag handed in',
    place: 'Food court',
    at: '2027-07-17T12:20:00.000Z',
    item: 'trashBag',
  },
  {
    id: 't3',
    kind: 'munten',
    amount: 5,
    title: 'Bag of cans',
    place: 'Food court',
    at: '2027-07-17T12:20:00.000Z',
    item: 'canBag',
  },
  {
    id: 't4',
    kind: 'munten',
    amount: -3,
    title: 'Garden bar',
    place: 'drink',
    at: '2027-07-17T11:05:00.000Z',
  },
  {
    id: 't5',
    kind: 'ticket',
    amount: 1,
    title: 'Trash bag handed in',
    place: 'Main gate',
    at: '2027-07-17T09:05:00.000Z',
    item: 'trashBag',
  },
  {
    id: 't6',
    kind: 'ticket',
    amount: 1,
    title: 'Ashtray handed in',
    place: 'Camping East',
    at: '2027-07-16T20:40:00.000Z',
    item: 'ashtray',
  },
];

/** Earlier hand-ins by this visitor (6 so far, as on the Crew screen). */
export const myHandIns: HandIn[] = [
  {
    id: 'h1',
    braceletId: '4F2A',
    stationId: 's2',
    item: 'trashBag',
    at: '2027-07-17T12:20:00.000Z',
    synced: true,
  },
  {
    id: 'h2',
    braceletId: '4F2A',
    stationId: 's2',
    item: 'canBag',
    at: '2027-07-17T12:20:00.000Z',
    synced: true,
  },
  {
    id: 'h3',
    braceletId: '4F2A',
    stationId: 's1',
    item: 'trashBag',
    at: '2027-07-17T09:05:00.000Z',
    synced: true,
  },
  {
    id: 'h4',
    braceletId: '4F2A',
    stationId: 's3',
    item: 'ashtray',
    at: '2027-07-16T20:40:00.000Z',
    synced: true,
  },
  {
    id: 'h5',
    braceletId: '4F2A',
    stationId: 's5',
    item: 'trashBag',
    at: '2027-07-16T18:10:00.000Z',
    synced: true,
  },
  {
    id: 'h6',
    braceletId: '4F2A',
    stationId: 's1',
    item: 'canBag',
    at: '2027-07-16T16:30:00.000Z',
    synced: true,
  },
];

export const rewards: Reward[] = [
  { id: 'r1', title: 'Free drink', cost: { munten: 5 }, sub: 'Any drink at the bars' },
  { id: 'r2', title: '10% off next year', cost: { tickets: 6 }, sub: 'Ticket discount' },
  { id: 'r3', title: 'Festival hoodie', cost: { tickets: 10 }, sub: 'Merch stand' },
  { id: 'r4', title: 'Mystery prize', cost: { tickets: 8 }, sub: 'Unlocks at 8 tickets' },
];

export const quests: Quest[] = [
  { id: 'q1', title: 'Hand in 3 bags', progress: 2, target: 3, reward: { tickets: 1 } },
  { id: 'q2', title: 'Refill your bottle', progress: 1, target: 2, reward: { munten: 5 } },
  {
    id: 'q3',
    title: 'Cheer at the chess final',
    sub: '20:00 · Tent 3',
    progress: 0,
    target: 1,
    reward: { tickets: 1 },
  },
  { id: 'q4', title: 'Check in with a friend', sub: 'Big Tree, 16:05', progress: 1, target: 1 },
  { id: 'q5', title: 'Visit 2 stations', sub: 'Food court, Main gate', progress: 2, target: 2 },
];

export const acts: Act[] = [
  {
    id: 'paper-tigers',
    name: 'Paper Tigers',
    stage: 'Main stage',
    start: '2027-07-17T15:00:00.000Z',
    end: '2027-07-17T16:15:00.000Z',
    kind: 'music',
    walkMinutes: 3,
    crowd: 'busy',
    friendsGoing: ['sam', 'noor'],
  },
  {
    id: 'gaming-finals',
    name: 'Gaming finals',
    stage: 'Tent 3',
    start: '2027-07-17T16:15:00.000Z',
    end: '2027-07-17T17:30:00.000Z',
    kind: 'activity',
    walkMinutes: 5,
    crowd: 'busy',
    friendsGoing: ['luca'],
  },
  {
    id: 'dj-kora',
    name: 'DJ Kora',
    stage: 'Garden stage',
    start: '2027-07-17T17:30:00.000Z',
    end: '2027-07-17T19:00:00.000Z',
    kind: 'music',
    walkMinutes: 4,
    crowd: 'quiet',
    friendsGoing: [],
  },
  {
    id: 'velvet-static',
    name: 'Velvet Static',
    stage: 'Main stage',
    start: '2027-07-17T19:15:00.000Z',
    end: '2027-07-17T20:45:00.000Z',
    kind: 'music',
    walkMinutes: 3,
    crowd: 'packed',
    friendsGoing: ['sam'],
  },
];

export const activities: Activity[] = [
  {
    id: 'chess',
    title: 'Chess knockout',
    venue: 'Tent 3',
    start: '2027-07-17T18:00:00.000Z',
    capacity: 16,
    registered: 12,
    kind: 'chess',
    blurb: '16 players, knockout. Bring a friend or play a stranger.',
    status: 'open',
  },
  {
    id: 'gaming',
    title: 'Gaming finals',
    venue: 'Tent 3',
    start: '2027-07-17T16:15:00.000Z',
    capacity: 200,
    registered: 120,
    kind: 'gaming',
    blurb: 'Watch the finals with your crew. Free entry.',
    status: 'liveSoon',
  },
  {
    id: 'football',
    title: 'Beach football 5v5',
    venue: 'Field B',
    start: '2027-07-18T11:00:00.000Z',
    capacity: 40,
    registered: 15,
    kind: 'sport',
    blurb: 'Sign up as a team of five. Teams are mixed from all crews.',
    status: 'open',
  },
];

export const brackets: Bracket[] = [
  {
    activityId: 'chess',
    firstMatch: { opponent: 'Noor', round: 'Round 1', board: 4, start: '2027-07-17T18:00:00.000Z' },
    rounds: [
      { name: 'Quarter finals', matches: 8, start: '2027-07-17T18:00:00.000Z' },
      { name: 'Semi finals', matches: 2, start: '2027-07-17T19:00:00.000Z' },
      { name: 'Final', matches: 1, start: '2027-07-17T20:00:00.000Z' },
    ],
  },
];

export const trips: Trip[] = [
  {
    depart: '2027-07-17T09:12:00.000Z',
    arrive: '2027-07-17T09:58:00.000Z',
    durationMin: 46,
    legs: 'NS Sprinter + shuttle',
    source: 'ns',
    changes: 1,
    fastest: true,
  },
  {
    depart: '2027-07-17T09:27:00.000Z',
    arrive: '2027-07-17T10:20:00.000Z',
    durationMin: 53,
    legs: 'NS Intercity + bus 401',
    source: '9292',
    changes: 1,
  },
];

export const departures: Departure[] = [
  {
    id: 'd1',
    title: 'Shuttle to station',
    time: '2027-07-17T20:10:00.000Z',
    where: 'Gate B',
    delayMin: 0,
    source: 'festival',
  },
  {
    id: 'd2',
    title: 'Bus 401 Helmond',
    time: '2027-07-17T20:28:00.000Z',
    where: 'Gate A',
    delayMin: 0,
    source: '9292',
  },
  {
    id: 'd3',
    title: 'NS Sprinter Eindhoven',
    time: '2027-07-17T20:41:00.000Z',
    where: 'platform 3',
    delayMin: 0,
    source: 'ns',
  },
  {
    id: 'd4',
    title: 'NS Intercity Utrecht',
    time: '2027-07-17T21:04:00.000Z',
    where: 'platform 5',
    delayMin: 3,
    source: 'ns',
  },
];

export const weather: WeatherDay[] = [
  { date: '2027-07-16', code: 2, tempMax: 23, rainProbability: 10 },
  { date: '2027-07-17', code: 0, tempMax: 21, rainProbability: 0 },
  { date: '2027-07-18', code: 61, tempMax: 18, rainProbability: 60 },
];

export const packList: PackItem[] = [
  { id: 'p1', label: 'Ear plugs', packed: true },
  { id: 'p2', label: 'Reusable cup', hint: 'Refills for free', packed: true },
  { id: 'p3', label: 'Power bank', packed: true },
  { id: 'p4', label: 'Rain jacket', hint: 'Sun', packed: false },
  { id: 'p5', label: 'Sunscreen', hint: 'Sat', packed: false },
  { id: 'p6', label: 'Sleeping mat', packed: false },
  { id: 'p7', label: 'Water bottle', hint: 'Refill points', packed: false },
];

/** Acts the visitor saved to their plan before the demo starts (lineup step). */
export const defaultSavedActs: string[] = ['paper-tigers', 'velvet-static'];
