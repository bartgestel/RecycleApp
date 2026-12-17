import 'package:flutter/widgets.dart';

import '../theme/tokens.dart';
import '../theme/typography.dart';
import 'icon.dart';
import 'icons.dart';
import 'pressable_scale.dart';
import 'txt.dart';

/// Screen title with an optional round back button and a right slot.
class Header extends StatelessWidget {
  const Header({super.key, required this.title, this.onBack, this.right, this.onTitleLongPress});

  final String title;
  final VoidCallback? onBack;
  final Widget? right;
  final VoidCallback? onTitleLongPress;

  @override
  Widget build(BuildContext context) {
    // Detail screens with a back button use a 28px title, top level screens 32px.
    final titleWidget = Semantics(
      header: true,
      child: Txt(title, variant: TextVariant.h1, size: onBack == null ? null : 28),
    );
    return Padding(
      padding: EdgeInsets.fromLTRB(Spacing.screenX, onBack == null ? Spacing.headerTop : 20, Spacing.screenX, 12),
      child: Row(
        children: [
          if (onBack != null) ...[
            PressableScale(
              onTap: onBack,
              semanticLabel: 'Back',
              child: Container(
                width: 44,
                height: 44,
                alignment: Alignment.center,
                decoration: BoxDecoration(
                  color: AppColors.white,
                  shape: BoxShape.circle,
                  border: Border.all(color: Borders.color, width: Borders.width),
                ),
                child: const AppIcon(Ic.chevronLeft, size: 24),
              ),
            ),
            const SizedBox(width: 12),
          ],
          Expanded(
            child: onTitleLongPress == null
                ? titleWidget
                : GestureDetector(
                    onLongPress: onTitleLongPress,
                    child: Semantics(hint: 'Long press for staff and organizer tools', child: titleWidget),
                  ),
          ),
          if (right != null) ...[const SizedBox(width: 12), right!],
        ],
      ),
    );
  }
}
