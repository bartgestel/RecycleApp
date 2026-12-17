import 'package:flutter/widgets.dart';

import '../theme/tokens.dart';
import '../theme/typography.dart';
import 'icon.dart';
import 'pressable_scale.dart';
import 'txt.dart';

enum ButtonVariant { primary, secondary, accent }

/// Full width button. Primary is ink with white text, secondary white, accent yellow.
class AppButton extends StatelessWidget {
  const AppButton({
    super.key,
    required this.label,
    required this.onTap,
    this.variant = ButtonVariant.primary,
    this.icon,
    this.height = 52,
    this.fontSize = 16,
    this.shadow = false,
    this.enabled = true,
    this.semanticLabel,
    this.expand = true,
  });

  final String label;
  final VoidCallback? onTap;
  final ButtonVariant variant;
  final IconData? icon;
  final double height;
  final double fontSize;
  final bool shadow;
  final bool enabled;
  final String? semanticLabel;

  /// false sizes the button to its label instead of the full width.
  final bool expand;

  @override
  Widget build(BuildContext context) {
    final (bg, fg) = switch (variant) {
      ButtonVariant.primary => (AppColors.ink, AppColors.white),
      ButtonVariant.secondary => (AppColors.white, AppColors.ink),
      ButtonVariant.accent => (AppColors.yellow, AppColors.ink),
    };
    return Opacity(
      opacity: enabled ? 1 : 0.5,
      child: PressableScale(
        onTap: enabled ? onTap : null,
        enabled: enabled,
        semanticLabel: semanticLabel ?? label,
        child: Container(
          constraints: BoxConstraints(minHeight: height),
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
          decoration: BoxDecoration(
            color: bg,
            borderRadius: BorderRadius.circular(Radii.button),
            border: Border.all(color: Borders.color, width: Borders.width),
            boxShadow: shadow ? const [BoxShadow(color: AppColors.ink, offset: HardShadow.offset)] : null,
          ),
          child: Row(
            mainAxisSize: expand ? MainAxisSize.max : MainAxisSize.min,
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              if (icon != null) ...[AppIcon(icon!, size: 22, color: fg), const SizedBox(width: 8)],
              Flexible(
                fit: FlexFit.loose,
                child: Txt(label, variant: TextVariant.bodyStrong, size: fontSize, color: fg, align: TextAlign.center),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
