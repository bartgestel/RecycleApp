import '../../../data/mock/mock_backend.dart';
import '../../../domain/types.dart';
import '../queue/demo_seed.dart';

class BraceletInfo {
  const BraceletInfo({required this.braceletId, required this.team, required this.handIns});
  final String braceletId;
  final TeamName? team;

  /// Hand-ins the backend has for this bracelet.
  final int handIns;
}

class StationStatus {
  const StationStatus({
    required this.stationId,
    required this.baseCounts,
    required this.stackBaseBags,
    required this.stackCapacity,
    required this.pickupRequested,
  });

  final String stationId;

  /// Counts the backend had before this phone's queue.
  final Map<ItemType, int> baseCounts;

  /// Full bags on the stack before this phone's queue.
  final int stackBaseBags;
  final int stackCapacity;
  final bool pickupRequested;
}

/// Staff side of the festival backend. Mocked until the backend exists.
abstract interface class StaffRepo {
  Future<BraceletInfo> bracelet(String braceletId);
  Future<StationStatus> station(String stationId);
  Future<void> requestPickup(String stationId);
}

Map<ItemType, int> countByItem(Iterable<HandIn> items) {
  final c = {for (final t in ItemType.values) t: 0};
  for (final h in items) {
    c[h.item] = c[h.item]! + 1;
  }
  return c;
}

/// Bags take room on the stack. Ashtrays are emptied into a bin.
int bagCount(Iterable<HandIn> items) {
  final c = countByItem(items);
  return c[ItemType.trashBag]! + c[ItemType.canBag]!;
}

/// Full bags the stack holds before it must be picked up. 32 of 40 is the design's 80%.
const stackCapacity = 40;

class MockStaffRepo implements StaffRepo {
  MockStaffRepo(this._backend);

  final MockBackend _backend;
  final _pickups = <String>{};

  /// Counts on the Staff station design (214, 96, 31) include the 14 demo hand-ins.
  static final _baseCounts = () {
    final demo = countByItem(demoQueue);
    const design = {ItemType.trashBag: 214, ItemType.canBag: 96, ItemType.ashtray: 31};
    return {for (final t in ItemType.values) t: design[t]! - demo[t]!};
  }();

  @override
  Future<BraceletInfo> bracelet(String braceletId) async {
    final teamId = _backend.teamOf(braceletId);
    final team = _backend.teams.where((t) => t.id == teamId).firstOrNull;
    return BraceletInfo(braceletId: braceletId, team: team?.name, handIns: _backend.handInsFor(braceletId).length);
  }

  @override
  Future<StationStatus> station(String stationId) async => StationStatus(
        stationId: stationId,
        baseCounts: _baseCounts,
        stackBaseBags: 32 - bagCount(demoQueue),
        stackCapacity: stackCapacity,
        pickupRequested: _pickups.contains(stationId),
      );

  @override
  Future<void> requestPickup(String stationId) async => _pickups.add(stationId);
}

class StationView {
  const StationView({required this.counts, required this.stackLevel, required this.recent});
  final Map<ItemType, int> counts;

  /// 0..1
  final double stackLevel;

  /// Newest first.
  final List<HandIn> recent;
}

/// Combines what the backend knows with the hand-ins on this phone.
StationView stationView(StationStatus status, List<HandIn> items, {int recentCount = 3}) {
  final here = items.where((h) => h.stationId == status.stationId).toList();
  final local = countByItem(here);
  final bags = status.stackBaseBags + bagCount(here);
  return StationView(
    counts: {for (final t in ItemType.values) t: status.baseCounts[t]! + local[t]!},
    stackLevel: status.stackCapacity > 0 ? (bags / status.stackCapacity).clamp(0, 1).toDouble() : 0,
    recent: here.reversed.take(recentCount).toList(),
  );
}
