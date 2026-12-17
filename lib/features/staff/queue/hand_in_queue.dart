import 'dart:async';

import 'package:flutter/foundation.dart';

import '../../../domain/types.dart';
import 'queue_storage.dart';

/// Sends one hand-in to the backend. Must be idempotent by `HandIn.id`.
typedef SubmitHandIn = Future<void> Function(HandIn handIn);

class QueueSnapshot {
  const QueueSnapshot({
    required this.loaded,
    required this.items,
    required this.offlineSince,
    required this.syncing,
    required this.lastSyncAt,
    required this.lastError,
  });

  final bool loaded;
  final List<HandIn> items;
  final DateTime? offlineSince;
  final bool syncing;
  final DateTime? lastSyncAt;
  final String? lastError;

  int get pending => items.where((h) => !h.synced).length;
}

class SyncResult {
  const SyncResult(this.synced, {this.error});
  final List<HandIn> synced;

  /// Set when the sync stopped early. Items after the failure stay queued in order.
  final String? error;
}

/// Offline-first queue for staff hand-ins. Confirming writes to local storage first, so it works
/// without signal. [sync] sends unsynced items in order and is safe to call at any time: calls
/// that overlap share one run, and the backend ignores ids it has already seen.
class HandInQueue extends ChangeNotifier {
  HandInQueue(this._storage, this._submit, {DateTime Function()? clock, this.seed})
      : _clock = clock ?? (() => DateTime.now().toUtc());

  final QueueStorage _storage;
  final SubmitHandIn _submit;
  final DateTime Function() _clock;

  /// Written to an empty, fresh storage on first load (demo data).
  final QueueData? seed;

  var _items = <HandIn>[];
  DateTime? _offlineSince;
  var _loaded = false;
  Future<void>? _loading;
  Future<SyncResult>? _running;
  DateTime? _lastSyncAt;
  String? _lastError;
  final _syncListeners = <void Function(List<HandIn>)>[];

  QueueSnapshot get snapshot => QueueSnapshot(
        loaded: _loaded,
        items: List.unmodifiable(_items),
        offlineSince: _offlineSince,
        syncing: _running != null,
        lastSyncAt: _lastSyncAt,
        lastError: _lastError,
      );

  List<HandIn> get pendingItems => _items.where((h) => !h.synced).toList();

  /// Loads the stored queue once. Every other method waits for it.
  Future<void> ready() => _loading ??= () async {
        var data = await _storage.load();
        final s = seed;
        if (!data.initialized && s != null) {
          for (final h in s.items) {
            await _storage.add(h);
          }
          await _storage.setOfflineSince(s.offlineSince);
          data = await _storage.load();
        }
        _items = [...data.items];
        _offlineSince = data.offlineSince;
        _loaded = true;
        notifyListeners();
      }();

  /// Called with the hand-ins that reached the backend after each sync.
  VoidCallback onSynced(void Function(List<HandIn>) listener) {
    _syncListeners.add(listener);
    return () => _syncListeners.remove(listener);
  }

  /// Saves a hand-in on this phone. Confirming the same id twice keeps one item.
  Future<void> enqueue(HandIn handIn) async {
    await ready();
    if (_items.any((h) => h.id == handIn.id)) return;
    final item = handIn.copyWith(synced: false);
    await _storage.add(item);
    _items = [..._items, item];
    notifyListeners();
  }

  Future<void> setOfflineSince(DateTime? at) async {
    await ready();
    if (_offlineSince == at) return;
    _offlineSince = at;
    await _storage.setOfflineSince(at);
    notifyListeners();
  }

  /// Sends unsynced hand-ins oldest first. Stops at the first failure so order is kept.
  Future<SyncResult> sync() {
    final running = _running;
    if (running != null) return running;
    final run = _run().whenComplete(() {
      _running = null;
      notifyListeners();
    });
    _running = run;
    notifyListeners();
    return run;
  }

  Future<SyncResult> _run() async {
    await ready();
    final synced = <HandIn>[];
    for (final item in pendingItems) {
      try {
        await _submit(item);
        await _storage.markSynced(item.id);
      } on Object catch (e) {
        _lastError = e.toString();
        _notifySynced(synced);
        return SyncResult(synced, error: _lastError);
      }
      final done = item.copyWith(synced: true);
      _items = [for (final h in _items) h.id == item.id ? done : h];
      synced.add(done);
      notifyListeners();
    }
    _lastError = null;
    _lastSyncAt = _clock();
    _notifySynced(synced);
    return SyncResult(synced);
  }

  void _notifySynced(List<HandIn> synced) {
    if (synced.isEmpty) return;
    for (final l in [..._syncListeners]) {
      l(synced);
    }
  }
}
