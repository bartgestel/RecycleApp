import 'package:flutter_test/flutter_test.dart';

import 'harness.dart';

void main() {
  testWidgets('a hand-in at a station adds a ticket and a team bag', (tester) async {
    final app = await pumpApp(tester);

    await app.go(tester, '/wallet/tickets');
    expect(find.text('4 entries'), findsOneWidget);
    await app.go(tester, '/crew');
    expect(find.textContaining('124 of 200 bags'), findsOneWidget);

    // Map list row, then the station, then the bracelet tap.
    await app.go(tester, '/map');
    await tapText(tester, 'Food court station');
    expect(app.router.state.uri.path, '/station/s2');
    expect(find.text('I am here, tap bracelet'), findsOneWidget);
    await tapText(tester, 'I am here, tap bracelet');

    expect(app.router.state.uri.path, '/hand-in');
    expect(find.text('+1 ticket'), findsWidgets);

    await app.go(tester, '/wallet/tickets');
    expect(find.text('5 entries'), findsOneWidget);
    await app.go(tester, '/crew');
    expect(find.textContaining('125 of 200 bags'), findsOneWidget);
  });

  testWidgets('a check-in shows on Crew and on the Map', (tester) async {
    final app = await pumpApp(tester, initialLocation: '/check-in');
    final button = find.textContaining('Check in at ');
    expect(button, findsOneWidget);
    final label = (tester.widget(button) as dynamic).data as String;
    final meetPoint = label.replaceFirst('Check in at ', '');
    await tapText(tester, label);

    await app.go(tester, '/crew');
    expect(find.text('You'), findsOneWidget);
    expect(find.textContaining('At $meetPoint'), findsWidgets);
    await app.go(tester, '/map');
    expect(find.text('You are at $meetPoint'), findsOneWidget);
  });
}
