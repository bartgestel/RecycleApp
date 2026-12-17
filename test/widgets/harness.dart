import 'package:festival_recycle/app.dart';
import 'package:festival_recycle/data/interfaces.dart';
import 'package:festival_recycle/data/providers/nfc.dart';
import 'package:festival_recycle/data/providers/weather.dart';
import 'package:festival_recycle/domain/clock.dart';
import 'package:festival_recycle/features/staff/queue/connectivity.dart';
import 'package:festival_recycle/features/staff/staff_state.dart';
import 'package:festival_recycle/features/staff/staff_sync.dart';
import 'package:festival_recycle/navigation/router.dart';
import 'package:festival_recycle/state/repos.dart';
import 'package:festival_recycle/state/visitor.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:shared_preferences/shared_preferences.dart';

class Harness {
  Harness(this.router, this.container);
  final GoRouter router;
  final ProviderContainer container;

  Future<void> go(WidgetTester tester, String location) async {
    router.go(location);
    await tester.pumpAndSettle();
  }
}

/// Pumps the whole app at a phone size with mock data, a fixed clock and an instant NFC reader.
Future<Harness> pumpApp(WidgetTester tester, {String initialLocation = '/map', Signal? signal, NfcReader? nfc}) async {
  SharedPreferences.setMockInitialValues({});
  final prefs = await SharedPreferences.getInstance();
  tester.view.physicalSize = const Size(390, 1400);
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.reset);

  final container = ProviderContainer(
    overrides: [
      prefsProvider.overrideWithValue(prefs),
      clockProvider.overrideWithValue(() => demoNow),
      weatherProviderProvider.overrideWithValue(MockWeather()),
      nfcReaderProvider.overrideWithValue(nfc ?? MockNfcReader(delay: Duration.zero)),
      if (signal != null) signalProvider.overrideWithValue(signal),
    ],
  );
  addTearDown(container.dispose);
  final router = createRouter(initialLocation: initialLocation);
  await tester.pumpWidget(
    UncontrolledProviderScope(
      container: container,
      child: StaffSyncScope(child: FestivalApp(router: router)),
    ),
  );
  await tester.pumpAndSettle();
  return Harness(router, container);
}

/// Taps the widget that shows [text], scrolling it into view first.
Future<void> tapText(WidgetTester tester, String text) async {
  final f = find.text(text);
  await tester.ensureVisible(f.first);
  await tester.pumpAndSettle();
  await tester.tap(f.first);
  await tester.pumpAndSettle();
}
