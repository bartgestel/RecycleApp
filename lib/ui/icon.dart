import 'package:flutter/widgets.dart';

import '../theme/tokens.dart';
import 'glyphs.dart';

/// Lucide icon at the design stroke (about 2.4px, the 500 weight set).
class AppIcon extends StatelessWidget {
  const AppIcon(this.icon, {super.key, this.size = 22, this.color = AppColors.ink, this.label});

  final IconData icon;
  final double size;
  final Color color;
  final String? label;

  @override
  Widget build(BuildContext context) {
    if (icon.fontFamily == Glyphs.family) {
      final glyph = SizedBox.square(
        dimension: size,
        child: CustomPaint(painter: GlyphPainter(icon, color)),
      );
      return label == null ? ExcludeSemantics(child: glyph) : Semantics(label: label, child: glyph);
    }
    return Icon(icon, size: size, color: color, semanticLabel: label);
  }
}
