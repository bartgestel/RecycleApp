// Domain model for the festival recycle app. UI code only sees these types.

enum ItemType { trashBag, canBag, ashtray }

class Station {
  const Station({
    required this.id,
    required this.name,
    required this.shortName,
    required this.x,
    required this.y,
    required this.open,
    required this.closesAt,
    required this.queueMinutes,
    required this.walkMinutes,
  });

  final String id;
  final String name;

  /// Short name used in titles and history, for example "Food court".
  final String shortName;

  /// Normalised 0..1 position on the stylised map.
  final double x;
  final double y;
  final bool open;

  /// Local festival time, "HH:mm".
  final String closesAt;
  final int queueMinutes;
  final int walkMinutes;
}

class MeetPoint {
  const MeetPoint({required this.id, required this.name, required this.x, required this.y, required this.walkMinutes});
  final String id;
  final String name;
  final double x;
  final double y;
  final int walkMinutes;
}

/// Expires 2 hours after [at]. This is not live location.
class CheckIn {
  const CheckIn({required this.userId, required this.meetPointId, required this.at, required this.expiresAt});
  final String userId;
  final String meetPointId;
  final DateTime at;
  final DateTime expiresAt;
}

enum TeamName {
  blue('Blue'),
  orange('Orange'),
  pink('Pink'),
  lime('Lime'),
  violet('Violet');

  const TeamName(this.label);
  final String label;
}

class Team {
  const Team({required this.id, required this.name, required this.bags, required this.goal});
  final String id;
  final TeamName name;
  final int bags;
  final int goal;

  Team copyWith({int? bags}) => Team(id: id, name: name, bags: bags ?? this.bags, goal: goal);
}

/// A hand-in at a station. [id] is a client generated UUID, so syncing is idempotent.
class HandIn {
  const HandIn({
    required this.id,
    required this.braceletId,
    required this.stationId,
    required this.item,
    required this.at,
    this.synced = false,
  });

  final String id;
  final String braceletId;
  final String stationId;
  final ItemType item;
  final DateTime at;
  final bool synced;

  HandIn copyWith({bool? synced}) =>
      HandIn(id: id, braceletId: braceletId, stationId: stationId, item: item, at: at, synced: synced ?? this.synced);

  Map<String, Object> toJson() => {
        'id': id,
        'braceletId': braceletId,
        'stationId': stationId,
        'item': item.name,
        'at': at.toUtc().toIso8601String(),
        'synced': synced,
      };

  static HandIn fromJson(Map<String, Object?> json) => HandIn(
        id: json['id']! as String,
        braceletId: json['braceletId']! as String,
        stationId: json['stationId']! as String,
        item: ItemType.values.byName(json['item']! as String),
        at: DateTime.parse(json['at']! as String),
        synced: json['synced'] as bool? ?? false,
      );
}

enum TransactionKind { ticket, munten }

class Transaction {
  const Transaction({
    required this.id,
    required this.kind,
    required this.amount,
    required this.title,
    required this.place,
    required this.at,
    this.item,
  });

  final String id;
  final TransactionKind kind;

  /// Positive for earnings, negative for spending.
  final int amount;
  final String title;

  /// Where or what, for example "Food court" or "drink".
  final String place;
  final DateTime at;

  /// Set when the transaction came from a hand-in.
  final ItemType? item;
}

class WalletState {
  const WalletState({required this.munten, required this.tickets, required this.history});
  final int munten;
  final int tickets;
  final List<Transaction> history;
}

class RewardCost {
  const RewardCost({this.tickets = 0, this.munten = 0});
  final int tickets;
  final int munten;
}

class Reward {
  const Reward({required this.id, required this.title, required this.cost, required this.sub});
  final String id;
  final String title;
  final RewardCost cost;
  final String sub;
}

enum StageName {
  main('Main stage'),
  garden('Garden stage'),
  tent3('Tent 3');

  const StageName(this.label);
  final String label;
}

enum ActKind { music, activity }

enum Crowd { quiet, busy, packed }

