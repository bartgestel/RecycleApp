import 'package:flutter/widgets.dart';

import '../theme/tokens.dart';
import '../theme/typography.dart';
import 'icon.dart';
import 'pressable_scale.dart';
import 'txt.dart';

class BarItem<K> {
  const BarItem(this.key, this.label, this.icon);
  final K key;
  final String label;
  final IconData icon;
}

/// Shared bottom bar: 72px, white, 3px ink top border, active item filled yellow.
class BottomBar<K> extends StatelessWidget {
  const BottomBar({super.key, required this.items, required this.active, required this.onSelect, this.labelSize = 12});

  final List<BarItem<K>> items;
  final K? active;
  final ValueChanged<K> onSelect;
  final double labelSize;

  @override
  Widget build(BuildContext context) {
    final bottom = MediaQuery.paddingOf(context).bottom;
    return Container(
      padding: EdgeInsets.only(bottom: bottom),
      decoration: const BoxDecoration(
        color: AppColors.white,
        border: Border(top: Borders.side),
      ),
      child: SizedBox(
        height: Layout.tabBarHeight - Borders.width,
        child: Row(
          children: [
            for (final item in items)
              Expanded(
                child: PressableScale(
                  onTap: () => onSelect(item.key),
                  selected: item.key == active,
                  semanticLabel: item.label,
                  child: Container(
                    color: item.key == active ? AppColors.yellow : AppColors.white,
                    alignment: Alignment.center,
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        AppIcon(item.icon, size: 24),
                        const SizedBox(height: 4),
                        Txt(item.label, variant: TextVariant.tiny, size: labelSize, height: 1.1, maxLines: 1),
                      ],
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
