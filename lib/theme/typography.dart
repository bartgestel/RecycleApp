import 'package:flutter/widgets.dart';

import 'tokens.dart';

enum TextVariant { h1, hero, stat, h2, h3, bodyStrong, body, small, tiny }

class TypeSpec {
  const TypeSpec(this.size, this.weight, this.lineHeight);
  final double size;
  final FontWeight weight;
  final double lineHeight;
}

const Map<TextVariant, TypeSpec> typeScale = {
  TextVariant.h1: TypeSpec(32, FontWeight.w800, 1.15),
  TextVariant.hero: TypeSpec(44, FontWeight.w800, 1.1),
  TextVariant.stat: TypeSpec(30, FontWeight.w800, 1.1),
  TextVariant.h2: TypeSpec(22, FontWeight.w800, 1.15),
  TextVariant.h3: TypeSpec(18, FontWeight.w800, 1.15),
  TextVariant.bodyStrong: TypeSpec(16, FontWeight.w700, 1.3),
  TextVariant.body: TypeSpec(14, FontWeight.w500, 1.3),
  TextVariant.small: TypeSpec(13, FontWeight.w700, 1.3),
  TextVariant.tiny: TypeSpec(12, FontWeight.w700, 1.3),
};

const fontFamily = 'Outfit';

TextStyle textStyle(
  TextVariant variant, {
  double? size,
  FontWeight? weight,
  Color color = AppColors.ink,
  double? height,
}) {
  final spec = typeScale[variant]!;
  return TextStyle(
    fontFamily: fontFamily,
    fontSize: size ?? spec.size,
    fontWeight: weight ?? spec.weight,
    height: height ?? spec.lineHeight,
    color: color,
    letterSpacing: 0,
  );
}
