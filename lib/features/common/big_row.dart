import 'package:flutter/widgets.dart';

import '../../ui/ui.dart';

/// The larger list rows used on the Map, Crew and Quests screens: 17px titles, 14px subtitles.
class BigRow extends StatelessWidget {
  const BigRow({
    super.key,
    required this.title,
    this.subtitle,
    required this.left,
    this.right,
    this.onTap,
    this.bg = AppColors.white,
    this.titleWeight = FontWeight.w800,
  });

  final String title;
  final String? subtitle;
  final Widget left;
  final Widget? right;
  final VoidCallback? onTap;
  final Color bg;
  final FontWeight titleWeight;

  @override
  Widget build(BuildContext context) {
    return AppCard(
      gap: 12,
      bg: bg,
      padding: const EdgeInsets.fromLTRB(12, 11, 12, 11),
      onTap: onTap,
      semanticLabel: subtitle == null ? title : '$title, $subtitle',
      child: Row(
        children: [
          left,
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Txt(title, variant: TextVariant.h3, size: 17, weight: titleWeight),
                if (subtitle != null) ...[const SizedBox(height: 2), Txt(subtitle!, size: 13.5)],
              ],
            ),
          ),
          if (right != null) ...[const SizedBox(width: 8), right!],
        ],
      ),
    );
  }
}
