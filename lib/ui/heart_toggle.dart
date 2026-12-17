import 'package:flutter/widgets.dart';

import '../theme/tokens.dart';
import 'icon.dart';
import 'icons.dart';
import 'pressable_scale.dart';

class HeartToggle extends StatelessWidget {
  const HeartToggle({super.key, required this.saved, required this.onToggle, this.label = 'Save to my plan'});

  final bool saved;
  final VoidCallback onToggle;
  final String label;

  @override
  Widget build(BuildContext context) {
    return PressableScale(
      onTap: onToggle,
      selected: saved,
      semanticLabel: label,
      child: Container(
        width: 44,
        height: 44,
        alignment: Alignment.center,
        decoration: BoxDecoration(
          color: saved ? AppColors.orange : AppColors.white,
          shape: BoxShape.circle,
          border: Border.all(color: Borders.color, width: Borders.width),
        ),
        child: const AppIcon(Ic.heart, size: 22),
      ),
    );
  }
}
