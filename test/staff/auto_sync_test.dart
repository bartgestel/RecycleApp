import 'package:festival_recycle/data/mock/mock_backend.dart';
import 'package:festival_recycle/domain/clock.dart';
import 'package:festival_recycle/features/staff/queue/auto_sync.dart';
import 'package:festival_recycle/features/staff/queue/backoff.dart';
import 'package:festival_recycle/features/staff/queue/connectivity.dart';
import 'package:festival_recycle/features/staff/queue/hand_in_queue.dart';
import 'package:festival_recycle/features/staff/queue/queue_storage.dart';
import 'package:flutter_test/flutter_test.dart';

import 'helpers.dart';

class _Setup {
  _Setup({bool online = false, this.failures = 0}) : signal = ManualSignal(online) {
    queue = HandInQueue(storage, (h) async {
      submits++;
      if (!signal.value) throw OfflineError();
      if (failures > 0) {
        failures--;
        throw StateError('Server error');
      }
      backend.submitHandIn(h);
    });
  }

  final MockBackend backend = newBackend();
  final ManualSignal signal;
  final storage = MemoryQueueStorage();
  final timers = FakeTimers();
  late final HandInQueue queue;
  var submits = 0;
  int failures;

  void Function() start() => startAutoSync(queue, signal, clock: () => demoNow, timer: timers.call);
}

void main() {
  test('backoff doubles and caps at a minute', () {
    expect([1, 2, 3, 4].map(backoffDelay).map((d) => d.inMilliseconds), [2000, 4000, 8000, 16000]);
    expect(backoffDelay(20), const Duration(minutes: 1));
  });

  test('records when the signal was lost and syncs on reconnect', () async {
    final s = _Setup();
    final stop = s.start();
    final before = tickets(s.backend);
    await s.queue.enqueue(handIn('a'));
    await pumpEventQueue();
    expect(s.queue.snapshot.offlineSince, demoNow);
    expect(s.queue.snapshot.pending, 1);

    s.signal.value = true;
    await pumpEventQueue();

    expect(s.queue.snapshot.pending, 0);
    expect(s.queue.snapshot.offlineSince, isNull);
    expect(tickets(s.backend), before + 1);
    stop();
  });

  test('syncs a hand-in confirmed while online right away', () async {
    final s = _Setup(online: true);
    final stop = s.start();
    await pumpEventQueue();
    await s.queue.enqueue(handIn('a'));
    await pumpEventQueue();
    expect(s.submits, 1);
    expect(s.queue.snapshot.pending, 0);
    stop();
  });

  test('retries with backoff after a failure', () async {
    final s = _Setup(online: true, failures: 2);
    final stop = s.start();
    await s.queue.enqueue(handIn('a'));
    await pumpEventQueue();
    expect(s.submits, 1);
    expect(s.timers.pendingDelays, [const Duration(seconds: 2)]);

    s.timers.fireAll();
    await pumpEventQueue();
    expect(s.submits, 2);
    expect(s.timers.pendingDelays, [const Duration(seconds: 4)]);

    s.timers.fireAll();
    await pumpEventQueue();
    expect(s.submits, 3);
    expect(s.queue.snapshot.pending, 0);
    expect(s.timers.pendingDelays, isEmpty);
    stop();
  });

  test('a flapping signal never double counts', () async {
    final s = _Setup();
    final stop = s.start();
    final before = tickets(s.backend);
    await s.queue.enqueue(handIn('a'));
    await s.queue.enqueue(handIn('b'));
    s.signal.value = true;
    s.signal.value = false;
    s.signal.value = true;
    await pumpEventQueue();
    await s.queue.sync();
    expect(tickets(s.backend), before + 2);
    stop();
  });

  test('picks up items left in storage after a restart', () async {
    final first = _Setup();
    await first.queue.enqueue(handIn('a'));
    await first.queue.enqueue(handIn('b'));
    final before = tickets(first.backend);

    first.storage.restart();
    final queue = HandInQueue(first.storage, (h) async => first.backend.submitHandIn(h));
    final stop = startAutoSync(queue, ManualSignal(true), clock: () => demoNow, timer: first.timers.call);
    await pumpEventQueue();

    expect(queue.snapshot.pending, 0);
    expect((await first.storage.load()).items.every((h) => h.synced), isTrue);
    expect(tickets(first.backend), before + 2);
    stop();
  });
}
