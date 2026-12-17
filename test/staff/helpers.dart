import 'dart:async';

import 'package:festival_recycle/data/mock/mock_backend.dart';
import 'package:festival_recycle/domain/clock.dart';
import 'package:festival_recycle/domain/types.dart';
import 'package:festival_recycle/features/staff/queue/queue_storage.dart';

HandIn handIn(String id, [ItemType item = ItemType.trashBag]) =>
    HandIn(id: id, braceletId: '4F2A', stationId: 's2', item: item, at: DateTime.utc(2027, 7, 17, 15, 20));

MockBackend newBackend() => MockBackend(clock: () => demoNow);

int tickets(MockBackend b) => b.wallet('4F2A').tickets;
int orangeBags(MockBackend b) => b.teams.firstWhere((t) => t.id == 'orange').bags;

/// Memory storage whose next markSynced can fail, as if the app died right after the submit.
class FlakyStorage extends MemoryQueueStorage {
  var failNextMarkSynced = false;

  @override
  Future<void> markSynced(String id) async {
    if (failNextMarkSynced) {
      failNextMarkSynced = false;
      throw StateError('App killed');
    }
    await super.markSynced(id);
  }
}

/// Timers that only fire when the test says so.
class FakeTimers {
  final scheduled = <({Duration delay, void Function() callback, _FakeTimer timer})>[];

  Timer call(Duration delay, void Function() callback) {
    final t = _FakeTimer();
    scheduled.add((delay: delay, callback: callback, timer: t));
    return t;
  }

  List<Duration> get pendingDelays => [
    for (final s in scheduled)
      if (s.timer.isActive) s.delay,
  ];

  /// Fires every active timer once.
  void fireAll() {
    final due = [
      for (final s in scheduled)
        if (s.timer.isActive) s,
    ];
    for (final s in due) {
      s.timer.isActive = false;
      s.callback();
    }
  }
}

class _FakeTimer implements Timer {
  @override
  bool isActive = true;

  @override
  int get tick => 0;

  @override
  void cancel() => isActive = false;
}