class Act {
  const Act({
    required this.id,
    required this.name,
    required this.stage,
    required this.start,
    required this.end,
    required this.kind,
    required this.walkMinutes,
    required this.crowd,
    required this.friendsGoing,
  });

  final String id;
  final String name;
  final StageName stage;
  final DateTime start;
  final DateTime end;
  final ActKind kind;
  final int walkMinutes;
  final Crowd crowd;

  /// Friend user ids that saved this act.
  final List<String> friendsGoing;
}

enum ActivityKind { chess, gaming, sport }

enum ActivityStatus { open, liveSoon, full }

class Activity {
  const Activity({
    required this.id,
    required this.title,
    required this.venue,
    required this.start,
    required this.capacity,
    required this.registered,
    required this.kind,
    required this.blurb,
    required this.status,
  });

  final String id;
  final String title;
  final String venue;
  final DateTime start;
  final int capacity;
  final int registered;
  final ActivityKind kind;
  final String blurb;
  final ActivityStatus status;
}

enum TransitSource { ns, ninetwoninetwo, festival }

class Trip {
  const Trip({
    required this.depart,
    required this.arrive,
    required this.durationMin,
    required this.legs,
    required this.source,
    required this.changes,
    this.fastest = false,
  });

  final DateTime depart;
  final DateTime arrive;
  final int durationMin;
  final String legs;
  final TransitSource source;
  final int changes;
  final bool fastest;
}

class Departure {
  const Departure({
    required this.id,
    required this.title,
    required this.time,
    required this.where,
    required this.delayMin,
    required this.source,
  });

  final String id;
  final String title;
  final DateTime time;
  final String where;
  final int delayMin;
  final TransitSource source;
}

class WeatherDay {
  const WeatherDay({required this.date, required this.code, required this.tempMax, required this.rainProbability});

  /// "YYYY-MM-DD" in festival local time.
  final String date;

  /// WMO weather code.
  final int code;
  final int tempMax;
  final int rainProbability;
}

class PackItem {
  const PackItem({required this.id, required this.label, this.hint, this.packed = false});
  final String id;
  final String label;
  final String? hint;
  final bool packed;
}

class Friend {
  const Friend({required this.id, required this.name, required this.initial});
  final String id;
  final String name;
  final String initial;
}

class Quest {
  const Quest({required this.id, required this.title, this.sub, required this.progress, required this.target, this.reward});
  final String id;
  final String title;
  final String? sub;
  final int progress;
  final int target;
  final RewardCost? reward;

  bool get done => progress >= target;
}

class BracketRound {
  const BracketRound({required this.name, required this.matches, required this.start});
  final String name;
  final int matches;
  final DateTime start;
}

class FirstMatch {
  const FirstMatch({required this.opponent, required this.round, required this.board, required this.start});
  final String opponent;
  final String round;
  final int board;
  final DateTime start;
}

class Bracket {
  const Bracket({required this.activityId, this.firstMatch, required this.rounds});
  final String activityId;
  final FirstMatch? firstMatch;
  final List<BracketRound> rounds;
}

class Visitor {
  const Visitor({required this.userId, required this.braceletId, required this.teamId, required this.name});
  final String userId;
  final String braceletId;
  final String teamId;
  final String name;
}

/// Post-event recap for one visitor, shown on the Summary screen after the Sunday draw.
class FestivalSummary {
  const FestivalSummary({
    required this.drawRewardTitle,
    required this.drawCode,
    required this.handIns,
    required this.tickets,
    required this.munten,
    required this.teamName,
    required this.teamRank,
    required this.teamBags,
    required this.teamGoal,
    required this.festivalBags,
    required this.festivalGoal,
  });

  /// Null when the visitor did not win anything in the draw.
  final String? drawRewardTitle;
  final String? drawCode;
  final int handIns;
  final int tickets;
  final int munten;
  final TeamName teamName;
  final int teamRank;
  final int teamBags;
  final int teamGoal;
  final int festivalBags;
  final int festivalGoal;
}
