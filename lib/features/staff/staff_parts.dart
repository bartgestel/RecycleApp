import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../domain/rules.dart';
import '../../domain/time.dart';
import '../../domain/types.dart';
import '../../ui/ui.dart';
import 'queue/connectivity.dart';
import 'queue/hand_in_queue.dart';
import 'staff_state.dart';

/// Dark staff header with the station name and the Online / Offline pill. In demo mode the pill
/// is a switch that simulates losing signal.
class StaffHeader extends ConsumerWidget {
  const StaffHeader({super.key, required this.title});

  final String title;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final signal = ref.watch(signalProvider);
    return ColoredBox(
      color: AppColors.ink,
      child: SafeArea(
        bottom: false,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(Spacing.screenX, 22, Spacing.screenX, 18),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Txt('STAFF MODE', variant: TextVariant.tiny, size: 13, color: AppColors.yellow),
                    Semantics(
                      header: true,
                      child: Txt(title, variant: TextVariant.h2, size: 24, color: AppColors.white),
                    ),
                  ],
                ),
              ),
              ValueListenableBuilder<bool>(
                valueListenable: signal,
                builder: (context, online, _) {
                  final pill = Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 3),
                    decoration: BoxDecoration(
                      color: online ? AppColors.mint : AppColors.pink,
                      borderRadius: BorderRadius.circular(Radii.pill),
                    ),
                    child: Txt(
                      online ? 'Online' : 'Offline',
                      variant: TextVariant.bodyStrong,
                      size: 15,
                      color: online ? AppColors.ink : AppColors.white,
                    ),
                  );
                  if (!staffDemoMode || signal is! AppSignal) {
                    return Semantics(label: online ? 'Online' : 'Offline, no signal', child: pill);
                  }
                  return Semantics(
                    toggled: !online,
                    label: 'Simulate no signal',
                    hint: 'Demo only. Turns the signal off or on for this phone',
                    excludeSemantics: true,
                    child: GestureDetector(
                      behavior: HitTestBehavior.opaque,
                      onTap: signal.toggleSimulatedOffline,
                      child: ConstrainedBox(
                        constraints: const BoxConstraints(minHeight: 44),
                        child: Center(child: pill),
                      ),
                    ),
                  );
                },
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// Body for a staff screen: dark header and the light blue scroll area.
class StaffScreen extends StatelessWidget {
  const StaffScreen({super.key, required this.title, required this.children});

  final String title;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    return ColoredBox(
      color: AppColors.bg,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          StaffHeader(title: title),
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.fromLTRB(Spacing.screenX, 16, Spacing.screenX, 24),
              child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: children),
            ),
          ),
        ],
      ),
    );
  }
}

/// Rebuilds with the queue and the signal state.
class QueueBuilder extends ConsumerWidget {
  const QueueBuilder({super.key, required this.builder});

  final Widget Function(QueueSnapshot queue, bool online) builder;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final queue = ref.watch(staffQueueProvider);
    final signal = ref.watch(signalProvider);
    return ListenableBuilder(
      listenable: Listenable.merge([queue, signal]),
      builder: (context, _) => builder(queue.snapshot, signal.value),
    );
  }
}

const _itemIcons = {ItemType.trashBag: Ic.shoppingBag, ItemType.canBag: Ic.refreshCw, ItemType.ashtray: Ic.flag};

/// Three big buttons: what the visitor handed in.
class ItemChoice extends StatelessWidget {
  const ItemChoice({super.key, required this.value, required this.onChange});

