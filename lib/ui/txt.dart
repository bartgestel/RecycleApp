import 'package:flutter/widgets.dart';

import '../theme/tokens.dart';
import '../theme/typography.dart';

/// Text in the Outfit type scale. Grows with the system text scale up to 130%.
class Txt extends StatelessWidget {
  const Txt(
    this.text, {
    super.key,
    this.variant = TextVariant.body,
    this.size,
    this.weight,
    this.color = AppColors.ink,
    this.muted = false,
    this.align,
    this.maxLines,
    this.height,
    this.semanticsLabel,
  });

  final String text;
  final TextVariant variant;
  final double? size;
  final FontWeight? weight;
  final Color color;
  final bool muted;
  final TextAlign? align;
  final int? maxLines;
  final double? height;
  final String? semanticsLabel;

  @override
  Widget build(BuildContext context) {
    return Text(
      text,
      textAlign: align,
      maxLines: maxLines,
      overflow: maxLines == null ? null : TextOverflow.ellipsis,
      semanticsLabel: semanticsLabel,
      style: textStyle(
        variant,
        size: size,
        weight: weight,
        height: height,
        color: muted ? AppColors.textMuted : color,
      ),
    );
  }
}
