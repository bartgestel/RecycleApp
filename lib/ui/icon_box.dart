import 'package:flutter/widgets.dart';

import '../theme/tokens.dart';
import 'icon.dart';

/// Rounded square with a border and a centred icon.
class IconBox extends StatelessWidget {
  const IconBox(
    this.icon, {
    super.key,
    this.bg = AppColors.mint,
    this.size = 44,
    this.iconSize = 22,
    this.radius = Radii.iconBox,
  });

  final IconData icon;
  final Color bg;
  final double size;
  final double iconSize;
  final double radius;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      alignment: Alignment.center,
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(radius),
        border: Border.all(color: Borders.color, width: Borders.width),
      ),
      child: AppIcon(icon, size: iconSize),
    );
  }
}
