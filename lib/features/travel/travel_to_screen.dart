import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../domain/time.dart';
import '../../domain/types.dart';
import '../../state/queries.dart';
import '../../state/visitor.dart';
import '../../ui/ui.dart';
import 'logic.dart';
import 'travel_parts.dart';

const defaultFrom = 'Eindhoven Centraal';
const _festivalGate = 'Festival main gate';

class TravelToScreen extends ConsumerStatefulWidget {
  const TravelToScreen({super.key});

  @override
  ConsumerState<TravelToScreen> createState() => _TravelToScreenState();
}

class _TravelToScreenState extends ConsumerState<TravelToScreen> {
  var _from = defaultFrom;

  @override
  Widget build(BuildContext context) {
    final tripsAsync = ref.watch(tripsProvider(_from));
    final weatherAsync = ref.watch(forecastProvider);
    final packList = ref.watch(packListProvider).value ?? const [];
    final items = mergePacked(packList, ref.watch(visitorProvider).packed);
    final trips = tripsAsync.value;
    final weather = weatherAsync.value;
    final first = trips?.firstOrNull;
    final weatherLine = first != null && weather != null ? arrivalWeatherLine(first, weather) : null;
    final arrivalCode = first == null || weather == null
        ? 0
        : weather.where((d) => d.date == localDate(first.arrive)).firstOrNull?.code ?? 0;

    return AppScreen(
      header: const TravelHeader(),
      children: [
        const TravelSegments(value: TravelSegment.to),
        RouteFields(
          from: _from,
          to: _festivalGate,
          onFromChange: (v) => setState(() => _from = v),
          onSwap: () => context.go('/travel/home'),
        ),
        if (tripsAsync.hasError)
          InlineNotice(
            text: trips != null
                ? 'Could not refresh journeys. Showing the last times.'
                : 'Journeys are not available right now.',
            onRetry: () => ref.invalidate(tripsProvider(_from)),
          ),
        if (trips != null && trips.isEmpty) InlineNotice(text: 'No journeys found from $_from.'),
        for (final t in trips ?? const <Trip>[]) TripCard(trip: t),
        if (weatherLine != null) WeatherNote(code: arrivalCode, text: weatherLine),
        if (weatherAsync.hasError && weather == null)
          InlineNotice(text: 'Weather is not available right now.', onRetry: () => ref.invalidate(forecastProvider)),
        ListRow(
          title: 'Pack list',
          subtitle: '${items.where((i) => i.packed).length} of ${items.length} packed',
          titleSize: 17,
          gap: 12,
          padding: const EdgeInsets.fromLTRB(12, 11, 12, 11),
          left: const IconBox(Ic.check, bg: AppColors.pink, radius: 12),
          right: const Padding(padding: EdgeInsets.only(right: 4), child: AppIcon(Ic.arrowRight, size: 24)),
          onTap: () => context.go('/packing'),
        ),
        const TravelCredit(),
      ],
    );
  }
}
