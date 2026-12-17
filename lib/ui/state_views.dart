import 'package:flutter/widgets.dart';

import '../theme/tokens.dart';
import '../theme/typography.dart';
import 'button.dart';
import 'card.dart';
import 'icons.dart';
import 'txt.dart';

class LoadingCard extends StatelessWidget {
  const LoadingCard({super.key, this.label = 'Loading'});

  final String label;

  @override
  Widget build(BuildContext context) {
    return AppCard(
      semanticLabel: label,
      child: Txt(label, variant: TextVariant.bodyStrong),
    );
  }
}

/// Calm inline error. Never blocks the rest of the screen.
class ErrorCard extends StatelessWidget {
  const ErrorCard({super.key, this.message = 'Could not load this right now.', this.onRetry});

  final String message;
  final VoidCallback? onRetry;

  @override
  Widget build(BuildContext context) {
    return AppCard(
      bg: AppColors.pink,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Txt(message, variant: TextVariant.bodyStrong),
          if (onRetry != null) ...[
            const SizedBox(height: 10),
            AppButton(
              label: 'Try again',
              variant: ButtonVariant.secondary,
              icon: Ic.refreshCw,
              height: 44,
              onTap: onRetry,
            ),
          ],
        ],
      ),
    );
  }
}

class EmptyCard extends StatelessWidget {
  const EmptyCard({super.key, required this.title, this.sub});

  final String title;
  final String? sub;

  @override
  Widget build(BuildContext context) {
    return AppCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Txt(title, variant: TextVariant.bodyStrong),
          if (sub != null) Txt(sub!, variant: TextVariant.small, weight: FontWeight.w500, muted: true),
        ],
      ),
    );
  }
}
