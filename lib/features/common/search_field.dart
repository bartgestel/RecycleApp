import 'package:material_ui/material_ui.dart';

import '../../ui/ui.dart';

/// Search or text field in a bordered card with an optional leading icon.
class SearchField extends StatelessWidget {
  const SearchField({
    super.key,
    required this.hint,
    required this.onChanged,
    this.icon = Ic.search,
    this.controller,
    this.height = 56,
    this.shadow = true,
    this.radius = Radii.card,
  });

  final String hint;
  final ValueChanged<String> onChanged;
  final IconData? icon;
  final TextEditingController? controller;
  final double height;
  final bool shadow;
  final double radius;

  @override
  Widget build(BuildContext context) {
    final style = textStyle(TextVariant.bodyStrong, weight: FontWeight.w500, size: 17);
    return InkBox(
      padding: EdgeInsets.zero,
      shadow: shadow,
      radius: radius,
      child: SizedBox(
        height: height,
        child: Row(
          children: [
            const SizedBox(width: 16),
            if (icon != null) ...[AppIcon(icon!, size: 24, color: AppColors.textMuted), const SizedBox(width: 12)],
            Expanded(
              child: TextField(
                controller: controller,
                onChanged: onChanged,
                style: style,
                cursorColor: AppColors.ink,
                textInputAction: TextInputAction.search,
                decoration: InputDecoration(
                  isCollapsed: true,
                  border: InputBorder.none,
                  hintText: hint,
                  hintStyle: style.copyWith(color: AppColors.textMuted),
                ),
              ),
            ),
            const SizedBox(width: 16),
          ],
        ),
      ),
    );
  }
}
