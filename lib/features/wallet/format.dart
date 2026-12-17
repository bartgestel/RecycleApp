import '../../data/config.dart';
import '../../domain/rules.dart';
import '../../domain/time.dart';
import '../../domain/types.dart';

/// Festival day number, 1 on the first day, counted in festival local time.
int festivalDayNumber(DateTime at, {String start = AppConfig.festivalStart}) {
  final local = at.toUtc().add(festivalUtcOffset);
  final startDay = DateTime.parse('${start}T00:00:00Z');
  return (local.difference(startDay).inHours / 24).floor() + 1;
}

/// "Day 2" during the festival, null before or after it.
String? festivalDayLabel(DateTime at, {int days = AppConfig.festivalDays}) {
  final n = festivalDayNumber(at);
  return n >= 1 && n <= days ? 'Day $n' : null;
}

/// "+5", "-3"
String signedAmount(int amount) => amount > 0 ? '+$amount' : '$amount';

/// "2,340"
String formatCount(int n) => n.toString().replaceAllMapped(RegExp(r'\B(?=(\d{3})+(?!\d))'), (_) => ',');

int percent(int part, int whole) => whole > 0 ? (part / whole * 100).round() : 0;

/// Transactions of one currency, newest first.
List<Transaction> transactionsOf(List<Transaction> history, TransactionKind kind) =>
    history.where((t) => t.kind == kind).toList()..sort((a, b) => b.at.compareTo(a.at));

/// Every ticket currently held is one draw entry.
String entriesLabel(int tickets) => '$tickets ${tickets == 1 ? 'entry' : 'entries'}';

enum RewardAccent { mint, yellow, pink, orange }

const _lockedAccents = [RewardAccent.yellow, RewardAccent.pink, RewardAccent.orange];

class RewardView {
  const RewardView({
    required this.reward,
    required this.affordable,
    required this.progress,
    required this.subtitle,
    required this.progressLabel,
    required this.accent,
  });

  final Reward reward;
  final bool affordable;

  /// 0..1
  final double progress;
  final String subtitle;

  /// "4 of 6"
  final String progressLabel;
  final RewardAccent accent;
}

/// Builds what a reward card shows. Affordable rewards turn mint and get a Claim button.
List<RewardView> rewardViews(List<Reward> rewards, WalletState wallet) {
  var locked = 0;
  return [
    for (final reward in rewards)
      () {
        final usesTickets = reward.cost.tickets > 0;
        final have = usesTickets ? wallet.tickets : wallet.munten;
        final need = usesTickets ? reward.cost.tickets : reward.cost.munten;
        final affordable = canAfford(wallet, reward.cost);
        final unit = usesTickets ? '$need tickets' : '$need Munten';
        final subtitle = usesTickets
            ? (reward.sub.contains(unit) ? reward.sub : '${reward.sub}, $unit')
            : 'Costs $unit · you have ${wallet.munten}';
        return RewardView(
          reward: reward,
          affordable: affordable,
          progress: need > 0 ? (have / need).clamp(0, 1).toDouble() : 1,
          subtitle: subtitle,
          progressLabel: '${have < need ? have : need} of $need',
          accent: affordable ? RewardAccent.mint : _lockedAccents[locked++ % _lockedAccents.length],
        );
      }(),
  ];
}

/// "Sat 14:20, Food court"
String transactionSubtitle(Transaction t) => '${formatDayTime(t.at)}, ${t.place}';
