import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../domain/rules.dart';
import '../../domain/types.dart';
import '../../state/queries.dart';
import '../../ui/ui.dart';
import '../common/big_row.dart';
import '../common/day_pill.dart';

(IconData, Color) _look(Quest q) {
  if (q.done) return (Ic.check, AppColors.mint);
  if (q.reward != null && q.reward!.munten > 0) return (Ic.droplet, AppColors.orange);
  if (q.id == 'q3') return (Ic.chessPawn, AppColors.pink);
  return (Ic.shoppingBag, AppColors.mint);
}

class QuestsScreen extends ConsumerWidget {
  const QuestsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final async = ref.watch(questsProvider);
    final list = async.value ?? const <Quest>[];
    final done = list.where((q) => q.done).length;
    final sorted = [...list]..sort((a, b) => (a.done ? 1 : 0).compareTo(b.done ? 1 : 0));

    return AppScreen(
      header: Header(title: 'Quests', onBack: () => context.go('/crew'), right: const DayPill(shadow: false)),
      children: [
        if (async.isLoading) const LoadingCard(label: 'Loading quests'),
        if (async.hasError) ErrorCard(message: 'Quests could not load.', onRetry: () => ref.invalidate(questsProvider)),
        if (list.isNotEmpty)
          Semantics(
            label: 'Quests done',
            value: '$done of ${list.length}',
            excludeSemantics: true,
            child: Padding(
              padding: const EdgeInsets.only(bottom: 14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Txt('$done of ${list.length} quests done', variant: TextVariant.bodyStrong, size: 15),
                  const SizedBox(height: 6),
                  Row(
                    children: [
                      for (var i = 0; i < list.length; i++) ...[
                        if (i > 0) const SizedBox(width: 6),
                        Expanded(
                          child: Container(
                            height: 14,
                            decoration: BoxDecoration(
                              color: i < done ? AppColors.mint : AppColors.white,
                              borderRadius: BorderRadius.circular(8),
                              border: Border.all(color: Borders.color, width: Borders.width),
                            ),
                          ),
                        ),
                      ],
                    ],
                  ),
                ],
              ),
            ),
          ),
        for (final q in sorted)
          () {
            final (icon, bg) = _look(q);
            return BigRow(
              title: q.title,
              subtitle: q.sub ?? '${q.progress} of ${q.target} done',
              left: IconBox(icon, bg: bg, radius: 12),
              right: q.done
                  ? const Pill('Done', bg: AppColors.mint, fontSize: 14)
                  : q.reward == null
                      ? null
                      : Pill(rewardLabel(q.reward!), bg: AppColors.yellow, fontSize: 14),
            );
          }(),
      ],
    );
  }
}
