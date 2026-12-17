import 'dart:async';

import 'backoff.dart';
import 'connectivity.dart';
import 'hand_in_queue.dart';

typedef TimerFactory = Timer Function(Duration delay, void Function() callback);

Timer _defaultTimer(Duration d, void Function() cb) => Timer(d, cb);

/// Background sync. Runs the queue whenever there is signal and something is waiting, and
/// retries with exponential backoff after a failure. Records when the signal was lost.
/// Returns a stop function.
void Function() startAutoSync(
  HandInQueue queue,
  Signal signal, {
  DateTime Function()? clock,
  TimerFactory timer = _defaultTimer,
}) {
  final now = clock ?? () => DateTime.now().toUtc();
  var online = signal.value;
  var attempt = 0;
  Timer? retry;
  var stopped = false;
  var active = false;

  void clearRetry() {
    retry?.cancel();
    retry = null;
  }

  Future<void> run() async {
    retry = null;
    if (stopped || active || !online || queue.pendingItems.isEmpty) return;
    active = true;
    final result = await queue.sync();
    active = false;
    if (stopped || !online) return;
    if (result.error != null) {
      attempt += 1;
      retry = timer(backoffDelay(attempt), () => unawaited(run()));
      return;
    }
    attempt = 0;
    // Hand-ins confirmed while the sync ran.
    if (queue.pendingItems.isNotEmpty) unawaited(run());
  }

  /// Starts a run unless one is active or a retry is already scheduled.
  void kick() {
    if (!online || active || retry != null || queue.snapshot.syncing) return;
    if (queue.pendingItems.isEmpty) return;
    unawaited(run());
  }

  void onSignal() {
    final next = signal.value;
    online = next;
    clearRetry();
    attempt = 0;
    unawaited(
      queue.ready().then((_) {
        if (stopped) return;
        if (next) {
          unawaited(queue.setOfflineSince(null));
          kick();
        } else if (queue.snapshot.offlineSince == null) {
          unawaited(queue.setOfflineSince(now()));
        }
      }),
    );
  }

  signal.addListener(onSignal);
  queue.addListener(kick);
  onSignal();

  return () {
    stopped = true;
    clearRetry();
    signal.removeListener(onSignal);
    queue.removeListener(kick);
  };
}