  final ItemType value;
  final ValueChanged<ItemType> onChange;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: Row(
        children: [
          for (final item in ItemType.values) ...[
            if (item != ItemType.trashBag) const SizedBox(width: 10),
            Expanded(
              child: Semantics(
                inMutuallyExclusiveGroup: true,
                checked: item == value,
                label: itemLabels[item]!.staff,
                excludeSemantics: true,
                child: PressableScale(
                  onTap: () => onChange(item),
                  button: false,
                  child: InkBox(
                    bg: item == value ? AppColors.yellow : AppColors.white,
                    shadow: item == value,
                    padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 6),
                    child: SizedBox(
                      height: 88,
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          AppIcon(_itemIcons[item]!, size: 34),
                          const SizedBox(height: 8),
                          Txt(
                            itemLabels[item]!.staff,
                            variant: TextVariant.bodyStrong,
                            size: 16,
                            align: TextAlign.center,
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}

({String title, String sub}) syncStatus(QueueSnapshot q, bool online) {
  final waiting = '${q.pending} hand-in${q.pending == 1 ? '' : 's'} waiting';
  if (q.syncing) return (title: waiting, sub: 'Syncing now');
  if (!online) {
    return (
      title: q.pending > 0 ? waiting : 'All hand-ins synced',
      sub: q.offlineSince != null ? 'No signal since ${formatTime(q.offlineSince!)}' : 'No signal',
    );
  }
  if (q.pending > 0) {
    return (title: waiting, sub: q.lastError != null ? 'Sync failed, trying again soon' : 'Sending now');
  }
  return (
    title: 'All hand-ins synced',
    sub: q.lastSyncAt != null ? 'Last sync ${formatTime(q.lastSyncAt!)}' : 'Online',
  );
}

/// Queue status with a manual Sync button that runs the same sync as the background job.
class SyncCard extends StatelessWidget {
  const SyncCard({super.key, required this.queue, required this.online, required this.onSync});

  final QueueSnapshot queue;
  final bool online;
  final VoidCallback onSync;

  @override
  Widget build(BuildContext context) {
    final s = syncStatus(queue, online);
    final bg = queue.pending > 0 ? AppColors.pink : AppColors.mint;
    return AppCard(
      bg: bg,
      semanticLabel: '${s.title}. ${s.sub}',
      padding: const EdgeInsets.fromLTRB(14, 12, 14, 12),
      child: Row(
        children: [
          IconBox(Ic.refreshCw, bg: bg, size: 48),
          const SizedBox(width: 12),
          Expanded(
            child: Semantics(
              liveRegion: true,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Txt(s.title, variant: TextVariant.h3, size: 17),
                  const SizedBox(height: 2),
                  Txt(s.sub, size: 14),
                ],
              ),
            ),
          ),
          const SizedBox(width: 12),
          SizedBox(
            width: 68,
            child: AppButton(
              label: queue.syncing ? 'Syncing' : 'Sync',
              variant: ButtonVariant.secondary,
              height: 44,
              fontSize: 17,
              enabled: !queue.syncing && queue.pending > 0,
              onTap: onSync,
            ),
          ),
        ],
      ),
    );
  }
}

/// The last hand-ins confirmed on this phone, newest first, with dashed separators.
class ScanList extends StatelessWidget {
  const ScanList({super.key, required this.items});

  final List<HandIn> items;

  @override
  Widget build(BuildContext context) {
    return AppCard(
      semanticLabel: 'Last scans',
      padding: const EdgeInsets.fromLTRB(14, 10, 14, 10),
      child: items.isEmpty
          ? const Padding(padding: EdgeInsets.symmetric(vertical: 6), child: Txt('No hand-ins on this phone yet.'))
          : Column(
              children: [
                for (final h in items)
                  Semantics(
                    label:
                        '${formatTime(h.at)}, bracelet ${h.braceletId}, ${itemLabels[h.item]!.staff}'
                        '${h.synced ? '' : ', waiting to sync'}',
                    excludeSemantics: true,
                    child: Column(
                      children: [
                        Padding(
                          padding: const EdgeInsets.symmetric(vertical: 6),
                          child: Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Txt('${formatTime(h.at)} · ${h.braceletId}', variant: TextVariant.bodyStrong, size: 15),
                              Txt(itemLabels[h.item]!.staff, size: 15),
                            ],
                          ),
                        ),
                        const _DashedLine(),
                      ],
                    ),
                  ),
              ],
            ),
    );
  }
}

class _DashedLine extends StatelessWidget {
  const _DashedLine();

  @override
  Widget build(BuildContext context) => const SizedBox(
    height: 2,
    width: double.infinity,
    child: CustomPaint(painter: _DashPainter()),
  );
}

class _DashPainter extends CustomPainter {
  const _DashPainter();

  @override
  void paint(Canvas canvas, Size size) {
    final p = Paint()
      ..color = AppColors.ink
      ..strokeWidth = 2;
    for (double x = 0; x < size.width; x += 12) {
      canvas.drawLine(Offset(x, 1), Offset((x + 7).clamp(0, size.width), 1), p);
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
