import 'package:flutter/widgets.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../state/queries.dart';
import '../../state/repos.dart';
import 'queue/auto_sync.dart';
import 'staff_state.dart';

/// Runs the background sync for the staff queue and refreshes the data a sync changed.
class StaffSyncScope extends ConsumerStatefulWidget {
  const StaffSyncScope({super.key, required this.child});

  final Widget child;

  @override
  ConsumerState<StaffSyncScope> createState() => _StaffSyncScopeState();
}

class _StaffSyncScopeState extends ConsumerState<StaffSyncScope> {
  late final void Function() _stop;
  late final VoidCallback _off;

  @override
  void initState() {
    super.initState();
    final queue = ref.read(staffQueueProvider);
    _stop = startAutoSync(queue, ref.read(signalProvider), clock: ref.read(clockProvider));
    _off = queue.onSynced((synced) {
      if (!mounted) return;
      ref
        ..invalidate(walletProvider)
        ..invalidate(teamsProvider)
        ..invalidate(myHandInsProvider);
      for (final id in synced.map((h) => h.braceletId).toSet()) {
        ref.invalidate(braceletInfoProvider(id));
      }
    });
  }

  @override
  void dispose() {
    _stop();
    _off();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => widget.child;
}
