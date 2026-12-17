import 'package:flutter/widgets.dart';

import '../theme/tokens.dart';
import '../theme/typography.dart';
import 'card.dart';
import 'txt.dart';

class StatTile extends StatelessWidget {
  const StatTile({super.key, required this.value, required this.label, this.bg = AppColors.white});

  final String value;
  final String label;
  final Color bg;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: '$value $label',
      excludeSemantics: true,
      child: InkBox(
        bg: bg,
        padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 8),
        child: SizedBox(
          width: double.infinity,
          child: Column(
            children: [
              Txt(value, variant: TextVariant.stat),
              const SizedBox(height: 2),
              Txt(label, variant: TextVariant.tiny, align: TextAlign.center),
            ],
          ),
        ),
      ),
    );
  }
}
