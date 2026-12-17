import '../../domain/types.dart';

// Sample content from the designs. Times are UTC; the festival runs at UTC+2.
// Fri = 2027-07-16, Sat = 2027-07-17, Sun = 2027-07-18.

DateTime _t(int day, int h, int m) => DateTime.utc(2027, 7, day, h, m);

const me = Visitor(userId: 'me', braceletId: '4F2A', teamId: 'orange', name: 'You');

const stations = [
  Station(
    id: 's1',
    name: 'Main gate station',
    shortName: 'Main gate',
    x: 0.15,
    y: 0.1,
    open: true,
    closesAt: '02:00',
    queueMinutes: 4,
    walkMinutes: 5,
  ),
  Station(
    id: 's2',
    name: 'Food court station',
    shortName: 'Food court',
    x: 0.42,
    y: 0.42,
    open: true,
    closesAt: '23:00',
    queueMinutes: 2,
    walkMinutes: 2,
  ),
  Station(
    id: 's3',
    name: 'Camping East station',
    shortName: 'Camping East',
    x: 0.78,
    y: 0.68,
    open: true,
    closesAt: '23:00',
    queueMinutes: 6,
    walkMinutes: 7,
  ),
  Station(
    id: 's4',
    name: 'Stage South station',
    shortName: 'Stage South',
    x: 0.86,
    y: 0.36,
    open: false,
    closesAt: '17:00',
    queueMinutes: 0,
    walkMinutes: 6,
  ),
  Station(
    id: 's5',
    name: 'Camping West station',
    shortName: 'Camping West',
    x: 0.15,
    y: 0.65,
    open: true,
    closesAt: '01:00',
    queueMinutes: 3,
    walkMinutes: 8,
  ),
];

const meetPoints = [
  MeetPoint(id: 'm1', name: 'Big Tree', x: 0.55, y: 0.78, walkMinutes: 3),
  MeetPoint(id: 'm2', name: 'Main gate', x: 0.3, y: 0.14, walkMinutes: 6),
  MeetPoint(id: 'm3', name: 'Stage front', x: 0.64, y: 0.3, walkMinutes: 4),
];

const friends = [
  Friend(id: 'sam', name: 'Sam', initial: 'S'),
  Friend(id: 'noor', name: 'Noor', initial: 'N'),
  Friend(id: 'luca', name: 'Luca', initial: 'L'),
];

CheckIn _checkIn(String userId, String meetPointId, DateTime at) =>
    CheckIn(userId: userId, meetPointId: meetPointId, at: at, expiresAt: at.add(const Duration(hours: 2)));

final checkIns = [
  _checkIn('sam', 'm1', _t(17, 15, 15)),
  _checkIn('noor', 'm2', _t(17, 15, 8)),
  _checkIn('luca', 'm3', _t(17, 14, 55)),
];

const teams = [
  Team(id: 'blue', name: TeamName.blue, bags: 156, goal: 200),
  Team(id: 'orange', name: TeamName.orange, bags: 124, goal: 200),
  Team(id: 'pink', name: TeamName.pink, bags: 110, goal: 200),
  Team(id: 'lime', name: TeamName.lime, bags: 82, goal: 200),
  Team(id: 'violet', name: TeamName.violet, bags: 66, goal: 200),
];

const walletMunten = 18;
const walletTickets = 4;

final history = [
  Transaction(
    id: 't1',
    kind: TransactionKind.munten,
    amount: 5,
    title: 'Bottle refill',
    place: 'Refill point',
    at: _t(17, 14, 40),
  ),
  Transaction(
    id: 't2',
    kind: TransactionKind.ticket,
    amount: 1,
    title: 'Trash bag handed in',
    place: 'Food court',
    at: _t(17, 12, 20),
    item: ItemType.trashBag,
  ),
  Transaction(
    id: 't3',
    kind: TransactionKind.munten,
    amount: 5,
    title: 'Bag of cans',
    place: 'Food court',
    at: _t(17, 12, 20),
    item: ItemType.canBag,
  ),
  Transaction(
    id: 't4',
    kind: TransactionKind.munten,
    amount: -3,
    title: 'Garden bar',
    place: 'drink',
    at: _t(17, 11, 5),
  ),
  Transaction(
    id: 't5',
    kind: TransactionKind.ticket,
    amount: 1,
    title: 'Trash bag handed in',
    place: 'Main gate',
    at: _t(17, 9, 5),
    item: ItemType.trashBag,
  ),
  Transaction(
    id: 't6',
    kind: TransactionKind.ticket,
    amount: 1,
    title: 'Ashtray handed in',
    place: 'Camping East',
    at: _t(16, 20, 40),
    item: ItemType.ashtray,
  ),
];

