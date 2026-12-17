import '../../domain/types.dart';
import '../interfaces.dart';
import 'mock_backend.dart';
import 'seed.dart' as seed;

class MockFestivalRepo implements FestivalRepo {
  MockFestivalRepo(this._backend);
  final MockBackend _backend;

  @override
  Future<Visitor> me() async => seed.me;
  @override
  Future<List<Station>> stations() async => seed.stations;
  @override
  Future<Station?> station(String id) async => seed.stations.where((s) => s.id == id).firstOrNull;
  @override
  Future<List<MeetPoint>> meetPoints() async => seed.meetPoints;
  @override
  Future<List<Act>> acts() async => seed.acts;
  @override
  Future<Act?> act(String id) async => seed.acts.where((a) => a.id == id).firstOrNull;
  @override
  Future<List<Activity>> activities() async => seed.activities;
  @override
  Future<Activity?> activity(String id) async => seed.activities.where((a) => a.id == id).firstOrNull;
  @override
  Future<List<Team>> teams() async => List.unmodifiable(_backend.teams);
  @override
  Future<List<Friend>> friends() async => seed.friends;
  @override
  Future<List<Quest>> quests() async => seed.quests;
  @override
  Future<List<Reward>> rewards() async => seed.rewards;
  @override
  Future<List<PackItem>> packList() async => seed.packList;
  @override
  Future<FestivalSummary> summary(String braceletId) async => seed.summary;
}

class MockWalletRepo implements WalletRepo {
  MockWalletRepo(this._backend);
  final MockBackend _backend;

  @override
  Future<WalletState> wallet(String braceletId) async => _backend.wallet(braceletId);

  @override
  Future<WalletState> claim(String braceletId, String rewardId) async {
    final reward = seed.rewards.firstWhere((r) => r.id == rewardId);
    return _backend.claim(braceletId, reward);
  }
}

class MockHandInRepo implements HandInRepo {
  MockHandInRepo(this._backend);
  final MockBackend _backend;

  @override
  Future<bool> submit(HandIn handIn) async => _backend.submitHandIn(handIn);

  @override
  Future<List<HandIn>> forBracelet(String braceletId) async => _backend.handInsFor(braceletId);
}

class MockCheckInRepo implements CheckInRepo {
  MockCheckInRepo(this._backend);
  final MockBackend _backend;

  @override
  Future<List<CheckIn>> active() async => _backend.activeCheckIns();
  @override
  Future<CheckIn> checkIn(String userId, String meetPointId) async => _backend.checkIn(userId, meetPointId);
  @override
  Future<void> checkOut(String userId) async => _backend.checkOut(userId);
}

class MockTournamentProvider implements TournamentProvider {
  @override
  Future<Bracket?> bracket(String activityId) async =>
      seed.brackets.where((b) => b.activityId == activityId).firstOrNull;
}
