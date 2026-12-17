import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../domain/clock.dart';
import '../../domain/rules.dart';
import '../../domain/types.dart';
import '../../state/queries.dart';
import '../../state/repos.dart';
import '../../ui/ui.dart';
import 'format.dart';
import 'wallet_parts.dart';

class TicketsScreen extends ConsumerWidget {
  const TicketsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final walletAsync = ref.watch(walletProvider);
    final wallet = walletAsync.value;
    final tickets = wallet == null ? const <Transaction>[] : transactionsOf(wallet.history, TransactionKind.ticket);
    final ended = festivalEnded(ref.watch(clockProvider)());

    return AppScreen(
      header: const WalletHeader(),
      children: [
        const WalletTabs(value: WalletTab.tickets),
        const BraceletCard(),
        if (ended)
          ListRow(
            title: 'See your festival summary',
            subtitle: 'Draw result and your team result',
            bg: AppColors.mint,
            gap: 12,
            left: const IconBox(Ic.trophy, bg: AppColors.yellow),
            right: const AppIcon(Ic.arrowRight),
            onTap: () => context.go('/summary'),
          ),
        AppCard(
          bg: AppColors.yellow,
          padding: const EdgeInsets.fromLTRB(16, 18, 16, 18),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Txt('${Rules.drawDay} draw, ${Rules.drawTime}'.toUpperCase(), variant: TextVariant.small, size: 13),
              const SizedBox(height: 10),
              Txt(wallet == null ? '... entries' : entriesLabel(wallet.tickets), variant: TextVariant.stat, size: 30),
              const SizedBox(height: 10),
              const Txt("Every ticket is one entry for next year's ticket discounts and merch.", size: 14),
            ],
          ),
        ),
        if (walletAsync.hasError)
          ErrorCard(
            message: 'Could not refresh your tickets. Showing the last known entries.',
            onRetry: () => ref.invalidate(walletProvider),
          ),
        if (walletAsync.isLoading && wallet == null) const LoadingCard(label: 'Loading your tickets'),
        if (wallet != null && tickets.isEmpty)
          const EmptyCard(title: 'Hand in a full trash bag or ashtray to earn your first ticket.'),
        for (final t in tickets) TransactionRow(transaction: t),
      ],
    );
  }
}
