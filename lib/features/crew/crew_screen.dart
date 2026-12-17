import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../domain/rules.dart';
import '../../domain/time.dart';
import '../../domain/types.dart';
import '../../state/crew.dart';
import '../../state/queries.dart';
import '../../ui/ui.dart';
import '../common/big_row.dart';
import '../common/day_pill.dart';
import '../common/people.dart';

class CrewScreen extends ConsumerWidget {
  const CrewScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final me = ref.watch(meProvider).value;
    final teamsAsync = ref.watch(teamsProvider);
    final handIns = ref.watch(myHandInsProvider).value ?? const <HandIn>[];
    final quests = ref.watch(questsProvider).value ?? const <Quest>[];
    final crewAsync = ref.watch(crewLocationsProvider);
    final crew = crewAsync.value;

    final ranked = rankTeams(teamsAsync.value ?? const []);
    final myTeam = ranked.where((t) => t.id == me?.teamId).firstOrNull;
    final rank = myTeam == null ? 0 : ranked.indexOf(myTeam) + 1;
    final questsDone = quests.where((q) => q.done).length;

    return AppScreen(
      header: const Header(title: 'Crew', right: DayPill()),
      children: [
        if (teamsAsync.isLoading) const LoadingCard(label: 'Loading teams'),
        if (teamsAsync.hasError)
          ErrorCard(message: 'Team scores could not load.', onRetry: () => ref.invalidate(teamsProvider)),
        if (myTeam != null)
          AppCard(
            bg: AppColors.yellow,
            gap: 14,
            padding: const EdgeInsets.fromLTRB(14, 14, 14, 16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Row(
                  crossAxisAlignment: CrossAxisAlignment.baseline,
                  textBaseline: TextBaseline.alphabetic,
                  children: [
                    Expanded(child: Txt('Team ${myTeam.name.label}', variant: TextVariant.h2, size: 24)),
                    Txt('${ordinal(rank)} of ${ranked.length}', variant: TextVariant.bodyStrong, size: 15),
                  ],
                ),
                const SizedBox(height: 10),
                ProgressBar(value: teamProgress(myTeam), label: 'Team goal', fill: teamColor(myTeam.name)),
                const SizedBox(height: 10),
                Txt('${myTeam.bags} of ${myTeam.goal} bags · your hand-ins: ${handIns.length}', size: 15),
              ],
            ),
          ),
        if (ranked.isNotEmpty)
          AppCard(
            gap: 14,
            padding: const EdgeInsets.fromLTRB(14, 12, 14, 12),
            semanticLabel: 'Team leaderboard',
            child: Column(
              children: [
                for (final t in ranked)
                  Padding(
                    padding: const EdgeInsets.symmetric(vertical: 3),
                    child: Row(
                      children: [
                        SizedBox(
                          width: 74,
                          child: Txt(
                            'Team ${t.name.label}',
                            variant: TextVariant.small,
                            weight: t.id == myTeam?.id ? FontWeight.w700 : FontWeight.w500,
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: ProgressBar(
                            value: teamProgress(t),
                            label: 'Team ${t.name.label}',
                            fill: teamColor(t.name),
                            height: 12,
                            thin: true,
                          ),
                        ),
                        const SizedBox(width: 8),
                        SizedBox(
                          width: 36,
                          child: Txt(
                            '${(teamProgress(t) * 100).round()}%',
                            variant: TextVariant.small,
                            weight: t.id == myTeam?.id ? FontWeight.w700 : FontWeight.w500,
                            align: TextAlign.right,
                          ),
                        ),
                      ],
                    ),
                  ),
              ],
            ),
          ),
        const SectionTitle('Friends', top: 4),
        if (crew?.mine != null && crew?.myMeetPoint != null)
          BigRow(
            title: 'You',
            subtitle: 'At ${crew!.myMeetPoint!.name} · ${agoLabel(crew.mine!.at, crew.now)}',
            left: const Avatar(initial: 'Y', bg: AppColors.yellow),
            right: const Pill('Checked in', bg: AppColors.mint, fontSize: 14),
            onTap: () => context.go('/check-in'),
          ),
        for (final f in crew?.friends ?? const <Friend>[])
          () {
            final at = crew!.of(f.id);
            return BigRow(
              title: f.name,
              titleWeight: FontWeight.w700,
              subtitle: at == null
                  ? 'Not checked in'
                  : 'At ${at.meetPoint.name} · ${agoLabel(at.checkIn.at, crew.now)}',
              left: Avatar(initial: f.initial, bg: friendColor(f)),
              right: at == null
                  ? null
                  : Pill('${at.meetPoint.walkMinutes} min walk', bg: AppColors.yellow, fontSize: 14),
            );
          }(),
        if (crew != null && crew.friends.isEmpty)
          const EmptyCard(title: 'No friends yet', sub: 'Link friends at the info stand.'),
        BigRow(
          title: "Today's quests",
          subtitle: '$questsDone of ${quests.length} done',
          left: const IconBox(Ic.star, bg: AppColors.pink, radius: 12),
          right: const Padding(padding: EdgeInsets.only(right: 4), child: AppIcon(Ic.arrowRight, size: 24)),
          onTap: () => context.go('/quests'),
        ),
      ],
    );
  }
}
