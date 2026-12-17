import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../domain/labels.dart';
import '../../domain/time.dart';
import '../../domain/types.dart';
import '../../state/crew.dart';
import '../../state/queries.dart';
import '../../state/visitor.dart';
import '../../ui/ui.dart';
import '../common/big_row.dart';
import '../common/day_pill.dart';
import '../common/people.dart';
import '../common/search_field.dart';

enum MapFilter { stations, meet, food, stages }

const _filterLabels = {
  MapFilter.stations: 'Stations',
  MapFilter.meet: 'Meet points',
  MapFilter.food: 'Food',
  MapFilter.stages: 'Stages',
};

class MapScreen extends ConsumerStatefulWidget {
  const MapScreen({super.key});

  @override
  ConsumerState<MapScreen> createState() => _MapScreenState();
}

class _MapScreenState extends ConsumerState<MapScreen> {
  var _filter = MapFilter.stations;
  var _query = '';
  String? _selectedId = 's2';

  void _openStation(String id) => context.go('/station/$id');

  @override
  Widget build(BuildContext context) {
    final stationsAsync = ref.watch(stationsProvider);
    final crew = ref.watch(crewLocationsProvider).value;
    final routeTo = ref.watch(routeToProvider);
    final all = stationsAsync.value ?? const <Station>[];
    final nearest = all.where((s) => s.open).toList()..sort((a, b) => a.walkMinutes.compareTo(b.walkMinutes));

    final q = _query.trim().toLowerCase();
    final matchedStations = q.isEmpty
        ? nearest.take(2).toList()
        : all.where((s) => s.name.toLowerCase().contains(q)).toList();
    final meetPoints = crew?.meetPoints ?? const <MeetPoint>[];
    final matchedMeet = q.isEmpty ? meetPoints : meetPoints.where((m) => m.name.toLowerCase().contains(q)).toList();
    final friendsAt = crew?.friendsAt ?? const <FriendAt>[];
    final matchedFriends = q.isEmpty
        ? friendsAt.take(1).toList()
        : friendsAt.where((f) => f.friend.name.toLowerCase().contains(q)).toList();
    final showStations = q.isNotEmpty || _filter != MapFilter.meet;
    final showMeet = q.isNotEmpty || _filter == MapFilter.meet;

    return AppScreen(
      header: Header(title: 'Map', onTitleLongPress: () => context.go('/dev'), right: const DayPill()),
      children: [
        Padding(
          padding: const EdgeInsets.only(bottom: 12),
          child: SearchField(hint: 'Find a station, stage or friend', onChanged: (v) => setState(() => _query = v)),
        ),
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          clipBehavior: Clip.none,
          child: Padding(
            padding: const EdgeInsets.only(bottom: 12),
            child: Row(
              children: [
                for (final f in MapFilter.values) ...[
                  if (f != MapFilter.stations) const SizedBox(width: 8),
                  AppChip(label: _filterLabels[f]!, selected: _filter == f, onTap: () => setState(() => _filter = f)),
                ],
              ],
            ),
          ),
        ),
        StationMap(
          stations: [
            for (final s in all) MapStation(id: s.id, name: s.name, label: s.shortName, x: s.x, y: s.y, open: s.open),
          ],
          meetPoints: [
            for (final m in meetPoints)
              MapMeetPoint(
                id: m.id,
                name: m.name,
                x: m.x,
                y: m.y,
                friends: [for (final f in crew!.at(m.id)) person(f.friend)],
              ),
          ],
          selectedId: _selectedId,
          routeToId: routeTo,
          highlight: switch (_filter) {
            MapFilter.food => MapHighlight.food,
            MapFilter.stages => MapHighlight.stages,
            _ => null,
          },
          onStationTap: (id) => _selectedId == id ? _openStation(id) : setState(() => _selectedId = id),
          onMeetPointTap: (_) => context.go('/check-in'),
        ),
        if (stationsAsync.hasError)
          ErrorCard(message: 'Stations could not load.', onRetry: () => ref.invalidate(stationsProvider)),
        if (routeTo != null)
          ListRow(
            title: 'Route shown on the map',
            subtitle: 'Follow the dashed line',
            bg: AppColors.yellow,
            right: const Pill('Clear'),
            onTap: () => ref.read(routeToProvider.notifier).set(null),
            semanticLabel: 'Route shown on the map. Tap to clear',
          ),
        if (showStations)
          for (final s in matchedStations)
            BigRow(
              title: s.name,
              subtitle: s.open ? stationRowSubtitle(s) : 'Closed right now',
              left: IconBox(Ic.refreshCw, bg: s.open ? AppColors.mint : AppColors.grey, size: 44, radius: 12),
              right: const Pill('Go', bg: AppColors.yellow, fontSize: 14),
              onTap: () => _openStation(s.id),
            ),
        if (showMeet)
          for (final m in matchedMeet)
            BigRow(
              title: m.name,
              subtitle: 'Meet point · ${m.walkMinutes} min walk',
              left: const IconBox(Ic.flag, bg: AppColors.orange, radius: 12),
              right: const Pill('Check in', bg: AppColors.orange, fontSize: 14),
              onTap: () => context.go('/check-in'),
            ),
        if (crew?.mine != null && crew?.myMeetPoint != null)
          BigRow(
            title: 'You are at ${crew!.myMeetPoint!.name}',
            subtitle: 'Checked in ${agoLabel(crew.mine!.at, crew.now)} · visible for 2 hours',
            left: const IconBox(Ic.flag, bg: AppColors.yellow, radius: 12),
            right: const Pill('Change', fontSize: 14),
            onTap: () => context.go('/check-in'),
          ),
        for (final f in matchedFriends)
          BigRow(
            title: '${f.friend.name} is at ${f.meetPoint.name}',
            subtitle: '${f.meetPoint.walkMinutes} min walk · checked in ${agoLabel(f.checkIn.at, crew!.now)}',
            left: Avatar(initial: f.friend.initial, bg: friendColor(f.friend)),
            right: const Pill('Check in', bg: AppColors.orange, fontSize: 14),
            onTap: () => context.go('/check-in'),
          ),
        if (q.isNotEmpty && matchedStations.isEmpty && matchedMeet.isEmpty && matchedFriends.isEmpty)
          const EmptyCard(title: 'Nothing found', sub: 'Try a station, stage or friend name.'),
      ],
    );
  }
}
