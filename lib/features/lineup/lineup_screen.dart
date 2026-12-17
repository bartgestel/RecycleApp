import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../domain/types.dart';
import '../../state/queries.dart';
import '../../ui/ui.dart';
import 'lineup_parts.dart';
import 'logic.dart';

/// Music lineup: now playing, up next and later tonight.
class LineupScreen extends ConsumerWidget {
  const LineupScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final async = ref.watch(actsProvider);
    void open(String id) => context.go('/act/$id');
    return FestivalNow(
      builder: (at) {
        final g = async.value == null ? null : groupLineup(async.value!, at);
        return AppScreen(
          header: LineupHeader(segment: LineupSegment.music, at: at),
          children: [
            if (async.isLoading && g == null) const LoadingCard(label: 'Loading the lineup'),
            if (async.hasError && g == null)
              ErrorCard(message: 'Could not load the lineup.', onRetry: () => ref.invalidate(actsProvider)),
            if (g?.now != null) NowPlayingCard(act: g!.now!, at: at, onTap: () => open(g.now!.id)),
            if (g != null && g.upNext.isNotEmpty) const SectionTitle('Up next'),
            for (final a in g?.upNext ?? const <Act>[]) LineupRow(act: a, onTap: () => open(a.id)),
            if (g != null && g.later.isNotEmpty) const SectionTitle('Later tonight'),
            for (final a in g?.later ?? const <Act>[]) LineupRow(act: a, onTap: () => open(a.id)),
            if (g != null && g.now == null && g.upNext.isEmpty && g.later.isEmpty)
              const EmptyCard(title: 'No more sets today', sub: 'See you tomorrow.'),
          ],
        );
      },
    );
  }
}
