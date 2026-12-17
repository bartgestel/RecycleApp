import 'package:festival_recycle/data/mock/mock_backend.dart';
import 'package:festival_recycle/domain/clock.dart';
import 'package:festival_recycle/domain/types.dart';
import 'package:flutter_test/flutter_test.dart';

HandIn _h(String id, [ItemType item = ItemType.trashBag]) =>
    HandIn(id: id, braceletId: '4F2A', stationId: 's2', item: item, at: DateTime.utc(2027, 7, 17, 15, 24));

MockBackend _backend() => MockBackend(clock: () => demoNow);

int _orangeBags(MockBackend b) => b.teams.firstWhere((t) => t.id == 'orange').bags;

void main() {
  test('credits a ticket and a team bag for a trash bag', () {
    final b = _backend();
    final before = b.wallet('4F2A');
    final team = _orangeBags(b);
    expect(b.submitHandIn(_h('x1')), isTrue);
    final after = b.wallet('4F2A');
    expect(after.tickets, before.tickets + 1);
    expect(after.munten, before.munten);
    expect(_orangeBags(b), team + 1);
    expect(after.history.first.title, 'Trash bag handed in');
    expect(after.history.first.place, 'Food court');
  });

  test('credits 5 Munten for a bag of cans', () {
    final b = _backend();
    final before = b.wallet('4F2A').munten;
    b.submitHandIn(_h('x2', ItemType.canBag));
    expect(b.wallet('4F2A').munten, before + 5);
  });

  test('never double counts the same hand-in id', () {
    final b = _backend();
    final before = b.wallet('4F2A').tickets;
    b.submitHandIn(_h('dup'));
    expect(b.submitHandIn(_h('dup')), isFalse);
    expect(b.wallet('4F2A').tickets, before + 1);
  });

  test('claims affordable rewards only', () {
    final b = _backend();
    const drink = Reward(id: 'r1', title: 'Free drink', cost: RewardCost(munten: 5), sub: '');
    const hoodie = Reward(id: 'r3', title: 'Festival hoodie', cost: RewardCost(tickets: 10), sub: '');
    expect(b.claim('4F2A', drink).munten, 13);
    expect(() => b.claim('4F2A', hoodie), throwsA(anything));
  });

  test('replaces a user check-in and checks out', () {
    final b = _backend();
    b.checkIn('me', 'm1');
    expect(b.activeCheckIns().where((x) => x.userId == 'me'), hasLength(1));
    b.checkIn('me', 'm2');
    final mine = b.activeCheckIns().where((x) => x.userId == 'me').toList();
    expect(mine, hasLength(1));
    expect(mine.single.meetPointId, 'm2');
    b.checkOut('me');
    expect(b.activeCheckIns().any((x) => x.userId == 'me'), isFalse);
  });
}
