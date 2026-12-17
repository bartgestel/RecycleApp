import 'package:flutter/widgets.dart';

import '../theme/tokens.dart';

/// Progress bar that exposes its value to assistive tech.
class ProgressBar extends StatelessWidget {
  const ProgressBar({
    super.key,
    required this.value,
    required this.label,
    this.fill = AppColors.yellow,
    this.height = 18,
    this.thin = false,
  });

  /// 0..1
  final double value;
  final String label;
  final Color fill;
  final double height;
  final bool thin;

  @override
  Widget build(BuildContext context) {
    final v = value.clamp(0.0, 1.0);
    final pct = (v * 100).round();
    final radius = BorderRadius.circular(thin ? 6 : height);
    final bw = thin ? 2.0 : Borders.width;
    return Semantics(
      label: label,
      value: '$pct%',
      child: Container(
        height: height,
        decoration: BoxDecoration(
          color: AppColors.white,
          borderRadius: radius,
          border: Border.all(color: Borders.color, width: bw),
        ),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(((thin ? 6 : height) - bw).clamp(0, 999)),
          child: Align(
            alignment: Alignment.centerLeft,
            child: FractionallySizedBox(
              widthFactor: v,
              heightFactor: 1,
              child: ColoredBox(color: fill),
            ),
          ),
        ),
      ),
    );
  }
}
