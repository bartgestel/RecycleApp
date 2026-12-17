import 'package:festival_recycle/domain/rules.dart';
import 'package:festival_recycle/domain/time.dart';
import 'package:festival_recycle/domain/types.dart';
import 'package:flutter_test/flutter_test.dart';

HandIn _h(String id) =>
    HandIn(id: id, braceletId: '4F2A', stationId: 's2', item: ItemType.trashBag, at: DateTime.utc(2027, 7, 17, 15, 24));

void main() {
  group('economy rules', () {
    test('rewards each item type', () {
      expect(rewardFor(ItemType.trashBag).tickets, 1);
      expect(rewardFor(ItemType.ashtray).tickets, 1);
      expect(rewardFor(ItemType.canBag).munten, 5);
    });

    test('labels rewards', () {
      expect(rewardLabel(const RewardCost(tickets: 1)), '+1 ticket');
      expect(rewardLabel(const RewardCost(tickets: 2)), '+2 tickets');
      expect(rewardLabel(const RewardCost(munten: 5)), '+5 Munten');
    });

    test('checks affordability', () {
      const wallet = WalletState(munten: 18, tickets: 4, history: []);
      expect(canAfford(wallet, const RewardCost(munten: 5)), isTrue);
      expect(canAfford(wallet, const RewardCost(tickets: 6)), isFalse);
      expect(canAfford(wallet, const RewardCost(tickets: 4)), isTrue);
    });

    test('measures reward progress', () {
      const hoodie = Reward(id: 'r3', title: 'Festival hoodie', cost: RewardCost(tickets: 10), sub: '');
      expect(rewardProgress(const WalletState(munten: 0, tickets: 4, history: []), hoodie), closeTo(0.4, 1e-9));
      expect(rewardProgress(const WalletState(munten: 0, tickets: 12, history: []), hoodie), 1);
    });
  });

  test('check-ins expire after 2 hours', () {
    final exp = checkInExpiry(DateTime.utc(2027, 7, 17, 15));
    expect(exp, DateTime.utc(2027, 7, 17, 17));
    expect(isCheckInActive(exp, DateTime.utc(2027, 7, 17, 16, 59)), isTrue);
    expect(isCheckInActive(exp, DateTime.utc(2027, 7, 17, 17)), isFalse);
  });

  group('teams', () {
    test('ranks by progress', () {
      final ranked = rankTeams(const [
        Team(id: 'a', name: TeamName.blue, bags: 50, goal: 200),
        Team(id: 'b', name: TeamName.orange, bags: 150, goal: 200),
      ]);
      expect(ranked.map((t) => t.id), ['b', 'a']);
      expect(teamProgress(const Team(id: 'c', name: TeamName.blue, bags: 124, goal: 200)), closeTo(0.62, 1e-9));
    });

    test('formats ordinals', () {
      expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 111].map(ordinal), [
        '1st',
        '2nd',
        '3rd',
        '4th',
        '11th',
        '12th',
        '13th',
        '21st',
        '22nd',
        '111th',
      ]);
    });
  });

  test('drops hand-ins already seen and duplicates within a batch', () {
    final fresh = dedupeHandIns({'a'}, [_h('a'), _h('b'), _h('b'), _h('c')]);
    expect(fresh.map((x) => x.id), ['b', 'c']);
  });

  group('festival time', () {
    test('formats in festival local time regardless of device zone', () {
      expect(formatTime(DateTime.utc(2027, 7, 17, 15, 24)), '17:24');
      expect(formatDayTime(DateTime.utc(2027, 7, 16, 20, 40)), 'Fri 22:40');
    });

    test('labels elapsed time', () {
      expect(agoLabel(DateTime.utc(2027, 7, 17, 15, 15), DateTime.utc(2027, 7, 17, 15, 20)), '5 min ago');
    });
  });
}
