import '../../domain/rules.dart';
import '../../domain/time.dart';
import '../../domain/types.dart';

class StationTotal {
  const StationTotal({required this.stationId, required this.name, required this.count});
  final String stationId;
  final String name;
  final int count;
}

class FestivalOverview {
  const FestivalOverview({required this.totals, required this.updatedAt, required this.busiest});

  /// Hand-ins sorted today, per item type.
  final Map<ItemType, int> totals;
  final DateTime updatedAt;

  /// Busiest stations, most hand-ins first.
  final List<StationTotal> busiest;
}

/// Organizer side of the festival backend. Mocked until the backend exists.
abstract interface class OrganizerRepo {
  Future<FestivalOverview> overview();
}

/// Sample content from the Organizer design. "updated 12:02" is festival time (UTC+2).
final seedOverview = FestivalOverview(
  totals: const {ItemType.trashBag: 1640, ItemType.canBag: 540, ItemType.ashtray: 160},
  updatedAt: DateTime.utc(2027, 7, 17, 10, 2),
  busiest: const [
    StationTotal(stationId: 's2', name: 'Food court', count: 612),
    StationTotal(stationId: 's1', name: 'Main gate', count: 488),
    StationTotal(stationId: 's3', name: 'Camping East', count: 401),
  ],
);

class MockOrganizerRepo implements OrganizerRepo {
  @override
  Future<FestivalOverview> overview() async => seedOverview;
}

int totalBags(FestivalOverview o) => o.totals.values.fold(0, (a, b) => a + b);

/// 0..1 towards the festival goal.
double festivalProgress(FestivalOverview o, {int goal = Rules.festivalGoal}) =>
    goal > 0 ? (totalBags(o) / goal).clamp(0, 1).toDouble() : 0;

String _cell(Object v) {
  final s = '$v';
  return RegExp(r'[",\n]').hasMatch(s) ? '"${s.replaceAll('"', '""')}"' : s;
}

String _line(List<Object> cells) => cells.map(_cell).join(',');

String _pct(double n) => '${(n * 100).round()}%';

/// Plain CSV report: totals, teams and busiest stations.
String buildReportCsv(FestivalOverview o, List<Team> teams) => [
      _line(['Festival recycle report', formatDayTime(o.updatedAt)]),
      '',
      _line(['Type', 'Count']),
      _line(['Trash bags', o.totals[ItemType.trashBag] ?? 0]),
      _line(['Can bags', o.totals[ItemType.canBag] ?? 0]),
      _line(['Ashtrays', o.totals[ItemType.ashtray] ?? 0]),
      _line(['Total', totalBags(o)]),
      _line(['Goal', Rules.festivalGoal]),
      _line(['Progress', _pct(festivalProgress(o))]),
      '',
      _line(['Team', 'Bags', 'Goal', 'Progress']),
      for (final t in teams) _line(['Team ${t.name.label}', t.bags, t.goal, _pct(teamProgress(t))]),
      '',
      _line(['Station', 'Hand-ins']),
      for (final s in o.busiest) _line([s.name, s.count]),
    ].join('\n');
