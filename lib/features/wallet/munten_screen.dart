import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../domain/types.dart';
import '../../state/queries.dart';
import '../../ui/ui.dart';
import 'format.dart';
import 'wallet_parts.dart';

class MuntenScreen extends ConsumerStatefulWidget {
  const MuntenScreen({super.key});

  @override
  ConsumerState<MuntenScreen> createState() => _MuntenScreenState();
}

class _MuntenScreenState extends ConsumerState<MuntenScreen> {
  var _topUpHint = false;

  void _showBracelet(String braceletId) {
    showDialog<void>(
      context: context,
      barrierColor: const Color(0x66111111),
      builder: (context) => Dialog(
        backgroundColor: Colors.transparent,
        elevation: 0,
        insetPadding: const EdgeInsets.symmetric(horizontal: Spacing.screenX),
        child: AppCard(
          bg: AppColors.yellow,
          gap: 0,
          padding: const EdgeInsets.all(16),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Txt('YOUR BRACELET', variant: TextVariant.tiny),
              const SizedBox(height: 12),
              const Txt('Hold your wrist to the reader', variant: TextVariant.h2),
              const SizedBox(height: 12),
              const BraceletBand(height: 64),
              const SizedBox(height: 12),
              Txt('Bracelet $braceletId. Munten are paid straight from your balance.'),
              const SizedBox(height: 12),
              AppButton(label: 'Done', height: 48, onTap: () => Navigator.of(context).pop()),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final walletAsync = ref.watch(walletProvider);
    final wallet = walletAsync.value;
    final me = ref.watch(meProvider).value;
    final recent = wallet == null ? const <Transaction>[] : transactionsOf(wallet.history, TransactionKind.munten);
    final balance = wallet == null ? '... Munten' : '${wallet.munten} Munten';

    return AppScreen(
      header: const WalletHeader(),
      children: [
        const WalletTabs(value: WalletTab.munten),
        AppCard(
          bg: AppColors.yellow,
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Txt('YOUR BALANCE', variant: TextVariant.small, size: 13),
              const SizedBox(height: 6),
              Txt(balance, variant: TextVariant.hero, semanticsLabel: 'Balance $balance'),
              const SizedBox(height: 6),
              const Txt('Spend at the bar and food stands', size: 14),
              const SizedBox(height: 12),
              Row(
                children: [
                  Expanded(
                    child: AppButton(label: 'Top up', height: 48, onTap: () => setState(() => _topUpHint = true)),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: AppButton(
                      label: 'Show bracelet',
                      icon: Glyphs.nfc,
                      variant: ButtonVariant.secondary,
                      height: 48,
                      onTap: () => _showBracelet(me?.braceletId ?? ''),
                    ),
                  ),
                ],
              ),
              if (_topUpHint) ...[
                const SizedBox(height: 8),
                Semantics(
                  liveRegion: true,
                  child: const Txt('Top up at any Munten booth or bar. Online top up is coming soon.'),
                ),
              ],
            ],
          ),
        ),
        const BraceletCard(),
        const SectionTitle('Recent'),
        if (walletAsync.hasError)
          ErrorCard(
            message: 'Could not refresh your wallet. Showing the last known balance.',
            onRetry: () => ref.invalidate(walletProvider),
          ),
        if (walletAsync.isLoading && wallet == null) const LoadingCard(label: 'Loading your wallet'),
        if (wallet != null && recent.isEmpty) const EmptyCard(title: 'No Munten spent or earned yet.'),
        for (final t in recent.take(3)) TransactionRow(transaction: t),
      ],
    );
  }
}