/// Earlier hand-ins by this visitor (6 so far, as on the Crew screen).
final myHandIns = [
  HandIn(id: 'h1', braceletId: '4F2A', stationId: 's2', item: ItemType.trashBag, at: _t(17, 12, 20), synced: true),
  HandIn(id: 'h2', braceletId: '4F2A', stationId: 's2', item: ItemType.canBag, at: _t(17, 12, 20), synced: true),
  HandIn(id: 'h3', braceletId: '4F2A', stationId: 's1', item: ItemType.trashBag, at: _t(17, 9, 5), synced: true),
  HandIn(id: 'h4', braceletId: '4F2A', stationId: 's3', item: ItemType.ashtray, at: _t(16, 20, 40), synced: true),
  HandIn(id: 'h5', braceletId: '4F2A', stationId: 's5', item: ItemType.trashBag, at: _t(16, 18, 10), synced: true),
  HandIn(id: 'h6', braceletId: '4F2A', stationId: 's1', item: ItemType.canBag, at: _t(16, 16, 30), synced: true),
];

const rewards = [
  Reward(id: 'r1', title: 'Free drink', cost: RewardCost(munten: 5), sub: 'Any drink at the bars'),
  Reward(id: 'r2', title: '10% off next year', cost: RewardCost(tickets: 6), sub: 'Ticket discount'),
  Reward(id: 'r3', title: 'Festival hoodie', cost: RewardCost(tickets: 10), sub: 'Merch stand'),
  Reward(id: 'r4', title: 'Mystery prize', cost: RewardCost(tickets: 8), sub: 'Unlocks at 8 tickets'),
];

const quests = [
  Quest(id: 'q1', title: 'Hand in 3 bags', progress: 2, target: 3, reward: RewardCost(tickets: 1)),
  Quest(id: 'q2', title: 'Refill your bottle', progress: 1, target: 2, reward: RewardCost(munten: 5)),
  Quest(
    id: 'q3',
    title: 'Cheer at the chess final',
    sub: '20:00 · Tent 3',
    progress: 0,
    target: 1,
    reward: RewardCost(tickets: 1),
  ),
  Quest(id: 'q4', title: 'Check in with a friend', sub: 'Big Tree, 16:05', progress: 1, target: 1),
  Quest(id: 'q5', title: 'Visit 2 stations', sub: 'Food court, Main gate', progress: 2, target: 2),
];

final acts = [
  Act(
    id: 'paper-tigers',
    name: 'Paper Tigers',
    stage: StageName.main,
    start: _t(17, 15, 0),
    end: _t(17, 16, 15),
    kind: ActKind.music,
    walkMinutes: 3,
    crowd: Crowd.busy,
    friendsGoing: const ['sam', 'noor'],
  ),
  Act(
    id: 'gaming-finals',
    name: 'Gaming finals',
    stage: StageName.tent3,
    start: _t(17, 16, 15),
    end: _t(17, 17, 30),
    kind: ActKind.activity,
    walkMinutes: 5,
    crowd: Crowd.busy,
    friendsGoing: const ['luca'],
  ),
  Act(
    id: 'dj-kora',
    name: 'DJ Kora',
    stage: StageName.garden,
    start: _t(17, 17, 30),
    end: _t(17, 19, 0),
    kind: ActKind.music,
    walkMinutes: 4,
    crowd: Crowd.quiet,
    friendsGoing: const [],
  ),
  Act(
    id: 'velvet-static',
    name: 'Velvet Static',
    stage: StageName.main,
    start: _t(17, 19, 15),
    end: _t(17, 20, 45),
    kind: ActKind.music,
    walkMinutes: 3,
    crowd: Crowd.packed,
    friendsGoing: const ['sam'],
  ),
];

