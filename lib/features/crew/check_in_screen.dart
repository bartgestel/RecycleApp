import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../state/actions.dart';
import '../../state/crew.dart';
import '../../ui/ui.dart';
import '../common/people.dart';

class CheckInScreen extends ConsumerStatefulWidget {
  const CheckInScreen({super.key});

  @override
  ConsumerState<CheckInScreen> createState() => _CheckInScreenState();
}

class _CheckInScreenState extends ConsumerState<CheckInScreen> {
  String? _picked;
  var _busy = false;
  var _failed = false;

  Future<void> _confirm(String meetPointId) async {
    setState(() {
      _busy = true;
      _failed = false;
    });
    try {
      await checkInAt(ref, meetPointId);
      if (mounted) context.go('/crew');
    } on Object {
      if (mounted) setState(() => _failed = true);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final async = ref.watch(crewLocationsProvider);
    final crew = async.value;
    final meetPoints = crew?.meetPoints ?? const [];
    final selectedId = _picked ?? crew?.mine?.meetPointId ?? meetPoints.firstOrNull?.id;
    final selected = meetPoints.where((m) => m.id == selectedId).firstOrNull;

    return AppScreen(
      header: Header(title: 'Check in', onBack: () => context.go('/map')),
      children: [
        const Padding(
          padding: EdgeInsets.only(bottom: 14),
          child: Txt('Pick a meet point. Your crew sees it for 2 hours. This is not live location.', size: 15),
        ),
        if (async.isLoading) const LoadingCard(label: 'Loading meet points'),
        if (async.hasError) const ErrorCard(message: 'Meet points could not load.'),
        for (final m in meetPoints)
          () {
            final isSelected = m.id == selectedId;
            final here = crew!.at(m.id);
            final names = here.map((f) => f.friend.name).join(' and ');
            return Semantics(
              inMutuallyExclusiveGroup: true,
              checked: isSelected,
              label: '${m.name}${names.isEmpty ? '' : ', $names is here'}',
              excludeSemantics: true,
              child: PressableScale(
                onTap: () => setState(() => _picked = m.id),
                button: false,
                child: AppCard(
                  bg: isSelected ? AppColors.yellow : AppColors.white,
                  padding: const EdgeInsets.all(12),
                  child: Row(
                    children: [
                      const IconBox(Ic.flag, bg: AppColors.pink, size: 48, iconSize: 24),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Txt(m.name, variant: TextVariant.h2, size: 20),
                            const SizedBox(height: 2),
                            if (here.isEmpty)
                              Txt(
                                '${m.walkMinutes} min walk',
                                variant: TextVariant.small,
                                weight: FontWeight.w500,
                                muted: true,
                              )
                            else
                              for (final f in here)
                                Row(
                                  children: [
                                    Avatar(initial: f.friend.initial, bg: friendColor(f.friend), size: 24),
                                    const SizedBox(width: 6),
                                    Txt('${f.friend.name} is here', variant: TextVariant.small, size: 14),
                                  ],
                                ),
                          ],
                        ),
                      ),
                      Container(
                        width: 32,
                        height: 32,
                        alignment: Alignment.center,
                        decoration: BoxDecoration(
                          color: isSelected ? AppColors.ink : AppColors.white,
                          shape: BoxShape.circle,
                          border: Border.all(color: Borders.color, width: Borders.width),
                        ),
                        child: isSelected ? const AppIcon(Ic.check, size: 16, color: AppColors.white) : null,
                      ),
                    ],
                  ),
                ),
              ),
            );
          }(),
        if (selected != null) ...[
          const SizedBox(height: 6),
          AppButton(
            label: _busy ? 'Checking in' : 'Check in at ${selected.name}',
            icon: Ic.flag,
            enabled: !_busy,
            onTap: () => _confirm(selected.id),
          ),
          const SizedBox(height: 10),
        ],
        if (_failed && selected != null)
          ErrorCard(message: 'Check in failed. Try again.', onRetry: () => _confirm(selected.id)),
        if (crew?.mine != null)
          AppButton(label: 'Check out', variant: ButtonVariant.secondary, height: 44, onTap: () => checkOut(ref))
        else
          const Padding(
            padding: EdgeInsets.only(top: 6),
            child: Txt('You can check out any time', variant: TextVariant.small, size: 14, align: TextAlign.center),
          ),
      ],
    );
  }
}
