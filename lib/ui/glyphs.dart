import 'dart:math' as math;

import 'package:flutter/widgets.dart';

/// Icons the design draws itself instead of taking them from Lucide: the NFC tap mark and the
/// train and bus fronts. They go through [AppIcon] like any other icon.
abstract final class Glyphs {
  static const family = 'app-glyphs';
  static const nfc = IconData(0xE001, fontFamily: family);
  static const train = IconData(0xE002, fontFamily: family);
  static const bus = IconData(0xE003, fontFamily: family);
}

/// Paints a glyph in the design's 24 unit view box with a 2.4 unit round stroke.
class GlyphPainter extends CustomPainter {
  const GlyphPainter(this.glyph, this.color);

  final IconData glyph;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 24, size.height / 24);
    final stroke = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.4
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    final fill = Paint()..color = color;

    switch (glyph) {
      case Glyphs.nfc:
        // Two quarter arcs around a dot at the centre: M5 12a7 7 0 0 1 7-7, M8.5 12a3.5 3.5 0 0 1 3.5-3.5.
        canvas.drawArc(Rect.fromCircle(center: const Offset(12, 12), radius: 7), math.pi, math.pi / 2, false, stroke);
        canvas.drawArc(Rect.fromCircle(center: const Offset(12, 12), radius: 3.5), math.pi, math.pi / 2, false, stroke);
        canvas.drawCircle(const Offset(12, 12), 1.2, fill);
      case Glyphs.train:
        canvas.drawRRect(RRect.fromLTRBR(5, 3, 19, 17, const Radius.circular(3)), stroke);
        canvas.drawLine(const Offset(5, 11), const Offset(19, 11), stroke);
        canvas.drawLine(const Offset(9, 21), const Offset(11, 17), stroke);
        canvas.drawLine(const Offset(15, 21), const Offset(13, 17), stroke);
        canvas.drawCircle(const Offset(9, 14), 1, fill);
        canvas.drawCircle(const Offset(15, 14), 1, fill);
      case Glyphs.bus:
        canvas.drawRRect(RRect.fromLTRBR(4, 3, 20, 18, const Radius.circular(3)), stroke);
        canvas.drawLine(const Offset(4, 11), const Offset(20, 11), stroke);
        canvas.drawLine(const Offset(7, 21), const Offset(7, 18), stroke);
        canvas.drawLine(const Offset(17, 21), const Offset(17, 18), stroke);
        canvas.drawCircle(const Offset(8, 14.5), 1, fill);
        canvas.drawCircle(const Offset(16, 14.5), 1, fill);
    }
  }

  @override
  bool shouldRepaint(GlyphPainter old) => old.glyph != glyph || old.color != color;
}
