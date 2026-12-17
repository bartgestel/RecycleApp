import 'package:flutter/widgets.dart';

import '../theme/tokens.dart';
import '../theme/typography.dart';
import 'card.dart';
import 'icon.dart';
import 'icons.dart';
import 'pressable_scale.dart';
import 'txt.dart';

class CheckboxRow extends StatelessWidget {
  const CheckboxRow({super.key, required this.label, this.hint, required this.checked, required this.onToggle});

  final String label;
  final String? hint;
  final bool checked;
  final VoidCallback onToggle;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: Semantics(
        checked: checked,
        label: hint == null ? label : '$label, $hint',
        excludeSemantics: true,
        child: PressableScale(
          onTap: onToggle,
          button: false,
          child: InkBox(
            padding: const EdgeInsets.symmetric(vertical: 6, horizontal: 12),
            child: ConstrainedBox(
              constraints: const BoxConstraints(minHeight: 44),
              child: Row(
                children: [
                  Container(
                    width: 36,
                    height: 36,
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      color: checked ? AppColors.mint : AppColors.white,
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: Borders.color, width: Borders.width),
                    ),
                    child: checked ? const AppIcon(Ic.check, size: 20) : null,
                  ),
                  const SizedBox(width: 12),
                  Expanded(child: Txt(label, variant: TextVariant.bodyStrong, size: 16)),
                  if (hint != null) Txt(hint!, variant: TextVariant.bodyStrong, size: 13),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
