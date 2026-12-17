import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../data/config.dart';
import '../data/interfaces.dart';
import '../data/mock/mock_backend.dart';
import '../data/mock/mock_repos.dart';
import '../data/providers/nfc.dart';
import '../data/providers/nfc_native.dart';
import '../data/providers/transit.dart';
import '../data/providers/weather.dart';
import '../domain/clock.dart';

// Dependency wiring. Tests override these providers with fakes.

final clockProvider = Provider<Clock>((ref) => systemClock);

final mockBackendProvider = Provider<MockBackend>((ref) => MockBackend(clock: ref.watch(clockProvider)));

final festivalRepoProvider = Provider<FestivalRepo>((ref) => MockFestivalRepo(ref.watch(mockBackendProvider)));
final walletRepoProvider = Provider<WalletRepo>((ref) => MockWalletRepo(ref.watch(mockBackendProvider)));
final handInRepoProvider = Provider<HandInRepo>((ref) => MockHandInRepo(ref.watch(mockBackendProvider)));
final checkInRepoProvider = Provider<CheckInRepo>((ref) => MockCheckInRepo(ref.watch(mockBackendProvider)));
final tournamentProviderProvider = Provider<TournamentProvider>((ref) => MockTournamentProvider());

final weatherProviderProvider = Provider<WeatherProvider>((ref) => OpenMeteoWeather());

final transitProviderProvider = Provider<TransitProvider>(
  (ref) => AppConfig.apiUrl.isEmpty ? MockTransit() : BackendTransit(AppConfig.apiUrl),
);

final nfcReaderProvider = Provider<NfcReader>(
  (ref) => AppConfig.realNfc ? NativeNfcReader() : MockNfcReader(),
);
