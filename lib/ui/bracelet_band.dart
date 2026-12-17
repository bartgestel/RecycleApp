import 'package:flutter/widgets.dart';

import '../theme/tokens.dart';
import 'glyphs.dart';
import 'icon.dart';

/// Striped festival bracelet with the NFC chip on the right.
class BraceletBand extends StatelessWidget {
  const BraceletBand({super.key, this.height = 44});

  final double height;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: 'Festival bracelet',
      excludeSemantics: true,
      child: Container(
        height: height,
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(height / 2),
          border: Border.all(color: Borders.color, width: Borders.width),
        ),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(height / 2 - Borders.width),
          child: CustomPaint(
            painter: _StripePainter(),
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 8),
              child: Align(
                alignment: Alignment.centerRight,
                child: Container(
                  width: 22,
                  height: 22,
                  alignment: Alignment.center,
                  decoration: const BoxDecoration(color: AppColors.ink, shape: BoxShape.circle),
                  child: const AppIcon(Glyphs.nfc, size: 14, color: AppColors.white),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _StripePainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    canvas.drawRect(Offset.zero & size, Paint()..color = AppColors.white);
    final paint = Paint()..color = AppColors.yellow;
    const w = 10.0;
    for (var x = -size.height; x < size.width + size.height; x += w * 2 * 1.4142) {
      final path = Path()
        ..moveTo(x, size.height)
        ..lineTo(x + size.height, 0)
        ..lineTo(x + size.height + w * 1.4142, 0)
        ..lineTo(x + w * 1.4142, size.height)
        ..close();
      canvas.drawPath(path, paint);
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
