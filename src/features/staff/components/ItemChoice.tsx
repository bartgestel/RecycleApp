import { Flag, RefreshCw, ShoppingBag } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { itemLabels } from '@/domain/rules';
import type { ItemType } from '@/domain/types';
import { border, colors, hardShadow, radius } from '@/theme';
import { Icon, PressableScale, Text, type IconComponent } from '@/ui';

const options: { item: ItemType; icon: IconComponent }[] = [
  { item: 'trashBag', icon: ShoppingBag },
  { item: 'canBag', icon: RefreshCw },
  { item: 'ashtray', icon: Flag },
];

type Props = { value: ItemType; onChange: (item: ItemType) => void };

/** Three big buttons: what the visitor handed in. */
export function ItemChoice({ value, onChange }: Props) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {options.map(({ item, icon }) => {
        const selected = item === value;
        const label = itemLabels[item].staff;
        return (
          <PressableScale
            key={item}
            onPress={() => onChange(item)}
            accessibilityRole="radio"
            accessibilityLabel={label}
            accessibilityState={{ selected, checked: selected }}
            style={styles.wrap}
          >
            {selected ? <View pointerEvents="none" style={styles.shadow} /> : null}
            <View
              style={[styles.option, { backgroundColor: selected ? colors.yellow : colors.white }]}
            >
              <Icon icon={icon} size={34} />
              <Text variant="bodyStrong" size={15} align="center">
                {label}
              </Text>
            </View>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  wrap: { flex: 1, position: 'relative' },
  shadow: {
    position: 'absolute',
    top: hardShadow.y,
    left: hardShadow.x,
    right: -hardShadow.x,
    bottom: -hardShadow.y,
    borderRadius: radius.card,
    backgroundColor: hardShadow.color,
  },
  option: {
    minHeight: 112,
    borderRadius: radius.card,
    borderWidth: border.width,
    borderColor: border.color,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 6,
    paddingVertical: 10,
  },
});
