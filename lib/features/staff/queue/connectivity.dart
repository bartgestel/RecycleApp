import 'dart:async';

import 'package:connectivity_plus/connectivity_plus.dart' as cp;
import 'package:flutter/foundation.dart';

/// Whether the phone can reach the festival backend. Notifies on every change.
abstract interface class Signal implements ValueListenable<bool> {}

/// Thrown by the submit function when there is no signal, so the queue keeps the item.
class OfflineError implements Exception {
  @override
  String toString() => 'No signal';
}

/// Manually driven signal, for tests.
class ManualSignal extends ValueNotifier<bool> implements Signal {
  ManualSignal([super.value = false]);
}

/// Device network state combined with a "simulate no signal" switch, so staff can show and test
/// the offline flow on site. In demo mode the switch starts on, to match the designs.
class AppSignal extends ChangeNotifier implements Signal {
  AppSignal({required bool simulateOffline, Stream<List<cp.ConnectivityResult>>? changes}) : _simulated = simulateOffline {
    _sub = (changes ?? _deviceChanges()).listen(
      (r) {
        _network = r.isEmpty || r.any((x) => x != cp.ConnectivityResult.none);
        _update();
      },
      onError: (Object _) {},
    );
  }

  static Stream<List<cp.ConnectivityResult>> _deviceChanges() {
    try {
      return cp.Connectivity().onConnectivityChanged;
    } on Object {
      return const Stream.empty();
    }
  }

  late final StreamSubscription<List<cp.ConnectivityResult>> _sub;
  var _network = true;
  bool _simulated;
  late bool _last = value;

  bool get simulatedOffline => _simulated;

  void toggleSimulatedOffline() {
    _simulated = !_simulated;
    _update();
  }

  void _update() {
    final next = value;
    if (next == _last) return;
    _last = next;
    notifyListeners();
  }

  @override
  bool get value => _network && !_simulated;

  @override
  void dispose() {
    _sub.cancel();
    super.dispose();
  }
}
