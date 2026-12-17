import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../domain/labels.dart';
import '../../domain/rules.dart';
import '../../domain/types.dart';
import '../../state/actions.dart';
import '../../state/queries.dart';
import '../../state/visitor.dart';
import '../../ui/ui.dart';

const _items = [
  (ItemType.trashBag, Ic.shoppingBag, AppColors.mint),
  (ItemType.canBag, Ic.refreshCw, AppColors.orange),
  (ItemType.ashtray, Ic.flag, AppColors.pink),
];

const _steps = ['Hand in your full bag', 'Tap your bracelet', 'Take a fresh one'];

class StationScreen extends ConsumerStatefulWidget {
  const StationScreen({super.key, required this.stationId});

  final String stationId;

  @override
  ConsumerState<StationScreen> createState() => _StationScreenState();
}

class _StationScreenState extends ConsumerState<StationScreen> {
  var _reading = false;
  var _failed = false;

  Future<void> _tap() async {
    setState(() {
      _reading = true;
      _failed = false;
    });
    try {
      final h = await handInAtStation(ref, widget.stationId);
      if (mounted) context.go('/hand-in?id=${h.id}');
    } on Object {
      if (mounted) setState(() => _failed = true);
    } finally {
      if (mounted) setState(() => _reading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final async = ref.watch(stationProvider(widget.stationId));
    final s = async.value;
    return AppScreen(
      header: Header(
        title: s?.shortName ?? 'Station',
        onBack: () => context.go('/map'),
        right: s == null
            ? null
            : Pill(s.open ? 'Open' : 'Closed', bg: s.open ? AppColors.mint : AppColors.grey, fontSize: 16),
      ),
      children: [
        if (async.isLoading) const LoadingCard(label: 'Loading station'),
        if (async.hasError)
          ErrorCard(
            message: 'This station could not load.',
            onRetry: () => ref.invalidate(stationProvider(widget.stationId)),
          ),
        if (async.hasValue && s == null) const ErrorCard(message: 'This station does not exist.'),
        if (s != null) ...[
          AppCard(
            bg: s.open ? AppColors.mint : AppColors.grey,
            padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 14),
            child: Row(
              children: [
                const AppIcon(Ic.clock, size: 26),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Txt(queueLabel(s), variant: TextVariant.h3),
                      Txt(
                        '${s.open ? 'Open until ${s.closesAt}' : 'Closed since ${s.closesAt}'} · ${s.walkMinutes} min walk',
                        variant: TextVariant.body,
                        size: 15,
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          AppCard(
            padding: const EdgeInsets.fromLTRB(14, 12, 14, 12),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Semantics(header: true, child: const Txt('What you can hand in', variant: TextVariant.h3)),
                for (final (item, icon, bg) in _items)
                  Padding(
                    padding: const EdgeInsets.only(top: 10),
                    child: Row(
                      children: [
                        IconBox(icon, bg: bg, size: 40, iconSize: 20),
                        const SizedBox(width: 10),
                        Expanded(child: Txt(itemLabels[item]!.long, variant: TextVariant.bodyStrong, size: 15)),
                        Pill(rewardLabel(rewardFor(item)), bg: AppColors.yellow, fontSize: 14),
                      ],
                    ),
                  ),
              ],
            ),
          ),
          AppCard(
            child: Column(
              children: [
                for (var i = 0; i < _steps.length; i++)
                  Padding(
                    padding: EdgeInsets.only(top: i == 0 ? 0 : 10),
                    child: Row(
                      children: [
                        Container(
                          width: 32,
                          height: 32,
                          alignment: Alignment.center,
                          decoration: BoxDecoration(
                            color: AppColors.yellow,
                            shape: BoxShape.circle,
                            border: Border.all(color: Borders.color, width: Borders.width),
                          ),
                          child: Txt('${i + 1}', variant: TextVariant.bodyStrong, size: 15, height: 1),
                        ),
                        const SizedBox(width: 12),
                        Expanded(child: Txt(_steps[i], variant: TextVariant.bodyStrong, size: 15)),
                      ],
                    ),
                  ),
              ],
            ),
          ),
          AppButton(
            label: 'Show route',
            icon: Ic.navigation2,
            onTap: () {
              ref.read(routeToProvider.notifier).set(s.id);
              context.go('/map');
            },
          ),
          const SizedBox(height: 10),
          AppButton(
            label: _reading ? 'Hold your bracelet near the phone' : 'I am here, tap bracelet',
            variant: ButtonVariant.accent,
            icon: Glyphs.nfc,
            enabled: !_reading && s.open,
            onTap: _tap,
          ),
          if (_failed)
            Padding(
              padding: const EdgeInsets.only(top: 12),
              child: ErrorCard(message: 'The bracelet could not be read. Try again.', onRetry: _tap),
            ),
        ],
      ],
    );
  }
}
