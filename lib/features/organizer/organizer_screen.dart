import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../domain/rules.dart';
import '../../domain/time.dart';
import '../../domain/types.dart';
import '../../state/queries.dart';
import '../../ui/ui.dart';
import '../common/people.dart';
import '../wallet/format.dart';
import 'organizer_data.dart';

final organizerRepoProvider = Provider<OrganizerRepo>((ref) => MockOrganizerRepo());
final overviewProvider = FutureProvider<FestivalOverview>((ref) => ref.watch(organizerRepoProvider).overview());

/// Copies the CSV report so it can be pasted in a mail or a sheet.
typedef ReportExporter = Future<void> Function(String csv);
final reportExporterProvider = Provider<ReportExporter>(
  (ref) =>
      (csv) => Clipboard.setData(ClipboardData(text: csv)),
);

class OrganizerScreen extends ConsumerStatefulWidget {
  const OrganizerScreen({super.key});

  @override
  ConsumerState<OrganizerScreen> createState() => _OrganizerScreenState();
}

class _OrganizerScreenState extends ConsumerState<OrganizerScreen> {
  String? _note;

  Future<void> _export(FestivalOverview o, List<Team> teams) async {
    try {
      await ref.read(reportExporterProvider)(buildReportCsv(o, teams));
      if (mounted) setState(() => _note = 'Report copied as CSV. Paste it in a mail or a sheet.');
    } on Object {
      if (mounted) setState(() => _note = 'Could not export the report. Try again.');
    }
  }

  @override
  Widget build(BuildContext context) {
    final overview = ref.watch(overviewProvider);
    final teams = ref.watch(teamsProvider).value ?? const <Team>[];
    final o = overview.value;
    final progress = o == null ? 0.0 : festivalProgress(o);
    String count(ItemType t) => o == null ? '...' : formatCount(o.totals[t] ?? 0);
    return AppScreen(
      // No back button, as in the design. A long press on the title opens the dev menu.
      header: Header(
        title: 'Overview',
        onTitleLongPress: () => context.go('/dev'),
        right: const Pill('Organizer', fontSize: 14),
      ),
      children: [
        if (overview.hasError) const ErrorCard(message: 'Could not load the overview. Try again later.'),
        AppCard(
          bg: AppColors.yellow,
          padding: const EdgeInsets.fromLTRB(16, 14, 16, 14),
          semanticLabel: o == null
              ? null
              : '${formatCount(totalBags(o))} bags sorted today, ${(progress * 100).round()}% of the goal',
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Txt('BAGS SORTED TODAY', variant: TextVariant.small, weight: FontWeight.w800),
              Txt(o == null ? '...' : formatCount(totalBags(o)), variant: TextVariant.hero, size: 44),
              const SizedBox(height: 6),
              ProgressBar(value: progress, label: 'Festival goal', fill: AppColors.ink, height: 16),
              const SizedBox(height: 8),
              Txt(
                '${(progress * 100).round()}% of the ${formatCount(Rules.festivalGoal)} goal'
                '${o == null ? '' : ' · updated ${formatTime(o.updatedAt)}'}',
                variant: TextVariant.bodyStrong,
                size: 15,
              ),
            ],
          ),
        ),
        _TeamBars(teams: teams),
        Padding(
          padding: const EdgeInsets.only(bottom: 12),
          child: Row(
            children: [
              Expanded(
                child: _Stat(value: count(ItemType.trashBag), label: 'Trash bags', bg: AppColors.mint),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: _Stat(value: count(ItemType.canBag), label: 'Can bags', bg: AppColors.pink),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: _Stat(value: count(ItemType.ashtray), label: 'Ashtrays', bg: AppColors.orange),
              ),
            ],
          ),
        ),
        AppCard(
          padding: const EdgeInsets.fromLTRB(14, 12, 14, 12),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Semantics(header: true, child: const Txt('Busiest stations', variant: TextVariant.h3, size: 17)),
              for (final s in o?.busiest ?? const <StationTotal>[])
                Padding(
                  padding: const EdgeInsets.only(top: 8),
                  child: MergeSemantics(
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Txt(s.name, variant: TextVariant.bodyStrong, size: 15),
                        Txt(
                          formatCount(s.count),
                          variant: TextVariant.bodyStrong,
                          size: 15,
                          semanticsLabel: '${s.count} hand-ins',
                        ),
                      ],
                    ),
                  ),
                ),
            ],
          ),
        ),
        Align(
          alignment: Alignment.centerLeft,
          child: AppButton(
            label: 'Export report',
            icon: Ic.arrowRight,
            height: 52,
            enabled: o != null,
            expand: false,
            onTap: o == null ? null : () => _export(o, teams),
          ),
        ),
        if (_note != null)
          Padding(
            padding: const EdgeInsets.only(top: 10),
            child: Semantics(liveRegion: true, child: Txt(_note!, variant: TextVariant.small)),
          ),
      ],
    );
  }
}

class _Stat extends StatelessWidget {
  const _Stat({required this.value, required this.label, required this.bg});
  final String value;
  final String label;
  final Color bg;

  @override
  Widget build(BuildContext context) => AppCard(
    bg: bg,
    gap: 0,
    padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 8),
    semanticLabel: '$value $label',
    child: ExcludeSemantics(
      child: Column(
        children: [
          Txt(value, variant: TextVariant.stat, size: 24),
          const SizedBox(height: 2),
          Txt(label, variant: TextVariant.tiny, maxLines: 1),
        ],
      ),
    ),
  );
}

class _TeamBars extends StatelessWidget {
  const _TeamBars({required this.teams});
  final List<Team> teams;

  @override
  Widget build(BuildContext context) => AppCard(
    padding: const EdgeInsets.fromLTRB(14, 12, 14, 12),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Semantics(header: true, child: const Txt('Teams', variant: TextVariant.h3, size: 17)),
        for (final t in rankTeams(teams))
          Padding(
            padding: const EdgeInsets.only(top: 8),
            child: Row(
              children: [
                SizedBox(width: 84, child: Txt('Team ${t.name.label}', variant: TextVariant.small, maxLines: 1)),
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
                  width: 38,
                  child: ExcludeSemantics(
                    child: Txt(
                      '${(teamProgress(t) * 100).round()}%',
                      variant: TextVariant.small,
                      align: TextAlign.right,
                    ),
                  ),
                ),
              ],
            ),
          ),
      ],
    ),
  );
}
