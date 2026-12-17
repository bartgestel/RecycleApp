import 'package:festival_recycle/data/mock/seed.dart' as seed;
import 'package:festival_recycle/domain/clock.dart';
import 'package:festival_recycle/features/lineup/logic.dart';
import 'package:festival_recycle/features/travel/logic.dart';
import 'package:festival_recycle/features/wallet/format.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  group('travel', () {
    test('summarises the weather', () {
      expect(weatherKind(0), WeatherKind.sun);
      expect(weatherKind(61), WeatherKind.rain);
      expect(weatherKind(95), WeatherKind.storm);
      expect(weatherSummary(seed.weather[1]), contains('°'));
    });

    test('rounds to the nearest hour', () {
      expect(roundToHour(DateTime.utc(2027, 7, 17, 9, 58)), DateTime.utc(2027, 7, 17, 10));
      expect(roundToHour(DateTime.utc(2027, 7, 17, 9, 20)), DateTime.utc(2027, 7, 17, 9));
    });

    test('plans the way home: shuttle, then the first train it reaches', () {
      final plan = leavePlan(seed.departures, demoHomeNow)!;
      expect(plan.summary, 'Shuttle 22:10, then NS Sprinter 22:41');
      expect(durationLabel(plan.leaveInMin), '23 min');
      expect(plan.leaveAt.isBefore(plan.first.time.add(Duration(minutes: plan.first.delayMin))), isTrue);
    });

    test('has no plan once everything left', () {
      expect(leavePlan(seed.departures, DateTime.utc(2027, 7, 18, 6)), isNull);
    });

    test('labels durations', () {
      expect(durationLabel(0), 'Now');
      expect(durationLabel(23), '23 min');
      expect(durationLabel(60), '1 h');
      expect(durationLabel(65), '1 h 5 min');
    });
  });

  group('lineup', () {
    test('groups acts around the demo time', () {
      final g = groupLineup(seed.acts, demoNow);
      expect(g.now?.name, 'Paper Tigers');
      expect(g.upNext.map((a) => a.name), ['Gaming finals', 'DJ Kora']);
      expect(g.later.map((a) => a.name), ['Velvet Static']);
      expect(isLive(g.now!, demoNow), isTrue);
      expect(g.upNext.every((a) => a.start.isAfter(demoNow)), isTrue);
      final p = setProgress(g.now!, demoNow);
      expect(p, inInclusiveRange(0, 1));
      expect(setStatusLabel(g.now!, demoNow), startsWith('Ends in'));
    });

    test('labels friends going', () {
      expect(friendsGoingLabel([]), 'No friends going yet');
      expect(friendsGoingLabel(['Sam']), 'Sam is going');
      expect(friendsGoingLabel(['Sam', 'Noor', 'Luca']), 'Sam, Noor and Luca are going');
      expect(matchesLabel(1), '1 match');
      expect(matchesLabel(3), '3 matches');
    });

    test('badges activities by spots left', () {
      for (final a in seed.activities) {
        expect(activityBadge(a).label, isNotEmpty);
      }
    });
  });

  group('wallet format', () {
    test('formats counts and amounts', () {
      expect(formatCount(2340), '2,340');
      expect(formatCount(999), '999');
      expect(formatCount(1234567), '1,234,567');
      expect(signedAmount(5), '+5');
      expect(signedAmount(-5), '-5');
      expect(percent(1, 3), 33);
      expect(percent(1, 0), 0);
      expect(entriesLabel(1), '1 entry');
      expect(entriesLabel(4), '4 entries');
    });

    test('names the festival day', () {
      expect(festivalDayNumber(demoNow), 2);
    });
  });
}
