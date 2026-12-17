import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../domain/types.dart';
import '../../state/repos.dart';
import '../../ui/ui.dart';
import 'format.dart';

enum WalletTab { munten, tickets, rewards }

/// "Wallet" title with the festival day pill.
class WalletHeader extends ConsumerWidget {
  const WalletHeader({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final day = festivalDayLabel(ref.watch(clockProvider)());
    return Header(title: 'Wallet', right: day == null ? null : Pill(day, shadow: true, fontSize: 15));
  }
}

/// Route-aware segmented control between the three wallet screens.
class WalletTabs extends StatelessWidget {
  const WalletTabs({super.key, required this.value});

  final WalletTab value;

  @override
  Widget build(BuildContext context) {
    return Segmented<WalletTab>(
      options: const [
        SegmentedOption(WalletTab.munten, 'Munten'),
        SegmentedOption(WalletTab.tickets, 'Tickets'),
        SegmentedOption(WalletTab.rewards, 'Rewards'),
      ],
      value: value,
      onChange: (t) => context.go('/wallet/${t.name}'),
    );
  }
}

/// The striped bracelet with a "Linked" pill.
class BraceletCard extends StatelessWidget {
  const BraceletCard({super.key});

  @override
  Widget build(BuildContext context) {
    return const AppCard(
      semanticLabel: 'Festival bracelet, linked',
      padding: EdgeInsets.symmetric(vertical: 10, horizontal: 12),
      child: Row(
        children: [
          Expanded(child: BraceletBand()),
          SizedBox(width: 12),
          Pill('Linked', bg: AppColors.mint, fontSize: 14),
        ],
      ),
    );
  }
}

(IconData, Color) _iconFor(Transaction t) {
  if (t.kind == TransactionKind.ticket) return (Ic.ticket, AppColors.pink);
  if (t.amount < 0) return (Ic.circleDollarSign, AppColors.pink);
  if (t.item == ItemType.canBag) return (Ic.refreshCw, AppColors.orange);
  return (Ic.droplet, AppColors.orange);
}

Color _pillBg(Transaction t) {
  if (t.amount < 0) return AppColors.white;
  return t.kind == TransactionKind.ticket ? AppColors.yellow : AppColors.mint;
}

/// One wallet history line: icon, title, "Sat 14:20, Food court", amount pill.
class TransactionRow extends StatelessWidget {
  const TransactionRow({super.key, required this.transaction});

  final Transaction transaction;

  @override
  Widget build(BuildContext context) {
    final t = transaction;
    final (icon, bg) = _iconFor(t);
    final amount = signedAmount(t.amount);
    final unit = t.kind == TransactionKind.ticket ? (t.amount.abs() == 1 ? 'ticket' : 'tickets') : 'Munten';
    final subtitle = transactionSubtitle(t);
    return Semantics(
      label: '${t.title}, $subtitle, $amount $unit',
      excludeSemantics: true,
      child: AppCard(
        gap: 12,
        padding: const EdgeInsets.fromLTRB(12, 11, 12, 11),
        child: Row(
          children: [
            IconBox(icon, bg: bg, radius: 12),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Txt(t.title, variant: TextVariant.h3, size: 17),
                  const SizedBox(height: 2),
                  Txt(subtitle, size: 13.5),
                ],
              ),
            ),
            const SizedBox(width: 8),
            Pill(amount, bg: _pillBg(t), fontSize: 14),
          ],
        ),
      ),
    );
  }
}
