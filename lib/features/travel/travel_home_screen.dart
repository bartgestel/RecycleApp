import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../domain/time.dart';
import '../../domain/types.dart';
import '../../state/queries.dart';
import '../../state/repos.dart';
import '../../state/visitor.dart';
import '../../ui/ui.dart';
import 'logic.dart';
import 'travel_parts.dart';

/// How often departures refresh while this screen is open.
const departuresRefresh = Duration(seconds: 30);

class TravelHomeScreen extends ConsumerStatefulWidget {
  const TravelHomeScreen({super.key});

  @override
  ConsumerState<TravelHomeScreen> createState() => _TravelHomeScreenState();
}

class _TravelHomeScreenState extends ConsumerState<TravelHomeScreen> {
  late final Timer _timer;

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(departuresRefresh, (_) => ref.invalidate(departuresProvider));
  }

  @override
  void dispose() {
    _timer.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final depAsync = ref.watch(departuresProvider);
    final weather = ref.watch(forecastProvider).value;
    final reminder = ref.watch(visitorProvider).homeReminder;
    final now = homeNow(ref.watch(clockProvider)());
    final departures = depAsync.value;
    final plan = departures == null ? null : leavePlan(departures, now);
    final upcoming = (departures ?? const []).where((d) => !expectedTime(d).isBefore(now)).toList();
    final forecast = weather == null ? null : homeForecastNote(weather, localDate(now));
    final remindAt = plan == null ? '' : formatTime(plan.remindAt);

    return AppScreen(
      header: const TravelHeader(),
      children: [
        const TravelSegments(value: TravelSegment.home),
        if (plan != null) ...[
          AppCard(
            bg: AppColors.yellow,
            semanticLabel: 'Leave in ${durationLabel(plan.leaveInMin)}. ${plan.summary}',
            padding: const EdgeInsets.fromLTRB(16, 16, 16, 16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Txt(
                  plan.first.source == TransitSource.festival ? 'LEAVE FOR THE SHUTTLE IN' : 'LEAVE IN',
                  variant: TextVariant.small,
                  size: 13,
                ),
                const SizedBox(height: 4),
                Txt(durationLabel(plan.leaveInMin), variant: TextVariant.hero, size: 40),
                const SizedBox(height: 4),
                Txt(plan.summary, size: 14),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.only(bottom: 14),
            child: Align(
              alignment: Alignment.centerLeft,
              child: IntrinsicWidth(
                child: AppButton(
                  label: reminder ? 'Reminder set for $remindAt' : 'Remind me at $remindAt',
                  icon: reminder ? Ic.bellRing : Ic.bell,
                  fontSize: 17,
                  onTap: () => ref.read(visitorProvider.notifier).setHomeReminder(!reminder),
                ),
              ),
            ),
          ),
        ],
        if (depAsync.hasError)
          InlineNotice(
            text: departures != null
                ? 'Could not refresh departures. Showing the last times.'
                : 'Departures are not available right now.',
            onRetry: () => ref.invalidate(departuresProvider),
          ),
        if (departures != null && upcoming.isEmpty) const InlineNotice(text: 'No more departures tonight.'),
        for (final d in upcoming) DepartureRow(departure: d),
        if (forecast != null) WeatherNote(code: forecast.code, text: homeForecastText(forecast)),
        const TravelCredit(),
      ],
    );
  }
}
