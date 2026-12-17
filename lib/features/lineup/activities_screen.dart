import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../domain/time.dart';
import '../../domain/types.dart';
import '../../state/queries.dart';
import '../../ui/ui.dart';
import 'lineup_parts.dart';
import 'logic.dart';

const _look = {
  ActivityKind.chess: (Ic.chessPawn, AppColors.pink),
  ActivityKind.gaming: (Ic.gamepad2, AppColors.mint),
  ActivityKind.sport: (Ic.navigation2, AppColors.orange),
};

/// Side activities: tournaments and games with spots left and status.
class ActivitiesScreen extends ConsumerWidget {
  const ActivitiesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final async = ref.watch(activitiesProvider);
    final list = async.value;
    return FestivalNow(
      builder: (at) => AppScreen(
        header: LineupHeader(segment: LineupSegment.activities, at: at),
        children: [
          if (async.isLoading && list == null) const LoadingCard(label: 'Loading activities'),
          if (async.hasError && list == null)
            ErrorCard(message: 'Could not load activities.', onRetry: () => ref.invalidate(activitiesProvider)),
          if (list != null && list.isEmpty) const EmptyCard(title: 'No activities planned yet'),
          for (final a in list ?? const <Activity>[])
            ActivityCard(activity: a, onTap: () => context.go('/activity/${a.id}')),
        ],
      ),
    );
  }
}

/// Tournament or game: icon, title, where and when, status pill and a short blurb.
class ActivityCard extends StatelessWidget {
  const ActivityCard({super.key, required this.activity, this.onTap});

  final Activity activity;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final (icon, bg) = _look[activity.kind]!;
    final badge = activityBadge(activity);
    final when = '${activity.venue} · ${formatDayTime(activity.start)}';
    return AppCard(
      onTap: onTap,
      semanticLabel: '${activity.title}, $when, ${badge.label}. ${activity.blurb}',
      padding: const EdgeInsets.fromLTRB(16, 14, 16, 14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              IconBox(icon, bg: bg, size: 48),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Txt(activity.title, variant: TextVariant.h2, size: 20),
                    Txt(when, variant: TextVariant.small, size: 14),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              Pill(badge.label, bg: badgeColor(badge.tone), fontSize: 14),
            ],
          ),
          const SizedBox(height: 10),
          Txt(activity.blurb, size: 15),
        ],
      ),
    );
  }
}
