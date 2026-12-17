import 'package:flutter/widgets.dart';

import '../theme/tokens.dart';
import 'pressable_scale.dart';

/// Box with a 3px ink border and an optional hard 4px offset shadow (no blur).
class InkBox extends StatelessWidget {
  const InkBox({
    super.key,
    required this.child,
    this.bg = AppColors.white,
    this.radius = Radii.card,
    this.padding = const EdgeInsets.all(Spacing.cardPadding),
    this.shadow = true,
    this.shadowOffset = HardShadow.offset,
    this.borderWidth = Borders.width,
  });

  final Widget child;
  final Color bg;
  final double radius;
  final EdgeInsetsGeometry padding;
  final bool shadow;
  final Offset shadowOffset;
  final double borderWidth;

  @override
  Widget build(BuildContext context) {
    final r = BorderRadius.circular(radius);
    return Container(
      decoration: BoxDecoration(
        color: bg,
        borderRadius: r,
        border: Border.all(color: Borders.color, width: borderWidth),
        boxShadow: shadow
            ? [BoxShadow(color: AppColors.ink, offset: shadowOffset, blurRadius: 0, spreadRadius: 0)]
            : null,
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular((radius - borderWidth).clamp(0, double.infinity)),
        child: Padding(padding: padding, child: child),
      ),
    );
  }
}

/// White card with border, hard shadow and an optional tap action.
class AppCard extends StatelessWidget {
  const AppCard({
    super.key,
    required this.child,
    this.bg = AppColors.white,
    this.padding = const EdgeInsets.all(Spacing.cardPadding),
    this.gap = Spacing.cardGap,
    this.shadow = true,
    this.radius = Radii.card,
    this.onTap,
    this.semanticLabel,
  });

  final Widget child;
  final Color bg;
  final EdgeInsetsGeometry padding;
  final double gap;
  final bool shadow;
  final double radius;
  final VoidCallback? onTap;
  final String? semanticLabel;

  @override
  Widget build(BuildContext context) {
    final box = InkBox(bg: bg, padding: padding, shadow: shadow, radius: radius, child: child);
    final body = onTap == null
        ? (semanticLabel == null ? box : Semantics(container: true, label: semanticLabel, child: box))
        : PressableScale(onTap: onTap, semanticLabel: semanticLabel, child: box);
    return Padding(
      padding: EdgeInsets.only(bottom: gap),
      child: body,
    );
  }
}
