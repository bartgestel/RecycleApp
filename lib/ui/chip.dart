import 'package:flutter/widgets.dart';

import '../theme/tokens.dart';
import '../theme/typography.dart';
import 'pressable_scale.dart';
import 'txt.dart';

/// Toggle chip. Selected chips are ink with white text.
class AppChip extends StatelessWidget {
  const AppChip({super.key, required this.label, required this.selected, required this.onTap});

  final String label;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return PressableScale(
      onTap: onTap,
      selected: selected,
      semanticLabel: label,
      child: Container(
        constraints: const BoxConstraints(minHeight: Layout.minTouchTarget),
        padding: const EdgeInsets.symmetric(horizontal: 14),
        alignment: Alignment.center,
        decoration: BoxDecoration(
          color: selected ? AppColors.ink : AppColors.white,
          borderRadius: BorderRadius.circular(Radii.chip),
          border: Border.all(color: Borders.color, width: Borders.width),
        ),
        child: Txt(
          label,
          variant: TextVariant.bodyStrong,
          size: 15,
          color: selected ? AppColors.white : AppColors.ink,
          maxLines: 1,
        ),
      ),
    );
  }
}
