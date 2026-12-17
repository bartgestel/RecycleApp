import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

import '../../../domain/types.dart';

/// What the queue keeps on the phone. Survives app restarts.
class QueueData {
  const QueueData({this.items = const [], this.offlineSince, this.initialized = false});

  /// Every hand-in confirmed on this phone, oldest first. `synced` flips once the backend has it.
  final List<HandIn> items;

  /// When the signal was lost. Null while online.
  final DateTime? offlineSince;

  /// False until the queue was written once, so demo data is only seeded on a fresh install.
  final bool initialized;
}

/// Persistence for the offline queue. Shared preferences on phones and web, memory in tests.
abstract interface class QueueStorage {
  Future<QueueData> load();
  Future<void> add(HandIn handIn);
  Future<void> markSynced(String id);
  Future<void> setOfflineSince(DateTime? at);
}

/// Shared base: keeps a cached copy and writes the whole queue as JSON.
abstract class _JsonQueueStorage implements QueueStorage {
  QueueData? _cache;

  Future<String?> readRaw();
  Future<void> writeRaw(String raw);

  Future<QueueData> _read() async {
    final cached = _cache;
    if (cached != null) return cached;
    final raw = await readRaw();
    final data = raw == null ? const QueueData() : decodeQueue(raw);
    _cache = data;
    return data;
  }

  Future<void> _write(QueueData data) async {
    _cache = data;
    await writeRaw(encodeQueue(data));
  }

  @override
  Future<QueueData> load() => _read();

  @override
  Future<void> add(HandIn handIn) async {
    final d = await _read();
    if (d.items.any((h) => h.id == handIn.id)) return;
    await _write(QueueData(items: [...d.items, handIn], offlineSince: d.offlineSince, initialized: true));
  }

  @override
  Future<void> markSynced(String id) async {
    final d = await _read();
    await _write(
      QueueData(
        items: [for (final h in d.items) h.id == id ? h.copyWith(synced: true) : h],
        offlineSince: d.offlineSince,
        initialized: true,
      ),
    );
  }

  @override
  Future<void> setOfflineSince(DateTime? at) async {
    final d = await _read();
    await _write(QueueData(items: d.items, offlineSince: at, initialized: true));
  }
}

String encodeQueue(QueueData d) => jsonEncode({
  'items': [for (final h in d.items) h.toJson()],
  'offlineSince': d.offlineSince?.toUtc().toIso8601String(),
});

QueueData decodeQueue(String raw) {
  final j = (jsonDecode(raw) as Map).cast<String, Object?>();
  final items = (j['items'] as List? ?? const [])
      .whereType<Map<Object?, Object?>>()
      .map((m) => HandIn.fromJson(m.cast<String, Object?>()))
      .toList();
  final since = j['offlineSince'];
  return QueueData(items: items, offlineSince: since is String ? DateTime.parse(since) : null, initialized: true);
}

class PrefsQueueStorage extends _JsonQueueStorage {
  PrefsQueueStorage(this._prefs, {this.key = 'staff-queue'});

  final SharedPreferences _prefs;
  final String key;

  @override
  Future<String?> readRaw() async => _prefs.getString(key);

  @override
  Future<void> writeRaw(String raw) => _prefs.setString(key, raw);
}

/// In-memory storage. Pass the same [MemoryQueueStorage] to a new queue to simulate a restart.
class MemoryQueueStorage extends _JsonQueueStorage {
  String? raw;

  @override
  Future<String?> readRaw() async => raw;

  @override
  Future<void> writeRaw(String value) async => raw = value;

  /// Drops the cache, as an app restart would.
  void restart() => _cache = null;
}
