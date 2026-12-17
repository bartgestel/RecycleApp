import 'package:festival_recycle/data/mock/mock_backend.dart';
import 'package:festival_recycle/domain/types.dart';
import 'package:festival_recycle/features/staff/queue/connectivity.dart';
import 'package:festival_recycle/features/staff/queue/hand_in_queue.dart';
import 'package:festival_recycle/features/staff/queue/queue_storage.dart';
import 'package:flutter_test/flutter_test.dart';

import 'helpers.dart';

class _Setup {
  _Setup([MemoryQueueStorage? s]) : storage = s ?? MemoryQueueStorage() {
    queue = HandInQueue(storage, (h) async {
      submits++;
      if (!online) throw OfflineError();
      backend.submitHandIn(h);
    });
  }

  final MemoryQueueStorage storage;
  final MockBackend backend = newBackend();
  var online = false;
  var submits = 0;
  late final HandInQueue queue;
}

void main() {
  test('saves a confirmed hand-in with no signal and keeps it waiting', () async {
    final s = _Setup();
    final before = tickets(s.backend);
    await s.queue.enqueue(handIn('a'));
    final result = await s.queue.sync();

    expect(result.error, 'No signal');
    expect(s.queue.snapshot.pending, 1);
    final stored = await s.storage.load();
    expect(stored.items, hasLength(1));
    expect(stored.items.single.synced, isFalse);
    expect(tickets(s.backend), before);
  });

  test('credits the wallet and team once the signal is back', () async {
    final s = _Setup();
    final t = tickets(s.backend);
    final bags = orangeBags(s.backend);
    await s.queue.enqueue(handIn('a'));
    await s.queue.enqueue(handIn('b', ItemType.ashtray));

    s.online = true;
    final result = await s.queue.sync();

    expect(result.synced.map((h) => h.id), ['a', 'b']);
    expect(s.queue.snapshot.pending, 0);
    expect(tickets(s.backend), t + 2);
    expect(orangeBags(s.backend), bags + 2);
  });

  test('never double counts when a sync runs twice', () async {
    final s = _Setup();
    final before = tickets(s.backend);
    await s.queue.enqueue(handIn('a'));
    s.online = true;

    final first = s.queue.sync();
    final second = s.queue.sync();
    expect(identical(first, second), isTrue);
    await Future.wait([first, second]);
    await s.queue.sync();

    expect(s.submits, 1);
    expect(tickets(s.backend), before + 1);
  });

  test('does not double count when the app dies between submit and saving the synced flag', () async {
    final storage = FlakyStorage();
    final s = _Setup(storage);
    final before = tickets(s.backend);
    await s.queue.enqueue(handIn('a'));
    s.online = true;
    storage.failNextMarkSynced = true;

    expect((await s.queue.sync()).error, contains('App killed'));

    // Restart: a new queue over the same storage sends the item again. The backend ignores it.
    storage.restart();
    final restarted = HandInQueue(storage, (h) async => s.backend.submitHandIn(h));
    await restarted.sync();

    expect(restarted.snapshot.pending, 0);
    expect(tickets(s.backend), before + 1);
  });

  test('keeps queued items across an app restart and syncs them later', () async {
    final s = _Setup();
    await s.queue.enqueue(handIn('a'));
    await s.queue.enqueue(handIn('b', ItemType.canBag));
    final lost = DateTime.utc(2027, 7, 17, 14, 52);
    await s.queue.setOfflineSince(lost);

    final munten = s.backend.wallet('4F2A').munten;
    s.storage.restart();
    final restarted = HandInQueue(s.storage, (h) async => s.backend.submitHandIn(h));
    await restarted.ready();

    expect(restarted.snapshot.pending, 2);
    expect(restarted.snapshot.offlineSince, lost);

    await restarted.sync();
    expect(restarted.snapshot.pending, 0);
    expect(s.backend.wallet('4F2A').munten, munten + 5);
  });

  test('survives a restart through the JSON encoding', () async {
    final storage = MemoryQueueStorage();
    final q = HandInQueue(storage, (_) async {});
    await q.enqueue(handIn('a', ItemType.canBag));
    final decoded = decodeQueue(storage.raw!);
    expect(decoded.items.single.id, 'a');
    expect(decoded.items.single.item, ItemType.canBag);
    expect(decoded.items.single.at, DateTime.utc(2027, 7, 17, 15, 20));
  });

  test('sends items in order and stops at the first failure', () async {
    final sent = <String>[];
    var fail = true;
    final q = HandInQueue(MemoryQueueStorage(), (h) async {
      if (h.id == 'b' && fail) throw StateError('Server error');
      sent.add(h.id);
    });
    for (final id in ['a', 'b', 'c']) {
      await q.enqueue(handIn(id));
    }

    final result = await q.sync();
    expect(result.error, contains('Server error'));
    expect(sent, ['a']);
    expect(q.pendingItems.map((h) => h.id), ['b', 'c']);

    fail = false;
    await q.sync();
    expect(sent, ['a', 'b', 'c']);
    expect(q.snapshot.pending, 0);
  });

  test('keeps one item when the same hand-in is confirmed twice', () async {
    final s = _Setup();
    await s.queue.enqueue(handIn('a'));
    await s.queue.enqueue(handIn('a'));
    expect(s.queue.snapshot.items, hasLength(1));
  });

  test('tells listeners which hand-ins reached the backend', () async {
    final s = _Setup();
    final heard = <List<HandIn>>[];
    s.queue.onSynced(heard.add);
    await s.queue.enqueue(handIn('a'));
    s.online = true;
    await s.queue.sync();
    expect(heard.single.single.id, 'a');
    expect(heard.single.single.synced, isTrue);
  });

  test('seeds demo data only on a fresh install', () async {
    final storage = MemoryQueueStorage();
    final seed = QueueData(items: [handIn('d1')], offlineSince: DateTime.utc(2027, 7, 17, 14, 52));
    final q = HandInQueue(storage, (_) async {}, seed: seed);
    await q.ready();
    expect(q.snapshot.pending, 1);
    await q.sync();

    storage.restart();
    final again = HandInQueue(storage, (_) async {}, seed: seed);
    await again.ready();
    expect(again.snapshot.pending, 0);
    expect(again.snapshot.items, hasLength(1));
  });
}
