import 'package:flutter/widgets.dart';

import '../theme/typography.dart';
import '../theme/tokens.dart';
import 'card.dart';
import 'txt.dart';

/// Card row: left slot (icon box or avatar), title, subtitle, right slot. Grows with dynamic type.
class ListRow extends StatelessWidget {
  const ListRow({
    super.key,
    required this.title,
    this.subtitle,
    this.left,
    this.right,
    this.bg = AppColors.white,
    this.gap = Spacing.listGap,
    this.onTap,
    this.semanticLabel,
    this.titleSize,
    this.padding = const EdgeInsets.symmetric(vertical: 10, horizontal: 12),
  });

  final String title;
  final String? subtitle;
  final Widget? left;
  final Widget? right;
  final Color bg;
  final double gap;
  final VoidCallback? onTap;
  final String? semanticLabel;
  final double? titleSize;
  final EdgeInsets padding;

  @override
  Widget build(BuildContext context) {
    return AppCard(
      bg: bg,
      gap: gap,
      padding: padding,
      onTap: onTap,
      semanticLabel: semanticLabel ?? (subtitle == null ? title : '$title, $subtitle'),
      child: Row(
        children: [
          if (left != null) ...[left!, const SizedBox(width: 12)],
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Txt(title, variant: TextVariant.bodyStrong, size: titleSize),
                if (subtitle != null) Txt(subtitle!, variant: TextVariant.small, weight: FontWeight.w500, muted: true),
              ],
            ),
          ),
          if (right != null) ...[const SizedBox(width: 12), right!],
        ],
      ),
    );
  }
}
