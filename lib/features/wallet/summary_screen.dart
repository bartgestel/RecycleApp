import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../domain/rules.dart';
import '../../domain/types.dart';
import '../../state/queries.dart';
import '../../ui/ui.dart';
import 'format.dart';

/// Post-event recap: draw result, personal stats, team result and the festival total.
class SummaryScreen extends ConsumerWidget {
  const SummaryScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final async = ref.watch(summaryProvider);
    final data = async.value;
    return AppScreen(
      header: const Header(title: 'Thanks!', right: Pill('After the festival', fontSize: 14)),
      children: [
        if (async.hasError && data == null)
          ErrorCard(message: 'Could not load your summary.', onRetry: () => ref.invalidate(summaryProvider)),
        if (async.isLoading && data == null) const LoadingCard(label: 'Loading your summary'),
        if (data != null) ..._body(data),
      ],
    );
  }

  List<Widget> _body(FestivalSummary d) => [
        _DrawCard(summary: d),
        Padding(
          padding: const EdgeInsets.only(bottom: 12),
          child: Row(
            children: [
              Expanded(child: StatTile(value: '${d.handIns}', label: 'Hand-ins', bg: AppColors.mint)),
              const SizedBox(width: 10),
              Expanded(child: StatTile(value: '${d.tickets}', label: 'Tickets', bg: AppColors.pink)),
              const SizedBox(width: 10),
              Expanded(child: StatTile(value: '${d.munten}', label: 'Munten', bg: AppColors.orange)),
            ],
          ),
        ),
        AppCard(
          semanticLabel: 'Team ${d.teamName.label} finished ${ordinal(d.teamRank)}, ${d.teamBags} of ${d.teamGoal} bags',
          child: Row(
            children: [
              const IconBox(Ic.trophy, bg: AppColors.yellow, size: 48),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Txt('Team ${d.teamName.label} finished ${ordinal(d.teamRank)}', variant: TextVariant.h3, size: 17),
                    Txt('${d.teamBags} of ${d.teamGoal} bags', size: 13.5),
                  ],
                ),
              ),
            ],
          ),
        ),
        AppCard(
          padding: const EdgeInsets.fromLTRB(14, 14, 14, 14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Txt('Together we sorted ${formatCount(d.festivalBags)} bags', variant: TextVariant.h3, size: 17),
              const SizedBox(height: 10),
              ProgressBar(value: d.festivalBags / d.festivalGoal, label: 'Festival goal', fill: AppColors.mint, height: 16),
              const SizedBox(height: 10),
              Txt('${percent(d.festivalBags, d.festivalGoal)}% of the festival goal', size: 13.5),
            ],
          ),
        ),
      ];
}

class _DrawCard extends StatefulWidget {
  const _DrawCard({required this.summary});

  final FestivalSummary summary;

  @override
  State<_DrawCard> createState() => _DrawCardState();
}

class _DrawCardState extends State<_DrawCard> {
  var _showCode = false;

  @override
  Widget build(BuildContext context) {
    final s = widget.summary;
    final won = s.drawRewardTitle != null && s.drawCode != null;
    return AppCard(
      bg: AppColors.yellow,
      padding: const EdgeInsets.fromLTRB(16, 18, 16, 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const Txt('SUNDAY DRAW RESULT', variant: TextVariant.small, size: 13),
          const SizedBox(height: 8),
          Semantics(
            header: true,
            child: Txt(won ? 'You won ${s.drawRewardTitle}' : 'No prize this time', variant: TextVariant.h2, size: 25),
          ),
          const SizedBox(height: 8),
          Txt(won ? 'Your code is ready for the next ticket sale.' : 'Every bag you handed in still counted for your team.', size: 14),
          if (won) ...[
            const SizedBox(height: 10),
            if (_showCode)
              InkBox(
                shadow: false,
                padding: const EdgeInsets.all(12),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Txt('Your code', variant: TextVariant.small, weight: FontWeight.w500, muted: true),
                    SelectableText(s.drawCode!, style: textStyle(TextVariant.h2)),
                  ],
                ),
              )
            else
              AppButton(label: 'Get my code', height: 48, onTap: () => setState(() => _showCode = true)),
          ],
        ],
      ),
    );
  }
}
