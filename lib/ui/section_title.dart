import 'package:flutter/widgets.dart';

import '../theme/typography.dart';
import 'txt.dart';

class SectionTitle extends StatelessWidget {
  const SectionTitle(this.text, {super.key, this.top = 0});

  final String text;
  final double top;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      header: true,
      child: Padding(
        padding: EdgeInsets.only(top: top, bottom: 8),
        child: Txt(text, variant: TextVariant.h3),
      ),
    );
  }
}
