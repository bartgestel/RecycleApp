// Pure helpers for the lineup screens, unit tested.
import '../../domain/time.dart';
import '../../domain/types.dart';

/// Acts that start within this window are shown under "Up next".
const upNextWindowMin = 180;

/// Below this many places left, an open activity shows "N spots" instead of "Open".
const fewSpots = 5;

class LineupGroups {
  const LineupGroups({required this.now, required this.upNext, required this.later});
  final Act? now;
  final List<Act> upNext;
  final List<Act> later;
}

bool isLive(Act act, DateTime at) => minutesBetween(act.start, at) >= 0 && minutesBetween(at, act.end) > 0;

/// Splits the lineup into the act playing now, acts up next and later acts. Past acts drop out.
LineupGroups groupLineup(List<Act> acts, DateTime at) {
  final sorted = [...acts]..sort((a, b) => a.start.compareTo(b.start));
  final now = sorted.where((a) => a.kind == ActKind.music && isLive(a, at)).firstOrNull;
  final upcoming = sorted.where((a) => a != now && minutesBetween(at, a.start) > 0).toList();
  return LineupGroups(
    now: now,
    upNext: upcoming.where((a) => minutesBetween(at, a.start) <= upNextWindowMin).toList(),
    later: upcoming.where((a) => minutesBetween(at, a.start) > upNextWindowMin).toList(),
  );
}

/// Share of the set that has been played, 0..1.
double setProgress(Act act, DateTime at) {
  final total = minutesBetween(act.start, act.end);
  if (total <= 0) return 0;
  return (minutesBetween(act.start, at) / total).clamp(0, 1).toDouble();
}

String _duration(int min) {
  if (min < 60) return '$min min';
  final h = min ~/ 60;
  final m = min % 60;
  return m == 0 ? '$h h' : '$h h $m min';
}

/// "Ends in 55 min", "Starts in 20 min" or "Ended".
String setStatusLabel(Act act, DateTime at) {
  final toStart = minutesBetween(at, act.start);
  if (toStart > 0) return 'Starts in ${_duration(toStart)}';
  final toEnd = minutesBetween(at, act.end);
  if (toEnd > 0) return 'Ends in ${_duration(toEnd)}';
  return 'Ended';
}

int spotsLeft(Activity a) => (a.capacity - a.registered).clamp(0, 1 << 30);

enum BadgeTone { yellow, mint, white }

typedef Badge = ({String label, BadgeTone tone});

/// Status pill on an activity card.
Badge activityBadge(Activity a) {
  if (a.status == ActivityStatus.liveSoon) return (label: 'Live soon', tone: BadgeTone.yellow);
  final left = spotsLeft(a);
  if (a.status == ActivityStatus.full || left == 0) return (label: 'Full', tone: BadgeTone.white);
  if (left <= fewSpots) return (label: '$left ${left == 1 ? 'spot' : 'spots'}', tone: BadgeTone.mint);
  return (label: 'Open', tone: BadgeTone.mint);
}

/// Status pill on the activity detail header: open, live soon or full.
Badge activityStatusBadge(Activity a) {
  if (a.status == ActivityStatus.liveSoon) return (label: 'Live soon', tone: BadgeTone.yellow);
  if (a.status == ActivityStatus.full || spotsLeft(a) == 0) return (label: 'Full', tone: BadgeTone.white);
  return (label: 'Open', tone: BadgeTone.mint);
}

/// "Sam and Noor are going", "Sam, Noor and Luca are going".
String friendsGoingLabel(List<String> names) {
  if (names.isEmpty) return 'No friends going yet';
  if (names.length == 1) return '${names.first} is going';
  return '${names.sublist(0, names.length - 1).join(', ')} and ${names.last} are going';
}

String matchesLabel(int n) => '$n ${n == 1 ? 'match' : 'matches'}';
