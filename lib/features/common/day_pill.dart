import 'package:flutter/widgets.dart';

import '../../ui/ui.dart';

/// "Day 2" pill in the top right of the visitor screens.
class DayPill extends StatelessWidget {
  const DayPill({super.key, this.shadow = true});

  final bool shadow;

  @override
  Widget build(BuildContext context) => Pill('Day 2', shadow: shadow, fontSize: 15);
}
