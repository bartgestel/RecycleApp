import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../domain/time.dart';
import '../../domain/types.dart';
import '../../state/queries.dart';
import '../../state/visitor.dart';
import '../../ui/ui.dart';
import '../common/people.dart';
import 'lineup_parts.dart';
import 'logic.dart';

/// Act detail: set progress, walk time, crowd, friends going and plan actions.
class ActScreen extends ConsumerWidget {
  const ActScreen({super.key, required this.actId});

  final String actId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final async = ref.watch(actProvider(actId));
    final friends = ref.watch(friendsProvider).value ?? const <Friend>[];
    final visitor = ref.watch(visitorProvider);
    final act = async.value;

    return FestivalNow(
      builder: (at) {
        final header = Header(
          title: act?.name ?? 'Act',
          onBack: () => context.go('/lineup'),
          right: act != null && isLive(act, at) ? const Pill('LIVE', bg: AppColors.orange, fontSize: 15) : null,
        );
        if (act == null) {
          return AppScreen(
            header: header,
            children: [
              if (async.isLoading)
                const LoadingCard()
              else
                const EmptyCard(title: 'This act is not in the lineup anymore'),
            ],
          );
        }
        final going = friends.where((f) => act.friendsGoing.contains(f.id)).toList();
        final saved = visitor.savedActs.contains(act.id);
        final remind = visitor.remindActs.contains(act.id);
        final notifier = ref.read(visitorProvider.notifier);
        return AppScreen(
          header: header,
          children: [
            AppCard(
              bg: AppColors.yellow,
              padding: const EdgeInsets.fromLTRB(16, 16, 16, 16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Txt(
                    '${act.stage.label} · ${formatTime(act.start)} to ${formatTime(act.end)}',
                    variant: TextVariant.bodyStrong,
                    size: 15,
                  ),
                  const SizedBox(height: 10),
                  ProgressBar(value: setProgress(act, at), label: 'Set progress', fill: AppColors.ink, height: 14),
                  const SizedBox(height: 10),
                  Txt(setStatusLabel(act, at), size: 15),
                ],
              ),
            ),
            AppCard(
              padding: const EdgeInsets.fromLTRB(14, 14, 14, 14),
              child: Column(
                children: [
                  _Fact(icon: Ic.mapPin, label: '${act.walkMinutes} min walk from you'),
                  const SizedBox(height: 14),
                  _Fact(icon: Ic.users, label: 'Crowd: ${act.crowd.name}'),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      if (going.isNotEmpty) ...[
                        AvatarRow(size: 32, people: [for (final f in going) person(f)]),
                        const SizedBox(width: 12),
                      ],
                      Expanded(
                        child: Txt(
                          friendsGoingLabel([for (final f in going) f.name]),
                          variant: TextVariant.bodyStrong,
                          size: 15,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            ActionButton(
              icon: Ic.heart,
              label: saved ? 'Saved to my plan' : 'Save to my plan',
              bg: saved ? AppColors.pink : AppColors.white,
              selected: saved,
              onTap: () => notifier.toggleSaved(act.id),
            ),
            ActionButton(
              icon: Ic.bell,
              label: remind ? 'Reminder on' : 'Remind me before sets',
              bg: remind ? AppColors.mint : AppColors.white,
              selected: remind,
              hint: 'Get a reminder 15 minutes before the set starts',
              onTap: () => notifier.toggleRemind(act.id),
            ),
            ActionButton(
              icon: Ic.navigation2,
              label: 'Show on map',
              bg: AppColors.ink,
              block: true,
              onTap: () => context.go('/map'),
            ),
          ],
        );
      },
    );
  }
}

class _Fact extends StatelessWidget {
  const _Fact({required this.icon, required this.label});

  final IconData icon;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        AppIcon(icon, size: 24),
        const SizedBox(width: 12),
        Expanded(child: Txt(label, variant: TextVariant.bodyStrong, size: 15)),
      ],
    );
  }
}
