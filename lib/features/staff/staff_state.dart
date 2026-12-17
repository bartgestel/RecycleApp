import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../domain/clock.dart';
import '../../state/repos.dart';
import '../../state/visitor.dart';
import 'data/staff_repo.dart';
import 'queue/connectivity.dart';
import 'queue/demo_seed.dart';
import 'queue/hand_in_queue.dart';
import 'queue/queue_storage.dart';

/// Demo mode follows the demo clock: it seeds the offline queue with the hand-ins from the
/// designs and starts with signal simulated off, so the screens match the designs.
const staffDemoMode = !bool.fromEnvironment('REAL_CLOCK');

final staffRepoProvider = Provider<StaffRepo>((ref) => MockStaffRepo(ref.watch(mockBackendProvider)));

final signalProvider = Provider<Signal>((ref) {
  final s = AppSignal(simulateOffline: staffDemoMode);
  ref.onDispose(s.dispose);
  return s;
});

final queueStorageProvider = Provider<QueueStorage>((ref) {
  final prefs = ref.watch(prefsProvider);
  return prefs == null ? MemoryQueueStorage() : PrefsQueueStorage(prefs);
});

final staffQueueProvider = Provider<HandInQueue>((ref) {
  final signal = ref.watch(signalProvider);
  final repo = ref.watch(handInRepoProvider);
  final Clock clock = ref.watch(clockProvider);
  final q = HandInQueue(
    ref.watch(queueStorageProvider),
    (h) async {
      if (!signal.value) throw OfflineError();
      await repo.submit(h);
    },
    clock: clock,
    seed: staffDemoMode ? demoQueueData : null,
  );
  ref.onDispose(q.dispose);
  return q;
});

final braceletInfoProvider = FutureProvider.family<BraceletInfo, String>(
  (ref, id) => ref.watch(staffRepoProvider).bracelet(id),
);

final stationStatusProvider = FutureProvider<StationStatus>(
  (ref) => ref.watch(staffRepoProvider).station(staffStationId),
);

