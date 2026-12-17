import 'dart:async';

import '../interfaces.dart';
import '../mock/seed.dart' as seed;

/// Simulates a bracelet tap after a short delay, so the app runs without NFC hardware.
class MockNfcReader implements NfcReader {
  MockNfcReader({this.braceletId = '4F2A', this.delay = const Duration(milliseconds: 600)});

  final String braceletId;
  final Duration delay;
  Completer<String>? _pending;

  @override
  Future<bool> isSupported() async => true;

  @override
  Future<String> readBracelet() {
    final c = Completer<String>();
    _pending = c;
    Timer(delay, () {
      if (!c.isCompleted) c.complete(braceletId);
    });
    return c.future;
  }

  @override
  Future<void> cancel() async {
    final c = _pending;
    if (c != null && !c.isCompleted) c.completeError(StateError('Cancelled'));
    _pending = null;
  }
}

/// The visitor's own bracelet in the demo.
final demoBraceletId = seed.me.braceletId;
