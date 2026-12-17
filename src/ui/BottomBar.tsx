import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { border, colors, layout } from '@/theme';
import { Icon, type IconComponent } from './Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

export type BarItem<K extends string> = { key: K; label: string; icon: IconComponent };

type Props<K extends string> = {
  items: BarItem<K>[];
  active: K | null;
  onSelect: (key: K) => void;
  label: string;
  labelSize?: number;
};

/** Shared bottom bar: 72px, white, 3px ink top border, active item filled yellow. */
export function BottomBar<K extends string>({
  items,
  active,
  onSelect,
  label,
  labelSize = 12,
}: Props<K>) {
  const insets = useSafeAreaInsets();
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={label}
      style={[
        styles.bar,
        { paddingBottom: insets.bottom, height: layout.tabBarHeight + insets.bottom },
      ]}
    >
      {items.map((item) => {
        const selected = item.key === active;
        return (
          <PressableScale
            key={item.key}
            onPress={() => onSelect(item.key)}
            accessibilityRole="tab"
            accessibilityLabel={item.label}
            accessibilityState={{ selected }}
            style={[styles.item, { backgroundColor: selected ? colors.yellow : colors.white }]}
          >
            <Icon icon={item.icon} size={24} />
            <Text variant="tiny" size={labelSize}>
              {item.label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderTopWidth: border.width,
    borderTopColor: border.color,
  },
  item: {
    flex: 1,
    height: layout.tabBarHeight - border.width,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
});
