import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../domain/types.dart';
import 'queries.dart';
import 'repos.dart';

class FriendAt {
  const FriendAt({required this.friend, required this.meetPoint, required this.checkIn});
  final Friend friend;
  final MeetPoint meetPoint;
  final CheckIn checkIn;
}

class CrewLocations {
  const CrewLocations({
    required this.meetPoints,
    required this.friends,
    required this.friendsAt,
    required this.mine,
    required this.myMeetPoint,
    required this.now,
  });

  final List<MeetPoint> meetPoints;
  final List<Friend> friends;

  /// Newest check-in first.
  final List<FriendAt> friendsAt;
  final CheckIn? mine;
  final MeetPoint? myMeetPoint;
  final DateTime now;

  List<FriendAt> at(String meetPointId) => friendsAt.where((f) => f.meetPoint.id == meetPointId).toList();
  FriendAt? of(String friendId) => friendsAt.where((f) => f.friend.id == friendId).firstOrNull;
}

/// Joins check-ins with friends and meet points for the map, check-in and crew screens.
final crewLocationsProvider = FutureProvider<CrewLocations>((ref) async {
  final me = await ref.watch(meProvider.future);
  final friends = await ref.watch(friendsProvider.future);
  final mps = await ref.watch(meetPointsProvider.future);
  final checkIns = await ref.watch(checkInsProvider.future);
  final friendsAt = <FriendAt>[];
  for (final c in checkIns) {
    final friend = friends.where((f) => f.id == c.userId).firstOrNull;
    final mp = mps.where((m) => m.id == c.meetPointId).firstOrNull;
    if (friend != null && mp != null) friendsAt.add(FriendAt(friend: friend, meetPoint: mp, checkIn: c));
  }
  friendsAt.sort((a, b) => b.checkIn.at.compareTo(a.checkIn.at));
  final mine = checkIns.where((c) => c.userId == me.userId).firstOrNull;
  return CrewLocations(
    meetPoints: mps,
    friends: friends,
    friendsAt: friendsAt,
    mine: mine,
    myMeetPoint: mine == null ? null : mps.where((m) => m.id == mine.meetPointId).firstOrNull,
    now: ref.watch(clockProvider)(),
  );
});
