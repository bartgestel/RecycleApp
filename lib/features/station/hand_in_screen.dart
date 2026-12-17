import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../domain/rules.dart';
import '../../domain/time.dart';
import '../../domain/types.dart';
import '../../state/queries.dart';
import '../../ui/ui.dart';
import '../common/people.dart';

const _headline = {
  ItemType.trashBag: 'Bag handed in',
  ItemType.canBag: 'Cans handed in',
  ItemType.ashtray: 'Ashtray handed in',
};

class HandInScreen extends ConsumerWidget {
  const HandInScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final id = GoRouterState.of(context).uri.queryParameters['id'];
    final handIns = ref.watch(myHandInsProvider);
    final stations = ref.watch(stationsProvider).value ?? const <Station>[];
    final me = ref.watch(meProvider).value;
    final teams = ref.watch(teamsProvider).value ?? const <Team>[];
    final list = handIns.value ?? const <HandIn>[];
    final handIn = list.where((h) => h.id == id).firstOrNull ?? list.firstOrNull;
    final station = stations.where((s) => s.id == handIn?.stationId).firstOrNull;
    final team = teams.where((t) => t.id == me?.teamId).firstOrNull;

    if (handIns.isLoading) {
      return const AppScreen(
        children: [
          SizedBox(height: 24),
          LoadingCard(label: 'Loading your hand-in'),
        ],
      );
    }
    if (handIn == null) {
      return AppScreen(
        children: [
          const SizedBox(height: 24),
          const EmptyCard(title: 'No hand-in yet', sub: 'Tap your bracelet at a station to hand in a bag.'),
          AppButton(label: 'Back to the map', onTap: () => context.go('/map')),
        ],
      );
    }

    return AppScreen(
      children: [
        Center(
          child: Padding(
            padding: const EdgeInsets.only(top: 28, bottom: 14),
            child: Semantics(
              label: 'Success',
              child: Container(
                width: 104,
                height: 104,
                alignment: Alignment.center,
                decoration: BoxDecoration(
                  color: AppColors.mint,
                  shape: BoxShape.circle,
                  border: Border.all(color: Borders.color, width: Borders.width),
                  boxShadow: const [BoxShadow(color: AppColors.ink, offset: HardShadow.offset)],
                ),
                child: const AppIcon(Ic.check, size: 52),
              ),
            ),
          ),
        ),
        Semantics(
          header: true,
          child: Txt(_headline[handIn.item]!, variant: TextVariant.stat, size: 30, align: TextAlign.center),
        ),
        Padding(
          padding: const EdgeInsets.only(top: 4, bottom: 14),
          child: Txt('${station?.name ?? 'Station'} · ${formatTime(handIn.at)}', size: 14, align: TextAlign.center),
        ),
        Padding(
          padding: const EdgeInsets.only(bottom: 18),
          child: Wrap(
            alignment: WrapAlignment.center,
            spacing: 10,
            runSpacing: 8,
            children: [
              Pill(rewardLabel(rewardFor(handIn.item)), bg: AppColors.yellow, large: true),
              if (team != null) Pill('Team ${team.name.label} +1', large: true),
            ],
          ),
        ),
        AppCard(
          bg: AppColors.yellow,
          child: Row(
            children: [
              const IconBox(Ic.shoppingBag, bg: AppColors.white, size: 52, iconSize: 24),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Txt(
                      handIn.item == ItemType.ashtray ? 'Take a fresh ashtray' : 'Take a fresh bag',
                      variant: TextVariant.h3,
                      size: 19,
                    ),
                    const Txt('Grab one from the stack at the station.', size: 14),
                  ],
                ),
              ),
            ],
          ),
        ),
        if (team != null)
          AppCard(
            gap: 14,
            padding: const EdgeInsets.fromLTRB(14, 12, 14, 12),
            child: Column(
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Flexible(child: Txt('Team ${team.name.label}', variant: TextVariant.bodyStrong, size: 15)),
                    const SizedBox(width: 8),
                    Txt('${team.bags} of ${team.goal} bags', variant: TextVariant.bodyStrong, size: 15),
                  ],
                ),
                const SizedBox(height: 8),
                ProgressBar(value: teamProgress(team), label: 'Team goal', fill: teamColor(team.name), height: 16),
              ],
            ),
          ),
        AppButton(label: 'Done', onTap: () => context.go('/map')),
        const SizedBox(height: 10),
        AppButton(
          label: 'My tickets',
          variant: ButtonVariant.secondary,
          icon: Ic.ticket,
          onTap: () => context.go('/wallet/tickets'),
        ),
      ],
    );
  }
}
