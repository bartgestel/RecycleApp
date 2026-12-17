import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../domain/types.dart';
import 'repos.dart';

// Read models. Mutations invalidate the providers they change.

final meProvider = FutureProvider<Visitor>((ref) => ref.watch(festivalRepoProvider).me());
final stationsProvider = FutureProvider<List<Station>>((ref) => ref.watch(festivalRepoProvider).stations());
final stationProvider = FutureProvider.family<Station?, String>(
  (ref, id) => ref.watch(festivalRepoProvider).station(id),
);
final meetPointsProvider = FutureProvider<List<MeetPoint>>((ref) => ref.watch(festivalRepoProvider).meetPoints());
final actsProvider = FutureProvider<List<Act>>((ref) => ref.watch(festivalRepoProvider).acts());
final actProvider = FutureProvider.family<Act?, String>((ref, id) => ref.watch(festivalRepoProvider).act(id));
final activitiesProvider = FutureProvider<List<Activity>>((ref) => ref.watch(festivalRepoProvider).activities());
final activityProvider = FutureProvider.family<Activity?, String>(
  (ref, id) => ref.watch(festivalRepoProvider).activity(id),
);
final teamsProvider = FutureProvider<List<Team>>((ref) => ref.watch(festivalRepoProvider).teams());
final friendsProvider = FutureProvider<List<Friend>>((ref) => ref.watch(festivalRepoProvider).friends());
final questsProvider = FutureProvider<List<Quest>>((ref) => ref.watch(festivalRepoProvider).quests());
final rewardsProvider = FutureProvider<List<Reward>>((ref) => ref.watch(festivalRepoProvider).rewards());
final packListProvider = FutureProvider<List<PackItem>>((ref) => ref.watch(festivalRepoProvider).packList());
final bracketProvider = FutureProvider.family<Bracket?, String>(
  (ref, id) => ref.watch(tournamentProviderProvider).bracket(id),
);

final walletProvider = FutureProvider<WalletState>((ref) async {
  final me = await ref.watch(meProvider.future);
  return ref.watch(walletRepoProvider).wallet(me.braceletId);
});

final myHandInsProvider = FutureProvider<List<HandIn>>((ref) async {
  final me = await ref.watch(meProvider.future);
  return ref.watch(handInRepoProvider).forBracelet(me.braceletId);
});

final checkInsProvider = FutureProvider<List<CheckIn>>((ref) => ref.watch(checkInRepoProvider).active());

final summaryProvider = FutureProvider<FestivalSummary>((ref) async {
  final me = await ref.watch(meProvider.future);
  return ref.watch(festivalRepoProvider).summary(me.braceletId);
});

/// Weather is cached for 30 minutes.
final forecastProvider = FutureProvider<List<WeatherDay>>((ref) {
  final timer = Timer(const Duration(minutes: 30), ref.invalidateSelf);
  ref.onDispose(timer.cancel);
  return ref.watch(weatherProviderProvider).forecast();
});

final tripsProvider = FutureProvider.family<List<Trip>, String>(
  (ref, from) => ref.watch(transitProviderProvider).tripsToFestival(from),
);

/// Departures refresh every 30 seconds while the Travel home screen is open (see that screen).
final departuresProvider = FutureProvider<List<Departure>>(
  (ref) => ref.watch(transitProviderProvider).departuresHome(),
);
