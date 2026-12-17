import 'package:flutter/widgets.dart';

import '../theme/tokens.dart';
import '../theme/typography.dart';
import 'pressable_scale.dart';
import 'txt.dart';

class SegmentedOption<K> {
  const SegmentedOption(this.key, this.label);
  final K key;
  final String label;
}

/// Segmented control. Route-aware screens pass the current route as value and navigate in onChange.
class Segmented<K> extends StatelessWidget {
  const Segmented({super.key, required this.options, required this.value, required this.onChange});

  final List<SegmentedOption<K>> options;
  final K value;
  final ValueChanged<K> onChange;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Container(
        decoration: BoxDecoration(
          color: AppColors.white,
          borderRadius: BorderRadius.circular(Radii.segmented),
          border: Border.all(color: Borders.color, width: Borders.width),
        ),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(Radii.segmented - Borders.width),
          child: IntrinsicHeight(
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                for (var i = 0; i < options.length; i++) ...[
                  if (i > 0) Container(width: Borders.width, color: Borders.color),
                  Expanded(child: _segment(options[i])),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _segment(SegmentedOption<K> o) {
    final selected = o.key == value;
    return PressableScale(
      onTap: selected ? () {} : () => onChange(o.key),
      selected: selected,
      semanticLabel: o.label,
      child: Container(
        constraints: const BoxConstraints(minHeight: 48),
        alignment: Alignment.center,
        color: selected ? AppColors.ink : AppColors.white,
        child: Txt(
          o.label,
          variant: TextVariant.bodyStrong,
          size: 15,
          color: selected ? AppColors.white : AppColors.ink,
        ),
      ),
    );
  }
}
