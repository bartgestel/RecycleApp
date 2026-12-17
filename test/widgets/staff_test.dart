import 'package:festival_recycle/features/staff/queue/connectivity.dart';
import 'package:festival_recycle/features/staff/staff_state.dart';
import 'package:festival_recycle/state/queries.dart';
import 'package:flutter_test/flutter_test.dart';

import 'harness.dart';

void main() {
  testWidgets('staff confirm a hand-in offline and it syncs when the signal is back', (tester) async {
    final signal = ManualSignal(false);
    final app = await pumpApp(tester, initialLocation: '/staff/scan', signal: signal);
    final queue = app.container.read(staffQueueProvider);
    final pendingBefore = queue.snapshot.pending;
    final ticketsBefore = (await app.container.read(walletProvider.future)).tickets;

    expect(find.text('Bracelet 4F2A'), findsOneWidget);
    await tapText(tester, 'Confirm hand-in');
    expect(find.text('Saved'), findsOneWidget);
    await tester.pump(const Duration(milliseconds: 800));
    await tester.pumpAndSettle();

    expect(app.router.state.uri.path, '/staff/station');
    expect(queue.snapshot.pending, pendingBefore + 1);
    expect(find.text('${pendingBefore + 1} hand-ins waiting'), findsOneWidget);
    expect(find.text('Offline'), findsOneWidget);

    signal.value = true;
    await tester.pumpAndSettle();

    expect(queue.snapshot.pending, 0);
    expect(find.text('All hand-ins synced'), findsOneWidget);
    final wallet = await app.container.read(walletProvider.future);
    expect(wallet.tickets, greaterThan(ticketsBefore));
  });

  testWidgets('organizer overview shows the totals from the design', (tester) async {
    await pumpApp(tester, initialLocation: '/organizer');
    expect(find.text('2,340'), findsOneWidget);
    expect(find.textContaining('78% of the 3,000 goal'), findsOneWidget);
    expect(find.text('Food court'), findsOneWidget);
  });

  testWidgets('dev menu and gallery render', (tester) async {
    final app = await pumpApp(tester, initialLocation: '/dev');
    expect(find.text('Component gallery'), findsOneWidget);
    await tapText(tester, 'Component gallery');
    expect(app.router.state.uri.path, '/dev/gallery');
    expect(find.text('Primary'), findsOneWidget);
  });
}
