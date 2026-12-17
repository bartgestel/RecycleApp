import 'package:flutter/widgets.dart';

import '../theme/tokens.dart';
import '../theme/typography.dart';
import 'icon.dart';
import 'pressable_scale.dart';
import 'txt.dart';

/// Rounded status or reward pill with a 3px border.
class Pill extends StatelessWidget {
  const Pill(
    this.label, {
    super.key,
    this.bg = AppColors.white,
    this.color = AppColors.ink,
    this.icon,
    this.shadow = false,
    this.large = false,
    this.fontSize,
    this.onTap,
    this.semanticLabel,
  });

  final String label;
  final Color bg;
  final Color color;
  final IconData? icon;
  final bool shadow;
  final bool large;
  final double? fontSize;
  final VoidCallback? onTap;
  final String? semanticLabel;

  @override
  Widget build(BuildContext context) {
    final pill = Container(
      constraints: BoxConstraints(minHeight: large ? 36 : 0),
      padding: EdgeInsets.symmetric(vertical: 3, horizontal: large ? 14 : 10),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(Radii.pill),
        border: Border.all(color: Borders.color, width: Borders.width),
        boxShadow: shadow ? const [BoxShadow(color: AppColors.ink, offset: Offset(3, 3))] : null,
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (icon != null) ...[AppIcon(icon!, size: 14, color: color), const SizedBox(width: 4)],
          Txt(label, variant: TextVariant.small, size: fontSize ?? (large ? 15 : null), color: color, maxLines: 1),
        ],
      ),
    );
    if (onTap == null) {
      return Semantics(label: semanticLabel, excludeSemantics: semanticLabel != null, child: pill);
    }
    return PressableScale(
      onTap: onTap,
      semanticLabel: semanticLabel ?? label,
      child: ConstrainedBox(
        constraints: const BoxConstraints(minHeight: Layout.minTouchTarget),
        child: Center(widthFactor: 1, child: pill),
      ),
    );
  }
}
