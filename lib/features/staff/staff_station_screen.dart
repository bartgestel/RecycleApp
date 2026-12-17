import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../domain/types.dart';
import '../../state/queries.dart';
import '../../ui/ui.dart';
import '../wallet/format.dart';
import 'data/staff_repo.dart';
import 'queue/demo_seed.dart';
import 'staff_parts.dart';
import 'staff_state.dart';

class StaffStationScreen extends ConsumerStatefulWidget {
  const StaffStationScreen({super.key});

  @override
  ConsumerState<StaffStationScreen> createState() => _StaffStationScreenState();
}

class _StaffStationScreenState extends ConsumerState<StaffStationScreen> {
  var _requesting = false;
  var _pickupFailed = false;

  Future<void> _requestPickup() async {
    setState(() {
      _requesting = true;
      _pickupFailed = false;
    });
    try {
      await ref.read(staffRepoProvider).requestPickup(staffStationId);
      ref.invalidate(stationStatusProvider);
    } on Object {
      if (mounted) setState(() => _pickupFailed = true);
    } finally {
      if (mounted) setState(() => _requesting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final station = ref.watch(stationProvider(staffStationId)).value;
    final status = ref.watch(stationStatusProvider).value;
    final queue = ref.watch(staffQueueProvider);
    return StaffScreen(
      title: station?.name ?? 'Station',
      children: [
        QueueBuilder(
          builder: (q, online) {
            final view = status == null ? null : stationView(status, q.items);
            final pct = view == null ? 0 : (view.stackLevel * 100).round();
            final requested = status?.pickupRequested ?? false;
            String count(ItemType t) => view == null ? '...' : formatCount(view.counts[t]!);
            return Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: Row(
                    children: [
                      Expanded(
                        child: StatTile(value: count(ItemType.trashBag), label: 'Trash bags', bg: AppColors.yellow),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: StatTile(value: count(ItemType.canBag), label: 'Can bags', bg: AppColors.mint),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: StatTile(value: count(ItemType.ashtray), label: 'Ashtrays', bg: AppColors.pink),
                      ),
                    ],
                  ),
                ),
                AppCard(
                  padding: const EdgeInsets.fromLTRB(14, 14, 14, 14),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Txt('Full bags stack', variant: TextVariant.h3, size: 17),
                          Txt('$pct% full', variant: TextVariant.h3, size: 17),
                        ],
                      ),
                      const SizedBox(height: 10),
                      ProgressBar(value: view?.stackLevel ?? 0, label: 'Stack level', fill: AppColors.orange),
                      const SizedBox(height: 10),
                      AppButton(
                        label: requested ? 'Pickup requested' : 'Request pickup',
                        icon: requested ? Ic.check : Ic.trash2,
                        variant: requested ? ButtonVariant.secondary : ButtonVariant.primary,
                        height: 48,
                        enabled: !requested && !_requesting,
                        onTap: _requestPickup,
                      ),
                      if (_pickupFailed) ...[
                        const SizedBox(height: 8),
                        const Txt('Could not request a pickup. Try again.', variant: TextVariant.small),
                      ],
                    ],
                  ),
                ),
                SyncCard(queue: q, online: online, onSync: queue.sync),
                ScanList(items: view?.recent ?? const []),
              ],
            );
          },
        ),
      ],
    );
  }
}
