import '../../domain/clock.dart';
import '../../domain/rules.dart';
import '../../domain/types.dart';
import 'seed.dart' as seed;

class _Ledger {
  _Ledger(this.munten, this.tickets, this.history);
  int munten;
  int tickets;
  final List<Transaction> history;
}

/// In-memory stand-in for the festival backend. Holds wallets, teams, hand-ins and check-ins.
/// All mock repositories share one instance so the core loop updates every screen.
class MockBackend {
  MockBackend({Clock clock = systemClock}) : _clock = clock {
    teams = [...seed.teams];
    _wallets[seed.me.braceletId] = _Ledger(seed.walletMunten, seed.walletTickets, [...seed.history]);
    _braceletTeam[seed.me.braceletId] = seed.me.teamId;
    for (final h in seed.myHandIns) {
      _handIns[h.id] = h;
    }
    _checkIns = [...seed.checkIns];
  }

  final Clock _clock;
  late List<Team> teams;
  final _wallets = <String, _Ledger>{};
  final _braceletTeam = <String, String>{};
  final _handIns = <String, HandIn>{};
  late List<CheckIn> _checkIns;
  var _txSeq = 0;

  _Ledger _ledger(String braceletId) => _wallets.putIfAbsent(braceletId, () => _Ledger(0, 0, []));

  WalletState wallet(String braceletId) {
    final l = _ledger(braceletId);
    final history = [...l.history]..sort((a, b) => b.at.compareTo(a.at));
    return WalletState(munten: l.munten, tickets: l.tickets, history: history);
  }

  /// Idempotent by id. Credits the wallet and the team exactly once.
  bool submitHandIn(HandIn handIn) {
    if (_handIns.containsKey(handIn.id)) return false;
    _handIns[handIn.id] = handIn.copyWith(synced: true);

    final reward = rewardFor(handIn.item);
    final l = _ledger(handIn.braceletId);
    final place = seed.stations.where((s) => s.id == handIn.stationId).firstOrNull?.shortName ?? 'Station';
    if (reward.tickets > 0) {
      l.tickets += reward.tickets;
      l.history.add(
        Transaction(
          id: 'tx-${++_txSeq}',
          kind: TransactionKind.ticket,
          amount: reward.tickets,
          title: '${itemLabels[handIn.item]!.short} handed in',
          place: place,
          at: handIn.at,
          item: handIn.item,
        ),
      );
    }
    if (reward.munten > 0) {
      l.munten += reward.munten;
      l.history.add(
        Transaction(
          id: 'tx-${++_txSeq}',
          kind: TransactionKind.munten,
          amount: reward.munten,
          title: itemLabels[handIn.item]!.short,
          place: place,
          at: handIn.at,
          item: handIn.item,
        ),
      );
    }

    final teamId = _braceletTeam[handIn.braceletId];
    final i = teams.indexWhere((t) => t.id == teamId);
    if (i >= 0) teams[i] = teams[i].copyWith(bags: teams[i].bags + Rules.teamBagsPerHandIn);
    return true;
  }

  /// Team of a bracelet, or null for a bracelet the backend does not know.
  String? teamOf(String braceletId) => _braceletTeam[braceletId];

  List<HandIn> handInsFor(String braceletId) =>
      _handIns.values.where((h) => h.braceletId == braceletId).toList()..sort((a, b) => b.at.compareTo(a.at));

  WalletState claim(String braceletId, Reward reward) {
    final l = _ledger(braceletId);
    if (!canAfford(wallet(braceletId), reward.cost)) {
      throw StateError('Not enough to claim this reward');
    }
    final at = _clock();
    if (reward.cost.munten > 0) {
      l.munten -= reward.cost.munten;
      l.history.add(
        Transaction(
          id: 'tx-${++_txSeq}',
          kind: TransactionKind.munten,
          amount: -reward.cost.munten,
          title: reward.title,
          place: 'reward',
          at: at,
        ),
      );
    }
    if (reward.cost.tickets > 0) {
      l.tickets -= reward.cost.tickets;
      l.history.add(
        Transaction(
          id: 'tx-${++_txSeq}',
          kind: TransactionKind.ticket,
          amount: -reward.cost.tickets,
          title: reward.title,
          place: 'reward',
          at: at,
        ),
      );
    }
    return wallet(braceletId);
  }

  List<CheckIn> activeCheckIns() {
    final now = _clock();
    return _checkIns.where((c) => isCheckInActive(c.expiresAt, now)).toList();
  }

  CheckIn checkIn(String userId, String meetPointId) {
    final at = _clock();
    final c = CheckIn(userId: userId, meetPointId: meetPointId, at: at, expiresAt: checkInExpiry(at));
    _checkIns = [..._checkIns.where((x) => x.userId != userId), c];
    return c;
  }

  void checkOut(String userId) {
    _checkIns = _checkIns.where((x) => x.userId != userId).toList();
  }
}
