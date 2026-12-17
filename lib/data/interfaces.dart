import '../domain/types.dart';

// Repository interfaces. The UI only talks to these. Mock implementations live in ./mock,
// real implementations will call the festival backend at API_URL.

abstract interface class FestivalRepo {
  Future<Visitor> me();
  Future<List<Station>> stations();
  Future<Station?> station(String id);
  Future<List<MeetPoint>> meetPoints();
  Future<List<Act>> acts();
  Future<Act?> act(String id);
  Future<List<Activity>> activities();
  Future<Activity?> activity(String id);
  Future<List<Team>> teams();
  Future<List<Friend>> friends();
  Future<List<Quest>> quests();
  Future<List<Reward>> rewards();
  Future<List<PackItem>> packList();
  Future<FestivalSummary> summary(String braceletId);
}

abstract interface class WalletRepo {
  Future<WalletState> wallet(String braceletId);

  /// Spend a reward. Throws when the wallet cannot afford it.
  Future<WalletState> claim(String braceletId, String rewardId);
}

abstract interface class HandInRepo {
  /// Idempotent by HandIn.id. Returns true when the hand-in was new.
  Future<bool> submit(HandIn handIn);

  /// Hand-ins received for a bracelet, newest first.
  Future<List<HandIn>> forBracelet(String braceletId);
}

abstract interface class CheckInRepo {
  /// Active (not expired) check-ins of the user and their friends.
  Future<List<CheckIn>> active();
  Future<CheckIn> checkIn(String userId, String meetPointId);
  Future<void> checkOut(String userId);
}

abstract interface class WeatherProvider {
  /// Daily forecast for the festival days.
  Future<List<WeatherDay>> forecast();
}

abstract interface class TransitProvider {
  Future<List<Trip>> tripsToFestival(String from);
  Future<List<Departure>> departuresHome();
}

abstract interface class TournamentProvider {
  Future<Bracket?> bracket(String activityId);
}

abstract interface class NfcReader {
  Future<bool> isSupported();

  /// Waits for a bracelet tap and returns its id, for example "4F2A".
  Future<String> readBracelet();
  Future<void> cancel();
}
