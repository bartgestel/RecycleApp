import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:uuid/uuid.dart';

import '../domain/types.dart';
import 'queries.dart';
import 'repos.dart';

const _uuid = Uuid();

/// Reads the bracelet, submits a hand-in and refreshes the wallet and team totals.
Future<HandIn> handInAtStation(WidgetRef ref, String stationId, {ItemType item = ItemType.trashBag}) async {
  final braceletId = await ref.read(nfcReaderProvider).readBracelet();
  final handIn = HandIn(
    id: _uuid.v4(),
    braceletId: braceletId,
    stationId: stationId,
    item: item,
    at: ref.read(clockProvider)(),
  );
  await ref.read(handInRepoProvider).submit(handIn);
  ref
    ..invalidate(walletProvider)
    ..invalidate(teamsProvider)
    ..invalidate(myHandInsProvider);
  return handIn;
}

Future<void> checkInAt(WidgetRef ref, String meetPointId) async {
  final me = await ref.read(meProvider.future);
  await ref.read(checkInRepoProvider).checkIn(me.userId, meetPointId);
  ref.invalidate(checkInsProvider);
}

Future<void> checkOut(WidgetRef ref) async {
  final me = await ref.read(meProvider.future);
  await ref.read(checkInRepoProvider).checkOut(me.userId);
  ref.invalidate(checkInsProvider);
}

Future<void> claimReward(WidgetRef ref, String rewardId) async {
  final me = await ref.read(meProvider.future);
  await ref.read(walletRepoProvider).claim(me.braceletId, rewardId);
  ref.invalidate(walletProvider);
}

String newHandInId() => _uuid.v4();