final activities = [
  Activity(
    id: 'chess',
    title: 'Chess knockout',
    venue: 'Tent 3',
    start: _t(17, 18, 0),
    capacity: 16,
    registered: 12,
    kind: ActivityKind.chess,
    blurb: '16 players, knockout. Bring a friend or play a stranger.',
    status: ActivityStatus.open,
  ),
  Activity(
    id: 'gaming',
    title: 'Gaming finals',
    venue: 'Tent 3',
    start: _t(17, 16, 15),
    capacity: 200,
    registered: 120,
    kind: ActivityKind.gaming,
    blurb: 'Watch the finals with your crew. Free entry.',
    status: ActivityStatus.liveSoon,
  ),
  Activity(
    id: 'football',
    title: 'Beach football 5v5',
    venue: 'Field B',
    start: _t(18, 11, 0),
    capacity: 40,
    registered: 15,
    kind: ActivityKind.sport,
    blurb: 'Sign up as a team of five. Teams are mixed from all crews.',
    status: ActivityStatus.open,
  ),
];

final brackets = [
  Bracket(
    activityId: 'chess',
    firstMatch: FirstMatch(opponent: 'Noor', round: 'Round 1', board: 4, start: _t(17, 18, 0)),
    rounds: [
      BracketRound(name: 'Quarter finals', matches: 8, start: _t(17, 18, 0)),
      BracketRound(name: 'Semi finals', matches: 2, start: _t(17, 19, 0)),
      BracketRound(name: 'Final', matches: 1, start: _t(17, 20, 0)),
    ],
  ),
];

final trips = [
  Trip(
    depart: _t(17, 9, 12),
    arrive: _t(17, 9, 58),
    durationMin: 46,
    legs: 'NS Sprinter + shuttle',
    source: TransitSource.ns,
    changes: 1,
    fastest: true,
  ),
  Trip(
    depart: _t(17, 9, 27),
    arrive: _t(17, 10, 20),
    durationMin: 53,
    legs: 'NS Intercity + bus 401',
    source: TransitSource.ninetwoninetwo,
    changes: 1,
  ),
];

final departures = [
  Departure(
    id: 'd1',
    title: 'Shuttle to station',
    time: _t(17, 20, 10),
    where: 'Gate B',
    delayMin: 0,
    source: TransitSource.festival,
  ),
  Departure(
    id: 'd2',
    title: 'Bus 401 Helmond',
    time: _t(17, 20, 28),
    where: 'Gate A',
    delayMin: 0,
    source: TransitSource.ninetwoninetwo,
  ),
  Departure(
    id: 'd3',
    title: 'NS Sprinter Eindhoven',
    time: _t(17, 20, 41),
    where: 'platform 3',
    delayMin: 0,
    source: TransitSource.ns,
  ),
  Departure(
    id: 'd4',
    title: 'NS Intercity Utrecht',
    time: _t(17, 21, 4),
    where: 'platform 5',
    delayMin: 3,
    source: TransitSource.ns,
  ),
];

const weather = [
  WeatherDay(date: '2027-07-16', code: 2, tempMax: 23, rainProbability: 10),
  WeatherDay(date: '2027-07-17', code: 0, tempMax: 21, rainProbability: 0),
  WeatherDay(date: '2027-07-18', code: 61, tempMax: 18, rainProbability: 60),
];

const packList = [
  PackItem(id: 'p1', label: 'Ear plugs', packed: true),
  PackItem(id: 'p2', label: 'Reusable cup', hint: 'Refills for free', packed: true),
  PackItem(id: 'p3', label: 'Power bank', packed: true),
  PackItem(id: 'p4', label: 'Rain jacket', hint: 'Sun'),
  PackItem(id: 'p5', label: 'Sunscreen', hint: 'Sat'),
  PackItem(id: 'p6', label: 'Sleeping mat'),
  PackItem(id: 'p7', label: 'Water bottle', hint: 'Refill points'),
];

/// Acts saved to the plan before the demo starts.
const defaultSavedActs = {'paper-tigers', 'velvet-static'};

/// Post-event recap, as on the Summary screen.
const summary = FestivalSummary(
  drawRewardTitle: '10% off next year',
  drawCode: 'GREEN-4F2A-10',
  handIns: 9,
  tickets: 7,
  munten: 31,
  teamName: TeamName.orange,
  teamRank: 2,
  teamBags: 187,
  teamGoal: 200,
  festivalBags: 2340,
  festivalGoal: 3000,
);
