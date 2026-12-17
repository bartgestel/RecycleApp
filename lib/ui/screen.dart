import 'package:flutter/widgets.dart';

import '../theme/tokens.dart';

/// Safe area, light blue background, 20px side padding and a scroll view.
class AppScreen extends StatelessWidget {
  const AppScreen({super.key, required this.children, this.header, this.bg = AppColors.bg, this.scroll = true});

  final List<Widget> children;
  final Widget? header;
  final Color bg;
  final bool scroll;

  @override
  Widget build(BuildContext context) {
    final content = Padding(
      padding: const EdgeInsets.fromLTRB(Spacing.screenX, 0, Spacing.screenX, 24),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: children),
    );
    return ColoredBox(
      color: bg,
      child: SafeArea(
        bottom: false,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            ?header,
            Expanded(child: scroll ? SingleChildScrollView(child: content) : content),
          ],
        ),
      ),
    );
  }
}
