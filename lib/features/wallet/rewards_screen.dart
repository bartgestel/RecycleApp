import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../state/actions.dart';
import '../../state/queries.dart';
import '../../ui/ui.dart';
import 'format.dart';
import 'wallet_parts.dart';

Color accentColor(RewardAccent a) => switch (a) {
      RewardAccent.mint => AppColors.mint,
      RewardAccent.yellow => AppColors.yellow,
      RewardAccent.pink => AppColors.pink,
      RewardAccent.orange => AppColors.orange,
    };

class RewardsScreen extends ConsumerStatefulWidget {
  const RewardsScreen({super.key});

  @override
  ConsumerState<RewardsScreen> createState() => _RewardsScreenState();
}

class _RewardsScreenState extends ConsumerState<RewardsScreen> {
  String? _claimed;
  var _claiming = false;
  var _failed = false;

  Future<void> _claim(String id, String title) async {
    setState(() {
      _claiming = true;
      _claimed = null;
      _failed = false;
    });
    try {
      await claimReward(ref, id);
      if (mounted) setState(() => _claimed = title);
    } on Object {
      if (mounted) setState(() => _failed = true);
    } finally {
      if (mounted) setState(() => _claiming = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final walletAsync = ref.watch(walletProvider);
    final rewardsAsync = ref.watch(rewardsProvider);
    final wallet = walletAsync.value;
    final rewards = rewardsAsync.value;
    final views = wallet == null || rewards == null ? const <RewardView>[] : rewardViews(rewards, wallet);

    return AppScreen(
      header: const WalletHeader(),
      children: [
        const WalletTabs(value: WalletTab.rewards),
        if (_claimed != null)
          AppCard(
            bg: AppColors.mint,
            padding: const EdgeInsets.all(12),
            gap: 10,
            child: Semantics(
              liveRegion: true,
              child: Txt('$_claimed claimed. Show your bracelet to collect it.', variant: TextVariant.bodyStrong),
            ),
          ),
        if (_failed) const ErrorCard(message: 'That did not work. Your balance has not changed.'),
        if (walletAsync.hasError || rewardsAsync.hasError)
          ErrorCard(
            message: 'Could not refresh rewards.',
            onRetry: () => ref
              ..invalidate(walletProvider)
              ..invalidate(rewardsProvider),
          ),
        if (views.isEmpty && (walletAsync.isLoading || rewardsAsync.isLoading)) const LoadingCard(label: 'Loading rewards'),
        for (final v in views) _RewardCard(view: v, claiming: _claiming, onClaim: () => _claim(v.reward.id, v.reward.title)),
      ],
    );
  }
}

class _RewardCard extends StatelessWidget {
  const _RewardCard({required this.view, required this.claiming, required this.onClaim});

  final RewardView view;
  final bool claiming;
  final VoidCallback onClaim;

  @override
  Widget build(BuildContext context) {
    final accent = accentColor(view.accent);
    return AppCard(
      gap: 12,
      padding: const EdgeInsets.fromLTRB(14, 12, 14, 14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Txt(view.reward.title, variant: TextVariant.h3, size: 17),
                    const SizedBox(height: 2),
                    Txt(view.subtitle, size: 13.5),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              if (view.affordable)
                SizedBox(
                  width: 76,
                  child: AppButton(
                    label: 'Claim',
                    height: 40,
                    fontSize: 15,
                    enabled: !claiming,
                    onTap: onClaim,
                    semanticLabel: 'Claim ${view.reward.title}',
                  ),
                )
              else
                Pill(view.progressLabel, bg: accent, fontSize: 14, semanticLabel: '${view.progressLabel} collected'),
            ],
          ),
          const SizedBox(height: 10),
          ProgressBar(value: view.progress, label: view.reward.title, fill: accent, height: 14),
        ],
      ),
    );
  }
}
