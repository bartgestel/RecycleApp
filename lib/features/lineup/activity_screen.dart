import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../domain/time.dart';
import '../../domain/types.dart';
import '../../state/queries.dart';
import '../../state/visitor.dart';
import '../../ui/ui.dart';
import 'lineup_parts.dart';
import 'logic.dart';

const _details = {
  ActivityKind.chess: 'Knockout, 10 min per player.',
  ActivityKind.gaming: 'Big screen, free entry.',
  ActivityKind.sport: 'Teams of five.',
};

/// Activity detail: time, your first match, bracket summary, plan and invite actions.
class ActivityScreen extends ConsumerStatefulWidget {
  const ActivityScreen({super.key, required this.activityId});

  final String activityId;

  @override
  ConsumerState<ActivityScreen> createState() => _ActivityScreenState();
}

class _ActivityScreenState extends ConsumerState<ActivityScreen> {
  var _inviteCopied = false;

  Future<void> _invite(Activity a) async {
    await Clipboard.setData(ClipboardData(text: 'Join me at ${a.title}, ${formatDayTime(a.start)} in ${a.venue}.'));
    if (mounted) setState(() => _inviteCopied = true);
  }

  @override
  Widget build(BuildContext context) {
    final id = widget.activityId;
    final async = ref.watch(activityProvider(id));
    final bracketAsync = ref.watch(bracketProvider(id));
    final planned = ref.watch(visitorProvider.select((v) => v.plannedActivities.contains(id)));
    final a = async.value;
    final badge = a == null ? null : activityStatusBadge(a);
    final header = Header(
      title: a?.title ?? 'Activity',
      onBack: () => context.go('/lineup/activities'),
      right: badge == null ? null : Pill(badge.label, bg: badgeColor(badge.tone), fontSize: 15),
    );
    if (a == null) {
      return AppScreen(
        header: header,
        children: [
          if (async.isLoading) const LoadingCard() else const EmptyCard(title: 'This activity is not planned anymore'),
        ],
      );
    }
    final left = spotsLeft(a);
    final places = left == 1 ? '1 place left' : '$left places left';
    final bracket = bracketAsync.value;

    return AppScreen(
      header: header,
      children: [
        AppCard(
          bg: AppColors.yellow,
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Txt('${formatDayTime(a.start)} · ${a.venue}', variant: TextVariant.h2, size: 23),
              const SizedBox(height: 6),
              Txt('${a.capacity} players, $places. ${_details[a.kind]}', size: 14),
            ],
          ),
        ),
        if (bracket?.firstMatch != null) _FirstMatchCard(match: bracket!.firstMatch!),
        if (bracket != null) _BracketCard(bracket: bracket),
        if (bracketAsync.hasError)
          ErrorCard(message: 'Bracket not available right now.', onRetry: () => ref.invalidate(bracketProvider(id))),
        ActionButton(
          icon: Ic.heart,
          label: planned ? 'In my plan' : 'Add to my plan',
          bg: planned ? AppColors.pink : AppColors.ink,
          selected: planned,
          onTap: () => ref.read(visitorProvider.notifier).togglePlanned(id),
        ),
        ActionButton(
          icon: Ic.users,
          label: _inviteCopied ? 'Invite copied' : 'Invite a friend',
          onTap: () => _invite(a),
        ),
      ],
    );
  }
}

class _FirstMatchCard extends StatelessWidget {
  const _FirstMatchCard({required this.match});

  final FirstMatch match;

  @override
  Widget build(BuildContext context) {
    return AppCard(
      padding: const EdgeInsets.fromLTRB(16, 12, 14, 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Row(
            children: [
              Expanded(
                child: Txt('YOUR FIRST MATCH', variant: TextVariant.small, size: 13, weight: FontWeight.w500),
              ),
              Pill('Registered', bg: AppColors.mint, fontSize: 14),
            ],
          ),
          const SizedBox(height: 6),
          Txt('You vs ${match.opponent}', variant: TextVariant.h2, size: 22),
          const SizedBox(height: 8),
          Txt('${match.round} · board ${match.board} · ${formatTime(match.start)}', size: 14),
        ],
      ),
    );
  }
}

class _BracketCard extends StatelessWidget {
  const _BracketCard({required this.bracket});

  final Bracket bracket;

  @override
  Widget build(BuildContext context) {
    return AppCard(
      padding: const EdgeInsets.fromLTRB(16, 14, 14, 14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const SectionTitle('Bracket'),
          for (final r in bracket.rounds)
            Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Txt(r.name, variant: TextVariant.bodyStrong, size: 15),
                  Txt('${matchesLabel(r.matches)} · ${formatTime(r.start)}', size: 15),
                ],
              ),
            ),
          const Txt('Brackets and results via Challonge', variant: TextVariant.tiny),
        ],
      ),
    );
  }
}
