import 'types.dart';

/// Economy rules. Change values here, never in widgets.
abstract final class Rules {
  static const rewards = {
    ItemType.trashBag: RewardCost(tickets: 1),
    ItemType.ashtray: RewardCost(tickets: 1),
    ItemType.canBag: RewardCost(munten: 5),
  };
  static const teamBagsPerHandIn = 1;
  static const teamGoal = 200;
  static const festivalGoal = 3000;
  static const checkInDuration = Duration(hours: 2);

  /// Sunday draw, local festival time.
  static const drawDay = 'Sunday';
  static const drawTime = '21:00';
}

class ItemLabels {
  const ItemLabels(this.short, this.long, this.staff);
  final String short;
  final String long;
  final String staff;
}

const itemLabels = {
  ItemType.trashBag: ItemLabels('Trash bag', 'Full trash bag', 'Trash bag'),
  ItemType.canBag: ItemLabels('Bag of cans', 'Bag of cans', 'Cans'),
  ItemType.ashtray: ItemLabels('Ashtray', 'Full portable ashtray', 'Ashtray'),
};

RewardCost rewardFor(ItemType item) => Rules.rewards[item]!;

/// "+1 ticket", "+5 Munten".
String rewardLabel(RewardCost cost) {
  final parts = <String>[];
  if (cost.tickets > 0) parts.add('+${cost.tickets} ticket${cost.tickets == 1 ? '' : 's'}');
  if (cost.munten > 0) parts.add('+${cost.munten} Munten');
  return parts.join(', ');
}

bool canAfford(WalletState wallet, RewardCost cost) => cost.tickets <= wallet.tickets && cost.munten <= wallet.munten;

/// Progress towards a reward, 0..1, measured in its main currency.
double rewardProgress(WalletState wallet, Reward reward) {
  if (reward.cost.tickets > 0) return (wallet.tickets / reward.cost.tickets).clamp(0, 1).toDouble();
  if (reward.cost.munten > 0) return (wallet.munten / reward.cost.munten).clamp(0, 1).toDouble();
  return 1;
}

DateTime checkInExpiry(DateTime at) => at.add(Rules.checkInDuration);

bool isCheckInActive(DateTime expiresAt, DateTime now) => expiresAt.isAfter(now);

double teamProgress(Team team) => team.goal > 0 ? (team.bags / team.goal).clamp(0, 1).toDouble() : 0;

/// Teams sorted by progress, best first.
List<Team> rankTeams(List<Team> teams) => [...teams]..sort((a, b) => teamProgress(b).compareTo(teamProgress(a)));

String ordinal(int n) {
  final v = n % 100;
  if (v >= 11 && v <= 13) return '${n}th';
  return switch (n % 10) {
    1 => '${n}st',
    2 => '${n}nd',
    3 => '${n}rd',
    _ => '${n}th',
  };
}

/// Returns only the hand-ins that are new, so a sync that runs twice never double counts.
List<HandIn> dedupeHandIns(Set<String> seen, List<HandIn> incoming) {
  final local = {...seen};
  final fresh = <HandIn>[];
  for (final h in incoming) {
    if (local.add(h.id)) fresh.add(h);
  }
  return fresh;
}
